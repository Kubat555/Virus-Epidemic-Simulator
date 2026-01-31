<script setup lang="ts">
/**
 * Панель статистики в реальном времени
 * Модель SIRD: Susceptible-Infected-Recovered-Dead
 */
import { computed } from 'vue';
import { useSimulation } from '@/composables/useSimulation';
import { getRtColor, getRtDescription } from '@/utils/formatters';

const {
  currentState,
  params,
  formattedInfected,
  formattedSusceptible,
  formattedRecovered,
  formattedDead,
  formattedTotalCases,
  formattedNewInfected,
  formattedNewRecovered,
  formattedNewDead,
  formattedRt,
  rtStatus,
  progress
} = useSimulation();

const rtColor = computed(() => currentState.value ? getRtColor(currentState.value.rt) : '#22c55e');
const rtDesc = computed(() => currentState.value ? getRtDescription(currentState.value.rt) : '');

// Прогресс-бар цвет (процент переболевших)
const progressColor = computed(() => {
  const p = progress.value;
  if (p < 25) return 'bg-yellow-500';
  if (p < 50) return 'bg-orange-500';
  if (p < 75) return 'bg-red-500';
  return 'bg-purple-500';
});

// Текущий процент активных заражённых
const activeInfectedPercent = computed(() => {
  if (!currentState.value || params.value.population === 0) return '0.00';
  return ((currentState.value.infected / params.value.population) * 100).toFixed(2);
});
</script>

<template>
  <div class="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-5 space-y-4">
    <h2 class="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
      <svg class="w-5 h-5 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
      </svg>
      Статистика
    </h2>

    <!-- День симуляции -->
    <div class="text-center py-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
      <div class="text-3xl font-bold text-gray-900 dark:text-white">
        День {{ currentState?.day ?? 0 }}
      </div>
      <div class="text-sm text-gray-500 dark:text-gray-400">
        текущий день симуляции
      </div>
    </div>

    <!-- Прогресс эпидемии (переболевшие) -->
    <div class="space-y-2">
      <div class="flex justify-between text-sm">
        <span class="text-gray-600 dark:text-gray-400">Переболело населения</span>
        <span class="font-medium text-gray-900 dark:text-white">{{ progress.toFixed(1) }}%</span>
      </div>
      <div class="w-full h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <div
          :class="progressColor"
          class="h-full transition-all duration-300 ease-out"
          :style="{ width: `${progress}%` }"
        ></div>
      </div>
    </div>

    <!-- Карточки статистики -->
    <div class="grid grid-cols-2 gap-3">
      <!-- Активно больные -->
      <div class="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
        <div class="text-xs text-orange-600 dark:text-orange-400 font-medium">Активных больных</div>
        <div class="text-xl font-bold text-orange-700 dark:text-orange-300">{{ formattedInfected }}</div>
        <div class="text-xs text-orange-500">{{ activeInfectedPercent }}%</div>
      </div>

      <!-- Здоровые -->
      <div class="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
        <div class="text-xs text-blue-600 dark:text-blue-400 font-medium">Здоровых</div>
        <div class="text-xl font-bold text-blue-700 dark:text-blue-300">{{ formattedSusceptible }}</div>
      </div>

      <!-- Выздоровевшие -->
      <div class="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
        <div class="text-xs text-green-600 dark:text-green-400 font-medium">Выздоровело</div>
        <div class="text-xl font-bold text-green-700 dark:text-green-300">{{ formattedRecovered }}</div>
        <div class="text-xs text-green-500">{{ formattedNewRecovered }} сегодня</div>
      </div>

      <!-- Умершие -->
      <div class="p-3 bg-gray-100 dark:bg-gray-700 rounded-lg">
        <div class="text-xs text-gray-600 dark:text-gray-400 font-medium">Умерло</div>
        <div class="text-xl font-bold text-gray-800 dark:text-gray-200">{{ formattedDead }}</div>
        <div class="text-xs text-gray-500">{{ formattedNewDead }} сегодня</div>
      </div>

      <!-- Новых случаев -->
      <div class="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
        <div class="text-xs text-red-600 dark:text-red-400 font-medium">Новых случаев</div>
        <div class="text-xl font-bold text-red-700 dark:text-red-300">{{ formattedNewInfected }}</div>
      </div>

      <!-- Всего заболело -->
      <div class="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
        <div class="text-xs text-purple-600 dark:text-purple-400 font-medium">Всего заболело</div>
        <div class="text-xl font-bold text-purple-700 dark:text-purple-300">{{ formattedTotalCases }}</div>
      </div>
    </div>

    <!-- R(t) -->
    <div class="p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
      <div class="flex justify-between items-center">
        <div class="text-xs text-indigo-600 dark:text-indigo-400 font-medium">R(t) — коэффициент воспроизводства</div>
        <div class="text-2xl font-bold" :style="{ color: rtColor }">{{ formattedRt }}</div>
      </div>
    </div>

    <!-- Описание R(t) -->
    <div
      class="p-3 rounded-lg text-sm"
      :class="{
        'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300': rtStatus === 'safe',
        'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300': rtStatus === 'warning',
        'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300': rtStatus === 'danger'
      }"
    >
      <div class="flex items-center gap-2">
        <svg
          v-if="rtStatus === 'safe'"
          class="w-4 h-4"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
        </svg>
        <svg
          v-else-if="rtStatus === 'warning'"
          class="w-4 h-4"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/>
        </svg>
        <svg
          v-else
          class="w-4 h-4"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/>
        </svg>
        <span>{{ rtDesc }}</span>
      </div>
      <p class="mt-1 text-xs opacity-80">
        R(t) показывает, сколько людей в среднем заразит один инфицированный.
      </p>
    </div>

    <!-- Население -->
    <div class="pt-2 border-t border-gray-200 dark:border-gray-700">
      <div class="text-xs text-gray-500 dark:text-gray-400">
        Население Бишкека
      </div>
      <div class="text-lg font-semibold text-gray-900 dark:text-white">
        {{ params.population.toLocaleString('ru-RU') }} человек
      </div>
    </div>
  </div>
</template>
