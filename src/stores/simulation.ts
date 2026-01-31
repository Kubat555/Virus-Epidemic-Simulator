/**
 * Pinia store для управления состоянием симуляции
 * Модель SIRD: Susceptible-Infected-Recovered-Dead
 */

import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type {
  SimulationState,
  SimulationParams,
  DistrictState,
  SimulationStatus,
  SimulationSummary
} from '@/types';
import {
  createInitialState,
  calculateStep,
  calculateSummary,
  getDistrictStates,
  shouldSimulationEnd
} from '@/engine/simulationEngine';
import { districts, TOTAL_POPULATION } from '@/engine/districts';

export const useSimulationStore = defineStore('simulation', () => {
  // === Параметры симуляции ===
  // Реалистичные значения для SIRD модели:
  // - R₀ = avgContacts × infectionProbability ≈ 10 × 0.15 = 1.5
  // - recoveryRate ≈ 0.1 (болезнь длится ~10 дней)
  // - mortalityRate ≈ 0.02 (2% умирают)
  const params = ref<SimulationParams>({
    population: TOTAL_POPULATION,
    initialInfected: 1,
    startDistrictId: 'pervomaysky',  // Первомайский район по умолчанию
    minContacts: 5,
    maxContacts: 15,            // Среднее: 10 контактов
    infectionProbability: 0.15, // 15% шанс заражения → R₀ ≈ 1.5
    recoveryRate: 0.1,          // 10% выздоравливают/умирают в день (~10 дней болезни)
    mortalityRate: 0.02,        // 2% летальность
    simulationSpeed: 200        // мс между шагами
  });

  // === Состояние симуляции ===
  const status = ref<SimulationStatus>('idle');
  const currentDayIndex = ref(0);
  const history = ref<SimulationState[]>([]);
  const districtStates = ref<DistrictState[]>([]);
  const consecutiveZeroDays = ref(0);

  // Таймер для автоматического шага
  let simulationTimer: ReturnType<typeof setInterval> | null = null;

  // === Вычисляемые свойства ===

  const currentState = computed<SimulationState | null>(() => {
    if (history.value.length === 0) return null;
    return history.value[currentDayIndex.value] ?? history.value[history.value.length - 1];
  });

  const isRunning = computed(() => status.value === 'running');
  const isPaused = computed(() => status.value === 'paused');
  const isCompleted = computed(() => status.value === 'completed');
  const isIdle = computed(() => status.value === 'idle');

  const canStepForward = computed(() => {
    if (!currentState.value) return false;
    return currentDayIndex.value < history.value.length - 1 ||
      !shouldSimulationEnd(currentState.value, consecutiveZeroDays.value);
  });

  const canStepBackward = computed(() => currentDayIndex.value > 0);

  const summary = computed<SimulationSummary | null>(() => {
    if (!isCompleted.value || history.value.length === 0) return null;
    return calculateSummary(history.value, params.value.population);
  });

  // === Методы ===

  /**
   * Обновление состояния районов из движка
   */
  function syncDistrictStates() {
    districtStates.value = getDistrictStates();
  }

  /**
   * Запуск симуляции
   */
  function start() {
    if (status.value === 'running') return;

    // Если симуляция завершена или не начата, сбрасываем
    if (status.value === 'completed' || status.value === 'idle') {
      reset();
    }

    status.value = 'running';
    startTimer();
  }

  /**
   * Пауза симуляции
   */
  function pause() {
    if (status.value !== 'running') return;
    status.value = 'paused';
    stopTimer();
  }

  /**
   * Возобновление симуляции
   */
  function resume() {
    if (status.value !== 'paused') return;
    status.value = 'running';
    startTimer();
  }

  /**
   * Сброс симуляции
   */
  function reset() {
    stopTimer();
    status.value = 'idle';
    currentDayIndex.value = 0;
    consecutiveZeroDays.value = 0;

    // Создаём начальное состояние
    const initialState = createInitialState(params.value);
    history.value = [initialState];
    syncDistrictStates();
  }

  /**
   * Один шаг вперёд
   */
  function stepForward() {
    if (!canStepForward.value) {
      // Симуляция завершена
      status.value = 'completed';
      stopTimer();
      return;
    }

    // Если мы уже посчитали этот день, просто переходим к нему
    if (currentDayIndex.value < history.value.length - 1) {
      currentDayIndex.value++;
      syncDistrictStates();
    } else {
      // Рассчитываем новый день
      const lastState = history.value[history.value.length - 1];
      const newState = calculateStep(lastState, params.value);
      history.value.push(newState);
      currentDayIndex.value = history.value.length - 1;

      // Обновляем состояние районов
      syncDistrictStates();

      // Отслеживаем дни без изменений
      if (newState.newInfected === 0 && newState.newRecovered === 0 && newState.newDead === 0) {
        consecutiveZeroDays.value++;
      } else {
        consecutiveZeroDays.value = 0;
      }

      // Проверяем завершение
      if (shouldSimulationEnd(newState, consecutiveZeroDays.value)) {
        status.value = 'completed';
        stopTimer();
      }
    }
  }

  /**
   * Один шаг назад
   */
  function stepBackward() {
    if (!canStepBackward.value) return;
    currentDayIndex.value--;

    // Если были на паузе завершения, возвращаемся к паузе
    if (status.value === 'completed') {
      status.value = 'paused';
    }
  }

  /**
   * Переход к конкретному дню
   */
  function setDay(day: number) {
    if (day < 0 || day >= history.value.length) return;
    currentDayIndex.value = day;
  }

  /**
   * Обновление параметра
   */
  function updateParam<K extends keyof SimulationParams>(key: K, value: SimulationParams[K]) {
    params.value[key] = value;

    // Если симуляция не запущена, обновляем начальное состояние
    if (status.value === 'idle') {
      reset();
    }
  }

  // === Внутренние функции ===

  function startTimer() {
    stopTimer();
    simulationTimer = setInterval(() => {
      stepForward();
    }, params.value.simulationSpeed);
  }

  function stopTimer() {
    if (simulationTimer) {
      clearInterval(simulationTimer);
      simulationTimer = null;
    }
  }

  // Инициализация
  reset();

  return {
    // Состояние
    params,
    status,
    currentDayIndex,
    history,
    districtStates,
    districts, // Экспортируем районы для UI

    // Вычисляемые
    currentState,
    isRunning,
    isPaused,
    isCompleted,
    isIdle,
    canStepForward,
    canStepBackward,
    summary,

    // Методы
    start,
    pause,
    resume,
    reset,
    stepForward,
    stepBackward,
    setDay,
    updateParam
  };
});
