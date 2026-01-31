<script setup lang="ts">
/**
 * Итоговый отчёт после завершения симуляции
 * Модель SIRD: Susceptible-Infected-Recovered-Dead
 */
import { ref, watch, computed } from 'vue';
import { useSimulation } from '@/composables/useSimulation';
import { formatNumber } from '@/utils/formatters';
import { districts } from '@/engine/districts';

const { isCompleted, summary, params, reset } = useSimulation();

// Локальное состояние видимости модального окна
const isModalVisible = ref(false);

// Показываем модальное окно при завершении симуляции
watch(isCompleted, (completed) => {
  if (completed) {
    isModalVisible.value = true;
  }
});

// Закрыть модальное окно (без сброса данных)
function closeModal() {
  isModalVisible.value = false;
}

// Начать заново (сброс данных)
function startNew() {
  isModalVisible.value = false;
  reset();
}

// Компактное форматирование для больших чисел (1.5M, 500K)
function formatCompact(value: number): string {
  if (value >= 1000000) {
    return (value / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
  }
  if (value >= 1000) {
    return (value / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
  }
  return value.toString();
}

const formattedPeakActive = computed(() => {
  if (!summary.value) return '0';
  return formatCompact(summary.value.peakActiveInfected);
});

const startDistrict = computed(() => {
  return districts.find(d => d.id === params.value.startDistrictId)?.name ?? 'Неизвестно';
});
</script>

<template>
  <!-- Компактный баннер когда модальное окно закрыто -->
  <Transition
    enter-active-class="transition duration-200 ease-out"
    enter-from-class="opacity-0 -translate-y-2"
    enter-to-class="opacity-100 translate-y-0"
    leave-active-class="transition duration-150 ease-in"
    leave-from-class="opacity-100 translate-y-0"
    leave-to-class="opacity-0 -translate-y-2"
  >
    <div
      v-if="isCompleted && !isModalVisible"
      class="fixed top-20 left-1/2 -translate-x-1/2 z-[1500] bg-green-500 text-white px-6 py-3 rounded-xl shadow-lg flex items-center gap-4"
    >
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
      </svg>
      <span class="font-medium">Симуляция завершена за {{ summary?.totalDays }} дней</span>
      <button
        @click="isModalVisible = true"
        class="px-3 py-1 bg-white/20 hover:bg-white/30 rounded-lg text-sm transition-colors"
      >
        Подробнее
      </button>
      <button
        @click="startNew()"
        class="px-3 py-1 bg-white text-green-600 hover:bg-green-50 rounded-lg text-sm font-medium transition-colors"
      >
        Заново
      </button>
    </div>
  </Transition>

  <!-- Полное модальное окно -->
  <Transition
    enter-active-class="transition duration-300 ease-out"
    enter-from-class="opacity-0 transform scale-95"
    enter-to-class="opacity-100 transform scale-100"
    leave-active-class="transition duration-200 ease-in"
    leave-from-class="opacity-100 transform scale-100"
    leave-to-class="opacity-0 transform scale-95"
  >
    <div
      v-if="isCompleted && isModalVisible && summary"
      class="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      @click.self="closeModal"
    >
      <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <!-- Заголовок -->
        <div class="p-6 border-b border-gray-200 dark:border-gray-700">
          <div class="flex items-center justify-between">
            <h2 class="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
              <span class="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <svg class="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </span>
              Симуляция завершена
            </h2>
            <button
              @click="closeModal"
              class="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200
                     hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              title="Закрыть (данные сохранятся)"
            >
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>
        </div>

        <!-- Основная статистика -->
        <div class="p-6 space-y-6">
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div class="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
              <div class="text-3xl font-bold text-primary-600 dark:text-primary-400">
                {{ summary.totalDays }}
              </div>
              <div class="text-sm text-gray-600 dark:text-gray-400">Дней эпидемии</div>
            </div>

            <div class="text-center p-4 bg-purple-50 dark:bg-purple-900/30 rounded-xl">
              <div class="text-2xl font-bold text-purple-600 dark:text-purple-400">
                {{ formatCompact(summary.totalCases) }}
              </div>
              <div class="text-sm text-gray-600 dark:text-gray-400">Всего заболело</div>
            </div>

            <div class="text-center p-4 bg-green-50 dark:bg-green-900/30 rounded-xl">
              <div class="text-2xl font-bold text-green-600 dark:text-green-400">
                {{ formatCompact(summary.totalRecovered) }}
              </div>
              <div class="text-sm text-gray-600 dark:text-gray-400">Выздоровело</div>
            </div>

            <div class="text-center p-4 bg-gray-100 dark:bg-gray-700 rounded-xl">
              <div class="text-2xl font-bold text-gray-700 dark:text-gray-300">
                {{ formatCompact(summary.totalDeaths) }}
              </div>
              <div class="text-sm text-gray-600 dark:text-gray-400">Умерло</div>
            </div>
          </div>

          <!-- Вторая строка статистики -->
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div class="text-center p-4 bg-orange-50 dark:bg-orange-900/30 rounded-xl">
              <div class="text-2xl font-bold text-orange-600 dark:text-orange-400">
                {{ summary.peakDay }}
              </div>
              <div class="text-sm text-gray-600 dark:text-gray-400">День пика</div>
            </div>

            <div class="text-center p-4 bg-red-50 dark:bg-red-900/30 rounded-xl">
              <div class="text-2xl font-bold text-red-600 dark:text-red-400">
                {{ formattedPeakActive }}
              </div>
              <div class="text-sm text-gray-600 dark:text-gray-400">Макс. активных</div>
            </div>

            <div class="text-center p-4 bg-red-50 dark:bg-red-900/30 rounded-xl">
              <div class="text-2xl font-bold text-red-600 dark:text-red-400">
                {{ summary.mortalityPercent }}%
              </div>
              <div class="text-sm text-gray-600 dark:text-gray-400">Летальность</div>
            </div>

            <div class="text-center p-4 bg-green-50 dark:bg-green-900/30 rounded-xl">
              <div class="text-2xl font-bold text-green-600 dark:text-green-400">
                {{ summary.recoveryPercent }}%
              </div>
              <div class="text-sm text-gray-600 dark:text-gray-400">Выздоровление</div>
            </div>
          </div>

          <!-- Параметры симуляции -->
          <div class="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
            <h3 class="font-semibold text-blue-800 dark:text-blue-300 mb-3">Параметры симуляции</h3>
            <div class="grid grid-cols-2 gap-2 text-sm">
              <div class="flex justify-between">
                <span class="text-blue-600 dark:text-blue-400">Население:</span>
                <span class="font-medium text-blue-800 dark:text-blue-200">{{ formatNumber(params.population) }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-blue-600 dark:text-blue-400">Стартовый район:</span>
                <span class="font-medium text-blue-800 dark:text-blue-200">{{ startDistrict }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-blue-600 dark:text-blue-400">Контактов в день:</span>
                <span class="font-medium text-blue-800 dark:text-blue-200">{{ params.minContacts }}-{{ params.maxContacts }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-blue-600 dark:text-blue-400">Вероятность заражения:</span>
                <span class="font-medium text-blue-800 dark:text-blue-200">{{ (params.infectionProbability * 100).toFixed(0) }}%</span>
              </div>
              <div class="flex justify-between">
                <span class="text-blue-600 dark:text-blue-400">Скорость выздоровления:</span>
                <span class="font-medium text-blue-800 dark:text-blue-200">{{ (params.recoveryRate * 100).toFixed(0) }}%/день</span>
              </div>
              <div class="flex justify-between">
                <span class="text-blue-600 dark:text-blue-400">Летальность:</span>
                <span class="font-medium text-blue-800 dark:text-blue-200">{{ (params.mortalityRate * 100).toFixed(1) }}%</span>
              </div>
            </div>
          </div>

          <!-- Выводы -->
          <div class="space-y-4">
            <h3 class="font-semibold text-gray-900 dark:text-white">Что показала симуляция</h3>

            <div class="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl">
              <h4 class="font-medium text-yellow-800 dark:text-yellow-300 mb-2 flex items-center gap-2">
                <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"/>
                </svg>
                Ключевые наблюдения
              </h4>
              <ul class="text-sm text-yellow-700 dark:text-yellow-200 space-y-2">
                <li>• Эпидемия длилась {{ summary.totalDays }} дней от начала до затухания</li>
                <li>• Пик активных заражений пришёлся на день {{ summary.peakDay }} ({{ formattedPeakActive }} одновременно больных)</li>
                <li>• Из {{ formatNumber(summary.totalCases) }} заболевших выздоровело {{ formatNumber(summary.totalRecovered) }}, умерло {{ formatNumber(summary.totalDeaths) }}</li>
                <li>• Вирус распространился из {{ startDistrict }} района по всему городу</li>
              </ul>
            </div>

            <div class="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl">
              <h4 class="font-medium text-green-800 dark:text-green-300 mb-2 flex items-center gap-2">
                <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
                </svg>
                Модель SIRD
              </h4>
              <ul class="text-sm text-green-700 dark:text-green-200 space-y-2">
                <li>• <strong>S</strong>usceptible — здоровые, могут заразиться</li>
                <li>• <strong>I</strong>nfected — активно больные, распространяют вирус</li>
                <li>• <strong>R</strong>ecovered — выздоровевшие, имеют иммунитет</li>
                <li>• <strong>D</strong>ead — умершие от болезни</li>
              </ul>
            </div>
          </div>

          <!-- Кнопки -->
          <div class="flex gap-3">
            <button
              @click="closeModal"
              class="flex-1 py-3 px-6 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600
                     text-gray-700 dark:text-gray-300 font-semibold rounded-xl
                     transition-colors duration-200"
            >
              Закрыть
            </button>
            <button
              @click="startNew()"
              class="flex-1 py-3 px-6 bg-primary-500 hover:bg-primary-600
                     text-white font-semibold rounded-xl
                     transition-colors duration-200
                     flex items-center justify-center gap-2"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
              </svg>
              Начать заново
            </button>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>
