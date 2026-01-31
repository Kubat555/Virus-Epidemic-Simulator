<script setup lang="ts">
/**
 * Панель с графиками симуляции
 * Модель SIRD: Susceptible-Infected-Recovered-Dead
 */
import { computed, ref } from 'vue';
import { use } from 'echarts/core';
import { CanvasRenderer } from 'echarts/renderers';
import { LineChart, BarChart } from 'echarts/charts';
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent
} from 'echarts/components';
import VChart from 'vue-echarts';
import { useSimulation } from '@/composables/useSimulation';

// Регистрация компонентов ECharts
use([
  CanvasRenderer,
  LineChart,
  BarChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent
]);

const {
  chartDays,
  chartInfected,
  chartRecovered,
  chartDead,
  chartNewInfected,
  chartRt
} = useSimulation();

// Определение темы
const isDark = ref(document.documentElement.classList.contains('dark'));

// Наблюдатель за изменением темы
const observer = new MutationObserver(() => {
  isDark.value = document.documentElement.classList.contains('dark');
});

observer.observe(document.documentElement, {
  attributes: true,
  attributeFilter: ['class']
});

// Цвета для графиков
const colors = computed(() => ({
  text: isDark.value ? '#e5e7eb' : '#374151',
  grid: isDark.value ? '#374151' : '#e5e7eb',
  infected: '#f97316',
  recovered: '#22c55e',
  dead: '#6b7280',
  newInfected: '#ef4444',
  rt: '#8b5cf6'
}));

// Опции для графика SIRD модели
const sirdChartOptions = computed(() => ({
  title: {
    text: 'Динамика SIRD модели',
    left: 'center',
    textStyle: { color: colors.value.text, fontSize: 14 }
  },
  tooltip: {
    trigger: 'axis',
    formatter: (params: { seriesName: string; value: number; name: string; color: string }[]) => {
      let result = `День ${params[0].name}<br/>`;
      params.forEach(p => {
        result += `<span style="color:${p.color}">●</span> ${p.seriesName}: <strong>${p.value.toLocaleString('ru-RU')}</strong><br/>`;
      });
      return result;
    }
  },
  legend: {
    data: ['Активно больных', 'Выздоровело', 'Умерло'],
    bottom: 0,
    textStyle: { color: colors.value.text, fontSize: 11 }
  },
  grid: {
    left: '12%',
    right: '5%',
    bottom: '18%',
    top: '18%'
  },
  xAxis: {
    type: 'category',
    data: chartDays.value,
    name: 'День',
    nameLocation: 'center',
    nameGap: 30,
    axisLine: { lineStyle: { color: colors.value.grid } },
    axisLabel: { color: colors.value.text }
  },
  yAxis: {
    type: 'value',
    name: 'Человек',
    nameLocation: 'center',
    nameGap: 50,
    axisLine: { lineStyle: { color: colors.value.grid } },
    axisLabel: {
      color: colors.value.text,
      formatter: (val: number) => {
        if (val >= 1000000) return (val / 1000000).toFixed(1) + 'M';
        if (val >= 1000) return (val / 1000).toFixed(0) + 'K';
        return val.toString();
      }
    },
    splitLine: { lineStyle: { color: colors.value.grid, type: 'dashed' } }
  },
  series: [
    {
      name: 'Активно больных',
      data: chartInfected.value,
      type: 'line',
      smooth: true,
      symbol: 'none',
      lineStyle: { width: 2, color: colors.value.infected },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(249, 115, 22, 0.3)' },
            { offset: 1, color: 'rgba(249, 115, 22, 0.02)' }
          ]
        }
      }
    },
    {
      name: 'Выздоровело',
      data: chartRecovered.value,
      type: 'line',
      smooth: true,
      symbol: 'none',
      lineStyle: { width: 2, color: colors.value.recovered }
    },
    {
      name: 'Умерло',
      data: chartDead.value,
      type: 'line',
      smooth: true,
      symbol: 'none',
      lineStyle: { width: 2, color: colors.value.dead }
    }
  ]
}));

// Опции для графика новых заражений
const newInfectedChartOptions = computed(() => ({
  title: {
    text: 'Новые случаи за день',
    left: 'center',
    textStyle: { color: colors.value.text, fontSize: 14 }
  },
  tooltip: {
    trigger: 'axis',
    formatter: (params: { value: number; name: string }[]) => {
      const data = params[0];
      return `День ${data.name}<br/>Новых: <strong>+${data.value.toLocaleString('ru-RU')}</strong>`;
    }
  },
  grid: {
    left: '12%',
    right: '5%',
    bottom: '15%',
    top: '18%'
  },
  xAxis: {
    type: 'category',
    data: chartDays.value,
    name: 'День',
    nameLocation: 'center',
    nameGap: 30,
    axisLine: { lineStyle: { color: colors.value.grid } },
    axisLabel: { color: colors.value.text }
  },
  yAxis: {
    type: 'value',
    name: 'Новых случаев',
    nameLocation: 'center',
    nameGap: 50,
    axisLine: { lineStyle: { color: colors.value.grid } },
    axisLabel: {
      color: colors.value.text,
      formatter: (val: number) => {
        if (val >= 1000000) return (val / 1000000).toFixed(1) + 'M';
        if (val >= 1000) return (val / 1000).toFixed(0) + 'K';
        return val.toString();
      }
    },
    splitLine: { lineStyle: { color: colors.value.grid, type: 'dashed' } }
  },
  series: [{
    data: chartNewInfected.value,
    type: 'bar',
    itemStyle: {
      color: {
        type: 'linear',
        x: 0, y: 0, x2: 0, y2: 1,
        colorStops: [
          { offset: 0, color: colors.value.newInfected },
          { offset: 1, color: 'rgba(239, 68, 68, 0.3)' }
        ]
      },
      borderRadius: [4, 4, 0, 0]
    }
  }]
}));

// Опции для графика R(t)
const rtChartOptions = computed(() => ({
  title: {
    text: 'Коэффициент R(t)',
    left: 'center',
    textStyle: { color: colors.value.text, fontSize: 14 }
  },
  tooltip: {
    trigger: 'axis',
    formatter: (params: { value: number; name: string }[]) => {
      const data = params[0];
      const status = data.value < 1 ? 'Эпидемия затухает' : 'Эпидемия растёт';
      return `День ${data.name}<br/>R(t): <strong>${data.value.toFixed(2)}</strong><br/>${status}`;
    }
  },
  grid: {
    left: '12%',
    right: '5%',
    bottom: '15%',
    top: '18%'
  },
  xAxis: {
    type: 'category',
    data: chartDays.value,
    name: 'День',
    nameLocation: 'center',
    nameGap: 30,
    axisLine: { lineStyle: { color: colors.value.grid } },
    axisLabel: { color: colors.value.text }
  },
  yAxis: {
    type: 'value',
    name: 'R(t)',
    nameLocation: 'center',
    nameGap: 40,
    axisLine: { lineStyle: { color: colors.value.grid } },
    axisLabel: { color: colors.value.text },
    splitLine: { lineStyle: { color: colors.value.grid, type: 'dashed' } }
  },
  series: [
    {
      data: chartRt.value,
      type: 'line',
      smooth: true,
      symbol: 'none',
      lineStyle: { width: 3, color: colors.value.rt },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(139, 92, 246, 0.3)' },
            { offset: 1, color: 'rgba(139, 92, 246, 0.05)' }
          ]
        }
      },
      markLine: {
        silent: true,
        symbol: 'none',
        lineStyle: { color: '#22c55e', type: 'dashed', width: 2 },
        data: [{ yAxis: 1, label: { formatter: 'R=1', color: '#22c55e' } }]
      }
    }
  ]
}));
</script>

<template>
  <div class="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-5">
    <h2 class="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
      <svg class="w-5 h-5 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
          d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z"/>
      </svg>
      Аналитика
    </h2>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <!-- График SIRD -->
      <div class="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2">
        <VChart
          :option="sirdChartOptions"
          :autoresize="true"
          style="height: 260px;"
        />
      </div>

      <!-- График новых заражений -->
      <div class="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2">
        <VChart
          :option="newInfectedChartOptions"
          :autoresize="true"
          style="height: 260px;"
        />
      </div>

      <!-- График R(t) -->
      <div class="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2">
        <VChart
          :option="rtChartOptions"
          :autoresize="true"
          style="height: 260px;"
        />
      </div>
    </div>

    <!-- Пояснение -->
    <div class="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-sm text-blue-700 dark:text-blue-300">
      <strong>Что показывают графики:</strong>
      <ul class="mt-1 ml-4 list-disc space-y-1">
        <li><strong>SIRD модель</strong> — активные больные, выздоровевшие и умершие со временем</li>
        <li><strong>Новые случаи</strong> — пик показывает момент максимальной скорости распространения</li>
        <li><strong>R(t)</strong> — при R&lt;1 эпидемия идёт на спад, при R&gt;1 — распространяется</li>
      </ul>
    </div>
  </div>
</template>
