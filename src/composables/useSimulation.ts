/**
 * Composable для работы с симуляцией
 * Модель SIRD: Susceptible-Infected-Recovered-Dead
 */

import { computed } from 'vue';
import { storeToRefs } from 'pinia';
import { useSimulationStore } from '@/stores/simulation';

export function useSimulation() {
  const store = useSimulationStore();

  const {
    params,
    status,
    currentDayIndex,
    history,
    districtStates,
    currentState,
    isRunning,
    isPaused,
    isCompleted,
    isIdle,
    canStepForward,
    canStepBackward,
    summary
  } = storeToRefs(store);

  // Форматированные данные для отображения
  const formattedInfected = computed(() => {
    if (!currentState.value) return '0';
    return currentState.value.infected.toLocaleString('ru-RU');
  });

  const formattedSusceptible = computed(() => {
    if (!currentState.value) return '0';
    return currentState.value.susceptible.toLocaleString('ru-RU');
  });

  const formattedRecovered = computed(() => {
    if (!currentState.value) return '0';
    return currentState.value.recovered.toLocaleString('ru-RU');
  });

  const formattedDead = computed(() => {
    if (!currentState.value) return '0';
    return currentState.value.dead.toLocaleString('ru-RU');
  });

  const formattedTotalCases = computed(() => {
    if (!currentState.value) return '0';
    return currentState.value.totalCases.toLocaleString('ru-RU');
  });

  const formattedNewInfected = computed(() => {
    if (!currentState.value) return '0';
    const prefix = currentState.value.newInfected > 0 ? '+' : '';
    return prefix + currentState.value.newInfected.toLocaleString('ru-RU');
  });

  const formattedNewRecovered = computed(() => {
    if (!currentState.value) return '0';
    const prefix = currentState.value.newRecovered > 0 ? '+' : '';
    return prefix + currentState.value.newRecovered.toLocaleString('ru-RU');
  });

  const formattedNewDead = computed(() => {
    if (!currentState.value) return '0';
    const prefix = currentState.value.newDead > 0 ? '+' : '';
    return prefix + currentState.value.newDead.toLocaleString('ru-RU');
  });

  const formattedPercent = computed(() => {
    if (!currentState.value) return '0.00%';
    return currentState.value.percentInfected.toFixed(2) + '%';
  });

  const formattedRt = computed(() => {
    if (!currentState.value) return '0.00';
    return currentState.value.rt.toFixed(2);
  });

  const rtStatus = computed<'safe' | 'warning' | 'danger'>(() => {
    if (!currentState.value) return 'safe';
    if (currentState.value.rt < 1) return 'safe';
    if (currentState.value.rt < 2) return 'warning';
    return 'danger';
  });

  // Данные для графиков
  const chartDays = computed(() => history.value.map(s => s.day));
  const chartInfected = computed(() => history.value.map(s => s.infected));
  const chartRecovered = computed(() => history.value.map(s => s.recovered));
  const chartDead = computed(() => history.value.map(s => s.dead));
  const chartNewInfected = computed(() => history.value.map(s => s.newInfected));
  const chartRt = computed(() => history.value.map(s => s.rt));
  const chartTotalCases = computed(() => history.value.map(s => s.totalCases));

  // Прогресс симуляции — процент переболевших (выздоровевших + умерших)
  const progress = computed(() => {
    if (!currentState.value) return 0;
    const total = currentState.value.recovered + currentState.value.dead;
    return Math.min(100, (total / params.value.population) * 100);
  });

  // Текущий день для слайдера
  const maxDay = computed(() => Math.max(0, history.value.length - 1));

  // Районы
  const districts = computed(() => store.districts);

  return {
    // Состояние из store
    params,
    status,
    currentDayIndex,
    history,
    districtStates,
    districts,
    currentState,
    isRunning,
    isPaused,
    isCompleted,
    isIdle,
    canStepForward,
    canStepBackward,
    summary,

    // Форматированные данные
    formattedInfected,
    formattedSusceptible,
    formattedRecovered,
    formattedDead,
    formattedTotalCases,
    formattedNewInfected,
    formattedNewRecovered,
    formattedNewDead,
    formattedPercent,
    formattedRt,
    rtStatus,

    // Данные для графиков
    chartDays,
    chartInfected,
    chartRecovered,
    chartDead,
    chartNewInfected,
    chartRt,
    chartTotalCases,

    // Прочее
    progress,
    maxDay,

    // Методы из store
    start: store.start,
    pause: store.pause,
    resume: store.resume,
    reset: store.reset,
    stepForward: store.stepForward,
    stepBackward: store.stepBackward,
    setDay: store.setDay,
    updateParam: store.updateParam
  };
}
