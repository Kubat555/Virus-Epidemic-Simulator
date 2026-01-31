/**
 * Движок симуляции распространения вируса
 *
 * Использует модель SIRD (Susceptible-Infected-Recovered-Dead):
 * - S(t) — здоровые (susceptible)
 * - I(t) — активно заражённые (infected)
 * - R(t) — выздоровевшие (recovered)
 * - D(t) — умершие (dead)
 *
 * Формулы:
 * - new_infected = I(t) × avgContacts × infectionProbability × (S(t) / N)
 * - new_recovered = I(t) × recoveryRate × (1 - mortalityRate)
 * - new_dead = I(t) × recoveryRate × mortalityRate
 * - S(t+1) = S(t) - new_infected
 * - I(t+1) = I(t) + new_infected - new_recovered - new_dead
 * - R(t+1) = R(t) + new_recovered
 * - D(t+1) = D(t) + new_dead
 *
 * R₀ = avgContacts × infectionProbability
 * R(t) = R₀ × (S(t) / N)
 */

import type { SimulationState, SimulationParams, SimulationSummary, DistrictState } from '@/types';
import { districts, getDistrictById, distributePopulation } from './districts';

// Состояние районов
let districtInternalStates: Map<string, {
  susceptible: number;
  infected: number;
  recovered: number;
  dead: number;
  fractionalInfected: number;
}> = new Map();

/**
 * Сбрасывает все накопители
 */
export function resetAccumulator() {
  districtInternalStates = new Map();
}

/**
 * Инициализирует состояния районов
 */
export function initDistrictInternalStates(
  totalPopulation: number,
  initialInfected: number,
  startDistrictId: string
) {
  districtInternalStates = new Map();
  const populations = distributePopulation(totalPopulation);

  districts.forEach(district => {
    const pop = populations.get(district.id) || 0;
    const isStartDistrict = district.id === startDistrictId;

    districtInternalStates.set(district.id, {
      susceptible: isStartDistrict ? pop - initialInfected : pop,
      infected: isStartDistrict ? initialInfected : 0,
      recovered: 0,
      dead: 0,
      fractionalInfected: 0
    });
  });
}

/**
 * Получить публичное состояние районов
 */
export function getDistrictStates(): DistrictState[] {
  return districts.map(district => {
    const state = districtInternalStates.get(district.id);
    if (!state) {
      return {
        districtId: district.id,
        susceptible: 0,
        infected: 0,
        recovered: 0,
        dead: 0,
        percentInfected: 0,
        riskLevel: 'safe' as const
      };
    }

    const totalPop = state.susceptible + state.infected + state.recovered + state.dead;
    const percentInfected = totalPop > 0 ? (state.infected / totalPop) * 100 : 0;

    return {
      districtId: district.id,
      susceptible: state.susceptible,
      infected: state.infected,
      recovered: state.recovered,
      dead: state.dead,
      percentInfected,
      riskLevel: getRiskLevel(percentInfected)
    };
  });
}

/**
 * Стохастическое округление — дробная часть становится вероятностью +1
 */
function stochasticRound(value: number, accumulator: number): { result: number; newAccumulator: number } {
  const total = value + accumulator;
  let result = Math.floor(total);
  const remainder = total - result;

  if (remainder > 0 && Math.random() < remainder) {
    result += 1;
    return { result, newAccumulator: 0 };
  }

  return { result, newAccumulator: remainder };
}

/**
 * Рассчитывает один шаг симуляции (1 день) с учётом районов
 */
export function calculateStep(
  currentState: SimulationState,
  params: SimulationParams
): SimulationState {
  const { population, minContacts, maxContacts, infectionProbability, recoveryRate, mortalityRate } = params;
  const { day } = currentState;

  // Среднее число контактов с небольшой дневной вариацией (±10%)
  const avgContacts = (minContacts + maxContacts) / 2;
  const variation = 0.90 + Math.random() * 0.20;
  const effectiveContacts = avgContacts * variation;

  let totalNewInfected = 0;
  let totalNewRecovered = 0;
  let totalNewDead = 0;
  let totalSusceptible = 0;
  let totalInfected = 0;
  let totalRecovered = 0;
  let totalDead = 0;

  // Обработка каждого района
  districts.forEach(district => {
    const state = districtInternalStates.get(district.id);
    if (!state) return;

    const districtPop = state.susceptible + state.infected + state.recovered + state.dead;
    if (districtPop === 0) return;

    // Внутренние заражения в районе
    const susceptibleRatio = state.susceptible / districtPop;
    const internalNewInfected = state.infected * effectiveContacts * infectionProbability * susceptibleRatio * district.densityMultiplier;

    // Заражения от соседних районов (межрайонное распространение)
    let neighborInfections = 0;
    const dInfo = getDistrictById(district.id);
    if (dInfo && dInfo.neighbors) {
      dInfo.neighbors.forEach(neighborId => {
        const neighborState = districtInternalStates.get(neighborId);
        if (neighborState && neighborState.infected > 0) {
          // 20% контактов происходят между соседними районами
          const crossContacts = effectiveContacts * 0.2;
          const neighborNewInfected = neighborState.infected * crossContacts * infectionProbability * susceptibleRatio * 0.5;
          neighborInfections += neighborNewInfected;
        }
      });
    }

    // Стохастическое округление новых заражённых
    const expectedInfected = internalNewInfected + neighborInfections + state.fractionalInfected;
    const roundedInfected = stochasticRound(expectedInfected, 0);
    let newInfected = Math.min(roundedInfected.result, state.susceptible);

    // Выздоровление и смерти
    // recoveryRate — это доля инфицированных, которые "завершают" болезнь за день
    const resolvingCases = state.infected * recoveryRate;
    const expectedRecovered = resolvingCases * (1 - mortalityRate);
    const expectedDead = resolvingCases * mortalityRate;

    const roundedRecovered = stochasticRound(expectedRecovered, 0);
    const roundedDead = stochasticRound(expectedDead, 0);

    let newRecovered = Math.min(roundedRecovered.result, state.infected);
    let newDead = Math.min(roundedDead.result, state.infected - newRecovered);

    // Обновляем внутреннее состояние района
    state.susceptible = Math.max(0, state.susceptible - newInfected);
    state.infected = Math.max(0, state.infected + newInfected - newRecovered - newDead);
    state.recovered += newRecovered;
    state.dead += newDead;
    state.fractionalInfected = roundedInfected.newAccumulator;

    // Суммируем для общей статистики
    totalNewInfected += newInfected;
    totalNewRecovered += newRecovered;
    totalNewDead += newDead;
    totalSusceptible += state.susceptible;
    totalInfected += state.infected;
    totalRecovered += state.recovered;
    totalDead += state.dead;
  });

  // R(t) — эффективный коэффициент воспроизводства
  const susceptibleRatio = totalSusceptible / population;
  const rt = totalInfected > 0 ? avgContacts * infectionProbability * susceptibleRatio : 0;

  // Всего заболело
  const totalCases = currentState.totalCases + totalNewInfected;

  return {
    day: day + 1,
    susceptible: totalSusceptible,
    infected: totalInfected,
    recovered: totalRecovered,
    dead: totalDead,
    newInfected: totalNewInfected,
    newRecovered: totalNewRecovered,
    newDead: totalNewDead,
    rt: Math.round(rt * 100) / 100,
    percentInfected: (totalInfected / population) * 100,
    totalCases
  };
}

/**
 * Создаёт начальное состояние симуляции
 */
export function createInitialState(params: SimulationParams): SimulationState {
  const { population, initialInfected, startDistrictId, minContacts, maxContacts, infectionProbability } = params;

  // Инициализируем состояния районов
  resetAccumulator();
  initDistrictInternalStates(population, initialInfected, startDistrictId);

  const avgContacts = (minContacts + maxContacts) / 2;
  const susceptible = population - initialInfected;
  const rt = avgContacts * infectionProbability * (susceptible / population);

  return {
    day: 0,
    susceptible,
    infected: initialInfected,
    recovered: 0,
    dead: 0,
    newInfected: initialInfected,
    newRecovered: 0,
    newDead: 0,
    rt: Math.round(rt * 100) / 100,
    percentInfected: (initialInfected / population) * 100,
    totalCases: initialInfected
  };
}

/**
 * Проверяет, должна ли симуляция завершиться
 */
export function shouldSimulationEnd(state: SimulationState, consecutiveZeroDays: number): boolean {
  // Симуляция завершена, если:
  // 1. Нет активных заражённых
  // 2. 5+ дней подряд без новых событий
  return state.infected <= 0 || consecutiveZeroDays >= 5;
}

/**
 * Вычисляет итоговую статистику симуляции
 */
export function calculateSummary(history: SimulationState[], _population: number): SimulationSummary {
  if (history.length === 0) {
    return {
      totalDays: 0,
      totalCases: 0,
      totalDeaths: 0,
      totalRecovered: 0,
      peakDay: 0,
      peakActiveInfected: 0,
      peakNewInfections: 0,
      mortalityPercent: 0,
      recoveryPercent: 0,
      averageGrowthRate: 0
    };
  }

  const lastState = history[history.length - 1];

  // Пик активных заражённых
  let peakDay = 0;
  let peakActiveInfected = 0;
  let peakNewInfections = 0;

  for (const state of history) {
    if (state.infected > peakActiveInfected) {
      peakActiveInfected = state.infected;
      peakDay = state.day;
    }
    if (state.newInfected > peakNewInfections) {
      peakNewInfections = state.newInfected;
    }
  }

  // Смертность и выздоровление
  const totalCases = lastState.totalCases;
  const mortalityPercent = totalCases > 0 ? (lastState.dead / totalCases) * 100 : 0;
  const recoveryPercent = totalCases > 0 ? (lastState.recovered / totalCases) * 100 : 0;

  // Средний темп роста в первые 30 дней
  const growthRates: number[] = [];
  for (let i = 1; i < Math.min(history.length, 30); i++) {
    if (history[i - 1].totalCases > 0 && history[i].newInfected > 0) {
      const rate = ((history[i].totalCases - history[i - 1].totalCases) / history[i - 1].totalCases) * 100;
      if (rate > 0 && rate < 500) {
        growthRates.push(rate);
      }
    }
  }
  const averageGrowthRate = growthRates.length > 0
    ? growthRates.reduce((a, b) => a + b, 0) / growthRates.length
    : 0;

  return {
    totalDays: history.length - 1,
    totalCases,
    totalDeaths: lastState.dead,
    totalRecovered: lastState.recovered,
    peakDay,
    peakActiveInfected,
    peakNewInfections,
    mortalityPercent: Math.round(mortalityPercent * 10) / 10,
    recoveryPercent: Math.round(recoveryPercent * 10) / 10,
    averageGrowthRate: Math.round(averageGrowthRate * 10) / 10
  };
}

/**
 * Определяет уровень риска по проценту активных заражённых
 */
export function getRiskLevel(percentInfected: number): 'safe' | 'low' | 'medium' | 'high' | 'critical' {
  if (percentInfected < 0.5) return 'safe';
  if (percentInfected < 5) return 'low';
  if (percentInfected < 15) return 'medium';
  if (percentInfected < 30) return 'high';
  return 'critical';
}

/**
 * Возвращает цвет для уровня заражения
 */
export function getInfectionColor(percentInfected: number): string {
  if (percentInfected < 0.5) return '#22c55e';
  if (percentInfected < 5) return '#84cc16';
  if (percentInfected < 15) return '#eab308';
  if (percentInfected < 30) return '#f97316';
  return '#ef4444';
}
