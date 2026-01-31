<script setup lang="ts">
/**
 * Главный компонент приложения
 * Симулятор распространения вируса в Бишкеке
 * Модель SIRD: Susceptible-Infected-Recovered-Dead
 */
import { computed } from 'vue';
import { useSimulation } from '@/composables/useSimulation';

// Компоненты
import ThemeToggle from '@/components/ThemeToggle.vue';
import ControlPanel from '@/components/ControlPanel.vue';
import StatisticsPanel from '@/components/StatisticsPanel.vue';
import MapVisualization from '@/components/MapVisualization.vue';
import ChartPanel from '@/components/ChartPanel.vue';
import SimulationSummary from '@/components/SimulationSummary.vue';

const { status, isIdle } = useSimulation();

// Статус для отображения
const statusText = computed(() => ({
  idle: 'Готов к запуску',
  running: 'Симуляция идёт...',
  paused: 'Пауза',
  completed: 'Завершено'
}[status.value]));

const statusColor = computed(() => ({
  idle: 'bg-gray-500',
  running: 'bg-green-500 animate-pulse',
  paused: 'bg-yellow-500',
  completed: 'bg-blue-500'
}[status.value]));
</script>

<template>
  <div class="min-h-screen bg-gray-100 dark:bg-gray-900 transition-colors duration-200">
    <!-- Header -->
    <header class="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-40">
      <div class="max-w-7xl mx-auto px-4 py-4">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <!-- Лого -->
            <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center shadow-lg">
              <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"/>
              </svg>
            </div>
            <div>
              <h1 class="text-xl font-bold text-gray-900 dark:text-white">
                Симулятор эпидемии
              </h1>
              <p class="text-sm text-gray-500 dark:text-gray-400">
                Бишкек, Кыргызстан • Модель SIRD
              </p>
            </div>
          </div>

          <div class="flex items-center gap-4">
            <!-- Статус -->
            <div class="flex items-center gap-2 px-3 py-1.5 bg-gray-100 dark:bg-gray-700 rounded-full">
              <span :class="statusColor" class="w-2 h-2 rounded-full"></span>
              <span class="text-sm font-medium text-gray-700 dark:text-gray-300">
                {{ statusText }}
              </span>
            </div>
            <!-- Тема -->
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>

    <!-- Информационный баннер -->
    <div v-if="isIdle" class="bg-blue-50 dark:bg-blue-900/20 border-b border-blue-100 dark:border-blue-800">
      <div class="max-w-7xl mx-auto px-4 py-3">
        <div class="flex items-start gap-3">
          <svg class="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"/>
          </svg>
          <div class="text-sm text-blue-800 dark:text-blue-200">
            <strong>Это образовательная модель SIRD</strong> — она показывает принципы распространения инфекции с учётом выздоровления и смертности. Как пример берется город Бишкек.
            Выберите район начала, настройте параметры и нажмите "Запустить".
          </div>
        </div>
      </div>
    </div>

    <!-- Основной контент -->
    <main class="max-w-7xl mx-auto px-4 py-6">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- Левая колонка: Управление -->
        <aside class="lg:col-span-3">
          <ControlPanel />
        </aside>

        <!-- Центральная колонка: Карта -->
        <div class="lg:col-span-6">
          <MapVisualization />
        </div>

        <!-- Правая колонка: Статистика -->
        <aside class="lg:col-span-3">
          <StatisticsPanel />
        </aside>
      </div>

      <!-- Графики -->
      <div class="mt-6">
        <ChartPanel />
      </div>

      <!-- Пояснение к модели -->
      <div class="mt-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
        <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <svg class="w-5 h-5 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/>
          </svg>
          О модели SIRD
        </h2>

        <div class="grid md:grid-cols-2 gap-6">
          <div>
            <h3 class="font-medium text-gray-800 dark:text-gray-200 mb-2">Состояния модели</h3>
            <div class="space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <div class="flex items-center gap-2">
                <span class="w-3 h-3 rounded-full bg-blue-500"></span>
                <span><strong>S</strong>usceptible — здоровые, могут заразиться</span>
              </div>
              <div class="flex items-center gap-2">
                <span class="w-3 h-3 rounded-full bg-orange-500"></span>
                <span><strong>I</strong>nfected — активно больные, распространяют вирус</span>
              </div>
              <div class="flex items-center gap-2">
                <span class="w-3 h-3 rounded-full bg-green-500"></span>
                <span><strong>R</strong>ecovered — выздоровевшие, имеют иммунитет</span>
              </div>
              <div class="flex items-center gap-2">
                <span class="w-3 h-3 rounded-full bg-gray-500"></span>
                <span><strong>D</strong>ead — умершие от болезни</span>
              </div>
            </div>
          </div>

          <div>
            <h3 class="font-medium text-gray-800 dark:text-gray-200 mb-2">Ключевые параметры</h3>
            <ul class="text-sm text-gray-600 dark:text-gray-400 space-y-2">
              <li class="flex items-start gap-2">
                <span class="text-primary-500 mt-1">R₀</span>
                <span>Базовый коэффициент — сколько людей заражает один больной. R₀ > 1 — рост, R₀ &lt; 1 — затухание</span>
              </li>
              <li class="flex items-start gap-2">
                <span class="text-green-500 mt-1">γ</span>
                <span>Скорость выздоровления — какая доля больных выздоравливает в день</span>
              </li>
              <li class="flex items-start gap-2">
                <span class="text-red-500 mt-1">μ</span>
                <span>Летальность — процент заболевших, которые умирают</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </main>

    <!-- Footer -->
    <footer class="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 mt-8">
      <div class="max-w-7xl mx-auto px-4 py-4">
        <p class="text-center text-sm text-gray-500 dark:text-gray-400">
          Образовательный проект • Модель SIRD •
          Не является медицинским прогнозом
        </p>
      </div>
    </footer>

    <!-- Модальное окно итогов -->
    <SimulationSummary />
  </div>
</template>
