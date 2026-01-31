/**
 * Типы данных для симулятора распространения вируса
 * Модель SIRD: Susceptible-Infected-Recovered-Dead
 */

// Состояние симуляции на конкретный день
export interface SimulationState {
  day: number;              // Номер дня симуляции
  susceptible: number;      // Число здоровых (восприимчивых)
  infected: number;         // Число активных заражённых
  recovered: number;        // Число выздоровевших
  dead: number;             // Число умерших
  newInfected: number;      // Новые заражения за день
  newRecovered: number;     // Новые выздоровления за день
  newDead: number;          // Новые смерти за день
  rt: number;               // Эффективный коэффициент воспроизводства R(t)
  percentInfected: number;  // Процент активно заражённых
  totalCases: number;       // Всего заболевших за всё время
}

// Параметры симуляции, задаваемые пользователем
export interface SimulationParams {
  population: number;           // Общее население
  initialInfected: number;      // Начальное число заражённых
  startDistrictId: string;      // Район начала распространения
  minContacts: number;          // Минимальное число контактов в день
  maxContacts: number;          // Максимальное число контактов в день
  infectionProbability: number; // Вероятность заражения при контакте (0-1)
  recoveryRate: number;         // Вероятность выздоровления в день (0-1)
  mortalityRate: number;        // Смертность среди заражённых (0-1)
  simulationSpeed: number;      // Скорость симуляции (мс между шагами)
}

// Район города
export interface District {
  id: string;
  name: string;
  nameEn: string;
  population: number;
  density: 'low' | 'medium' | 'high';
  densityMultiplier: number;  // Множитель плотности для расчётов
  center: [number, number];   // Центр района [lat, lng]
  color: string;              // Базовый цвет района
  coordinates: number[][][];  // GeoJSON координаты полигона
  neighbors: string[];        // ID соседних районов
}

// Состояние заражения в районе
export interface DistrictState {
  districtId: string;
  susceptible: number;
  infected: number;
  recovered: number;
  dead: number;
  percentInfected: number;
  riskLevel: 'safe' | 'low' | 'medium' | 'high' | 'critical';
}

// Итоговая статистика симуляции
export interface SimulationSummary {
  totalDays: number;
  totalCases: number;
  totalDeaths: number;
  totalRecovered: number;
  peakDay: number;
  peakActiveInfected: number;
  peakNewInfections: number;
  mortalityPercent: number;
  recoveryPercent: number;
  averageGrowthRate: number;
}

// Тема оформления
export type Theme = 'light' | 'dark';

// Статус симуляции
export type SimulationStatus = 'idle' | 'running' | 'paused' | 'completed';
