<script setup lang="ts">
/**
 * Компонент подсказки (tooltip)
 */
import { ref } from 'vue';

defineProps<{
  text: string;
}>();

const isVisible = ref(false);
</script>

<template>
  <div class="relative inline-block">
    <button
      @mouseenter="isVisible = true"
      @mouseleave="isVisible = false"
      @focus="isVisible = true"
      @blur="isVisible = false"
      class="inline-flex items-center justify-center w-4 h-4 text-xs
             text-gray-500 dark:text-gray-400
             hover:text-gray-700 dark:hover:text-gray-200
             focus:outline-none"
      type="button"
    >
      <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
        <path
          fill-rule="evenodd"
          d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z"
          clip-rule="evenodd"
        />
      </svg>
    </button>

    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 translate-y-1"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 translate-y-1"
    >
      <div
        v-if="isVisible"
        class="absolute z-50 w-64 p-3 text-sm
               bg-gray-900 dark:bg-gray-100
               text-white dark:text-gray-900
               rounded-lg shadow-lg
               -top-2 left-6
               transform"
      >
        <div
          class="absolute w-2 h-2 bg-gray-900 dark:bg-gray-100
                 transform rotate-45
                 -left-1 top-3"
        ></div>
        {{ text }}
      </div>
    </Transition>
  </div>
</template>
