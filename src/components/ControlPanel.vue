<script setup lang="ts">
/**
 * Панель управления симуляцией
 * Модель SIRD: Susceptible-Infected-Recovered-Dead
 */
import { computed } from 'vue';
import { useSimulation } from '@/composables/useSimulation';
import TooltipInfo from './TooltipInfo.vue';

const {
  params,
  districts,
  isRunning,
  isPaused,
  isCompleted,
  isIdle,
  canStepForward,
  canStepBackward,
  currentDayIndex,
  maxDay,
  start,
  pause,
  resume,
  reset,
  stepForward,
  stepBackward,
  setDay,
  updateParam
} = useSimulation();

// Вычисляемое среднее число контактов для отображения
const avgContacts = computed(() => {
  return ((params.value.minContacts + params.value.maxContacts) / 2).toFixed(1);
});

// Базовый коэффициент воспроизводства R₀
const r0 = computed(() => {
  const avg = (params.value.minContacts + params.value.maxContacts) / 2;
  return (avg * params.value.infectionProbability).toFixed(2);
});

// Статус R₀
const r0Status = computed(() => {
  const value = parseFloat(r0.value);
  if (value < 1) return { color: 'text-green-600 dark:text-green-400', label: 'затухает' };
  if (value < 2) return { color: 'text-yellow-600 dark:text-yellow-400', label: 'умеренный' };
  if (value < 4) return { color: 'text-orange-600 dark:text-orange-400', label: 'быстрый' };
  return { color: 'text-red-600 dark:text-red-400', label: 'взрывной' };
});

// Средняя длительность болезни
const avgDuration = computed(() => {
  if (params.value.recoveryRate <= 0) return '∞';
  return Math.round(1 / params.value.recoveryRate) + ' дней';
});

// Обработчики изменения параметров
function onMinContactsChange(e: Event) {
  const value = parseInt((e.target as HTMLInputElement).value);
  updateParam('minContacts', value);
  if (params.value.maxContacts < value) {
    updateParam('maxContacts', value);
  }
}

function onMaxContactsChange(e: Event) {
  const value = parseInt((e.target as HTMLInputElement).value);
  updateParam('maxContacts', value);
  if (params.value.minContacts > value) {
    updateParam('minContacts', value);
  }
}
</script>

<template>
  <div class="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-5 space-y-4">
    <h2 class="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
      <svg class="w-5 h-5 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
          d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/>
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
      </svg>
      Параметры
    </h2>

    <!-- Население -->
    <div class="space-y-1">
      <div class="flex items-center justify-between">
        <label class="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1">
          Население
          <TooltipInfo text="Общее число жителей города." />
        </label>
        <span class="text-sm font-bold text-primary-600 dark:text-primary-400">
          {{ (params.population / 1000000).toFixed(1) }}M
        </span>
      </div>
      <input
        type="range"
        :value="params.population"
        @input="updateParam('population', parseInt(($event.target as HTMLInputElement).value))"
        min="100000"
        max="5000000"
        step="100000"
        :disabled="!isIdle"
        class="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer
               accent-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
      />
    </div>

    <!-- Стартовый район -->
    <div class="space-y-1">
      <label class="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1">
        Начальный район
        <TooltipInfo text="Район, в котором начнётся распространение вируса." />
      </label>
      <select
        :value="params.startDistrictId"
        @change="updateParam('startDistrictId', ($event.target as HTMLSelectElement).value)"
        :disabled="!isIdle"
        class="w-full px-3 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600
               rounded-lg text-sm text-gray-900 dark:text-white
               disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <option v-for="d in districts" :key="d.id" :value="d.id">
          {{ d.name }}
        </option>
      </select>
    </div>

    <!-- Начальное число заражённых -->
    <div class="space-y-1">
      <div class="flex items-center justify-between">
        <label class="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1">
          Начальных заражённых
          <TooltipInfo text="Количество людей, с которых начинается эпидемия." />
        </label>
        <span class="text-sm font-bold text-primary-600 dark:text-primary-400">
          {{ params.initialInfected }}
        </span>
      </div>
      <input
        type="range"
        :value="params.initialInfected"
        @input="updateParam('initialInfected', parseInt(($event.target as HTMLInputElement).value))"
        min="1"
        max="100"
        :disabled="!isIdle"
        class="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer
               accent-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
      />
    </div>

    <!-- Число контактов -->
    <div class="space-y-1">
      <div class="flex items-center justify-between">
        <label class="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1">
          Контактов в день
          <TooltipInfo text="Диапазон близких контактов человека в день." />
        </label>
        <span class="text-sm font-bold text-primary-600 dark:text-primary-400">
          {{ params.minContacts }}-{{ params.maxContacts }} (avg {{ avgContacts }})
        </span>
      </div>
      <div class="flex gap-2">
        <input
          type="range"
          :value="params.minContacts"
          @input="onMinContactsChange"
          min="1"
          max="25"
          class="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-primary-500"
        />
        <input
          type="range"
          :value="params.maxContacts"
          @input="onMaxContactsChange"
          min="1"
          max="40"
          class="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-primary-500"
        />
      </div>
    </div>

    <!-- Вероятность заражения -->
    <div class="space-y-1">
      <div class="flex items-center justify-between">
        <label class="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1">
          Вероятность заражения
          <TooltipInfo text="Шанс заразиться при контакте. COVID ~15-25%, грипп ~5-15%." />
        </label>
        <span class="text-sm font-bold text-primary-600 dark:text-primary-400">
          {{ (params.infectionProbability * 100).toFixed(0) }}%
        </span>
      </div>
      <input
        type="range"
        :value="params.infectionProbability * 100"
        @input="updateParam('infectionProbability', parseFloat(($event.target as HTMLInputElement).value) / 100)"
        min="1"
        max="50"
        step="1"
        class="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-primary-500"
      />
    </div>

    <!-- Скорость выздоровления -->
    <div class="space-y-1">
      <div class="flex items-center justify-between">
        <label class="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1">
          Скорость выздоровления
          <TooltipInfo text="Доля заражённых, которые выздоравливают или умирают за день. Определяет длительность болезни." />
        </label>
        <span class="text-sm font-bold text-primary-600 dark:text-primary-400">
          {{ (params.recoveryRate * 100).toFixed(0) }}% ({{ avgDuration }})
        </span>
      </div>
      <input
        type="range"
        :value="params.recoveryRate * 100"
        @input="updateParam('recoveryRate', parseFloat(($event.target as HTMLInputElement).value) / 100)"
        min="1"
        max="30"
        step="1"
        class="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-primary-500"
      />
    </div>

    <!-- Летальность -->
    <div class="space-y-1">
      <div class="flex items-center justify-between">
        <label class="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1">
          Летальность
          <TooltipInfo text="Процент заражённых, которые умирают. COVID ~1-2%, испанка ~2-3%, Эбола ~50%." />
        </label>
        <span class="text-sm font-bold text-red-600 dark:text-red-400">
          {{ (params.mortalityRate * 100).toFixed(1) }}%
        </span>
      </div>
      <input
        type="range"
        :value="params.mortalityRate * 100"
        @input="updateParam('mortalityRate', parseFloat(($event.target as HTMLInputElement).value) / 100)"
        min="0"
        max="20"
        step="0.5"
        class="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-red-500"
      />
    </div>

    <!-- Индикатор R₀ -->
    <div class="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-1">
          <span class="text-sm font-medium text-gray-700 dark:text-gray-300">R₀</span>
          <TooltipInfo text="Базовый коэффициент воспроизводства. При R₀ < 1 эпидемия затухает, при R₀ > 1 — растёт." />
        </div>
        <div class="flex items-center gap-2">
          <span class="text-lg font-bold" :class="r0Status.color">{{ r0 }}</span>
          <span class="text-xs px-2 py-0.5 rounded-full" :class="r0Status.color + ' bg-current/10'">
            {{ r0Status.label }}
          </span>
        </div>
      </div>
      <div class="mt-1 text-xs text-gray-500 dark:text-gray-400">
        = {{ avgContacts }} контактов × {{ (params.infectionProbability * 100).toFixed(0) }}%
      </div>
    </div>

    <!-- Скорость симуляции -->
    <div class="space-y-1">
      <div class="flex items-center justify-between">
        <label class="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1">
          Скорость анимации
          <TooltipInfo text="Время между шагами симуляции." />
        </label>
        <span class="text-sm font-bold text-primary-600 dark:text-primary-400">
          {{ params.simulationSpeed }}мс
        </span>
      </div>
      <input
        type="range"
        :value="params.simulationSpeed"
        @input="updateParam('simulationSpeed', parseInt(($event.target as HTMLInputElement).value))"
        min="50"
        max="1000"
        step="50"
        class="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-primary-500"
      />
    </div>

    <!-- Разделитель -->
    <hr class="border-gray-200 dark:border-gray-700" />

    <!-- Кнопки управления -->
    <div class="space-y-3">
      <div class="flex gap-2">
        <!-- Play/Pause -->
        <button
          v-if="isIdle || isPaused"
          @click="isIdle ? start() : resume()"
          class="flex-1 flex items-center justify-center gap-2 px-4 py-2.5
                 bg-primary-500 hover:bg-primary-600
                 text-white font-medium rounded-lg
                 transition-colors duration-200
                 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2
                 dark:focus:ring-offset-gray-800"
        >
          <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clip-rule="evenodd"/>
          </svg>
          {{ isIdle ? 'Запустить' : 'Продолжить' }}
        </button>

        <button
          v-else-if="isRunning"
          @click="pause()"
          class="flex-1 flex items-center justify-center gap-2 px-4 py-2.5
                 bg-yellow-500 hover:bg-yellow-600
                 text-white font-medium rounded-lg
                 transition-colors duration-200"
        >
          <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd"/>
          </svg>
          Пауза
        </button>

        <button
          v-else-if="isCompleted"
          @click="reset()"
          class="flex-1 flex items-center justify-center gap-2 px-4 py-2.5
                 bg-green-500 hover:bg-green-600
                 text-white font-medium rounded-lg
                 transition-colors duration-200"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
          </svg>
          Заново
        </button>

        <!-- Reset -->
        <button
          v-if="!isIdle"
          @click="reset()"
          class="px-4 py-2.5
                 bg-gray-200 dark:bg-gray-700
                 hover:bg-gray-300 dark:hover:bg-gray-600
                 text-gray-700 dark:text-gray-300
                 font-medium rounded-lg
                 transition-colors duration-200"
          title="Сбросить"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
          </svg>
        </button>
      </div>

      <!-- Шаги вперёд/назад -->
      <div class="flex gap-2">
        <button
          @click="stepBackward()"
          :disabled="!canStepBackward || isRunning"
          class="flex-1 flex items-center justify-center gap-1 px-3 py-2
                 bg-gray-100 dark:bg-gray-700
                 hover:bg-gray-200 dark:hover:bg-gray-600
                 disabled:opacity-50 disabled:cursor-not-allowed
                 text-gray-700 dark:text-gray-300
                 text-sm font-medium rounded-lg
                 transition-colors duration-200"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
          </svg>
          Назад
        </button>
        <button
          @click="stepForward()"
          :disabled="!canStepForward || isRunning"
          class="flex-1 flex items-center justify-center gap-1 px-3 py-2
                 bg-gray-100 dark:bg-gray-700
                 hover:bg-gray-200 dark:hover:bg-gray-600
                 disabled:opacity-50 disabled:cursor-not-allowed
                 text-gray-700 dark:text-gray-300
                 text-sm font-medium rounded-lg
                 transition-colors duration-200"
        >
          Вперёд
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
          </svg>
        </button>
      </div>

      <!-- Слайдер времени -->
      <div v-if="maxDay > 0" class="space-y-1">
        <div class="flex justify-between text-xs text-gray-500 dark:text-gray-400">
          <span>День 0</span>
          <span>День {{ maxDay }}</span>
        </div>
        <input
          type="range"
          :value="currentDayIndex"
          @input="setDay(parseInt(($event.target as HTMLInputElement).value))"
          min="0"
          :max="maxDay"
          :disabled="isRunning"
          class="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer
                 accent-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
        />
      </div>
    </div>
  </div>
</template>
