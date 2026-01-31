<script setup lang="ts">
/**
 * Карточка информации о районе
 */
import { computed } from 'vue';
import type { District, DistrictState } from '@/types';
import { formatNumber, formatPercent, interpolateColor } from '@/utils/formatters';

const props = defineProps<{
  district: District;
  state: DistrictState;
}>();

const infectionColor = computed(() => interpolateColor(props.state.percentInfected));

const densityLabel = computed(() => ({
  low: 'Низкая',
  medium: 'Средняя',
  high: 'Высокая'
}[props.district.density]));

const riskLabel = computed(() => ({
  safe: 'Безопасно',
  low: 'Низкий риск',
  medium: 'Средний риск',
  high: 'Высокий риск',
  critical: 'Критический'
}[props.state.riskLevel]));

const riskBgClass = computed(() => ({
  safe: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  low: 'bg-lime-100 text-lime-800 dark:bg-lime-900/30 dark:text-lime-300',
  medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
  high: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
  critical: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
}[props.state.riskLevel]));
</script>

<template>
  <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-4 hover:shadow-md transition-shadow">
    <div class="flex items-start justify-between mb-3">
      <div>
        <h3 class="font-semibold text-gray-900 dark:text-white">{{ district.name }}</h3>
        <p class="text-xs text-gray-500 dark:text-gray-400">
          Плотность: {{ densityLabel }}
        </p>
      </div>
      <span
        :class="riskBgClass"
        class="text-xs font-medium px-2 py-1 rounded-full"
      >
        {{ riskLabel }}
      </span>
    </div>

    <!-- Прогресс-бар заражения -->
    <div class="mb-3">
      <div class="flex justify-between text-xs mb-1">
        <span class="text-gray-600 dark:text-gray-400">Заражение</span>
        <span class="font-medium" :style="{ color: infectionColor }">
          {{ formatPercent(state.percentInfected) }}
        </span>
      </div>
      <div class="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <div
          class="h-full transition-all duration-300"
          :style="{
            width: `${Math.min(100, state.percentInfected)}%`,
            backgroundColor: infectionColor
          }"
        ></div>
      </div>
    </div>

    <!-- Статистика -->
    <div class="grid grid-cols-2 gap-2 text-sm">
      <div>
        <span class="text-gray-500 dark:text-gray-400">Население</span>
        <div class="font-medium text-gray-900 dark:text-white">
          {{ formatNumber(district.population) }}
        </div>
      </div>
      <div>
        <span class="text-gray-500 dark:text-gray-400">Заражено</span>
        <div class="font-medium text-red-600 dark:text-red-400">
          {{ formatNumber(state.infected) }}
        </div>
      </div>
    </div>
  </div>
</template>
