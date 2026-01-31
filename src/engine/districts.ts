/**
 * Данные о районах города Бишкек
 * 4 официальных района: Первомайский, Октябрьский, Ленинский, Свердловский
 */

import type { District } from '@/types';

// Центр Бишкека
export const BISHKEK_CENTER: [number, number] = [42.87, 74.59];
export const BISHKEK_ZOOM = 12;

// Границы карты (только Бишкек)
export const BISHKEK_BOUNDS: [[number, number], [number, number]] = [
  [42.79, 74.48], // Юго-запад
  [42.95, 74.72]  // Северо-восток
];

// 4 официальных района Бишкека с реалистичными границами
export const districts: District[] = [
  {
    id: 'pervomaysky',
    name: 'Первомайский',
    nameEn: 'Pervomaysky',
    population: 520000, // Самый густонаселённый
    density: 'high',
    densityMultiplier: 1.3,
    center: [42.865, 74.635],
    color: '#3b82f6', // Синий
    neighbors: ['oktyabrsky', 'sverdlovsky'],
    // Восточная часть города (к востоку от проспекта Мира)
    coordinates: [[
      [74.595, 42.830], // Юго-запад (проспект Мира)
      [74.680, 42.830], // Юго-восток
      [74.680, 42.870], // Восток
      [74.660, 42.900], // Северо-восток
      [74.595, 42.900], // Север (до ул. Костанайской)
      [74.595, 42.830]  // Замыкание
    ]]
  },
  {
    id: 'oktyabrsky',
    name: 'Октябрьский',
    nameEn: 'Oktyabrsky',
    population: 480000,
    density: 'high',
    densityMultiplier: 1.2,
    center: [42.845, 74.590],
    color: '#8b5cf6', // Фиолетовый
    neighbors: ['pervomaysky', 'leninsky', 'sverdlovsky'],
    // Юго-восточная часть (включает парк Победы, село Верхний Кок-Жар)
    coordinates: [[
      [74.560, 42.810], // Юго-запад
      [74.595, 42.810], // Юг (до проспекта Мира)
      [74.595, 42.870], // Переход к Первомайскому
      [74.560, 42.880], // Север
      [74.530, 42.860], // Северо-запад
      [74.530, 42.830], // Запад
      [74.560, 42.810]  // Замыкание
    ]]
  },
  {
    id: 'leninsky',
    name: 'Ленинский',
    nameEn: 'Leninsky',
    population: 450000,
    density: 'medium',
    densityMultiplier: 1.0,
    center: [42.855, 74.530],
    color: '#10b981', // Зелёный
    neighbors: ['oktyabrsky', 'sverdlovsky'],
    // Юго-западная часть города
    coordinates: [[
      [74.480, 42.820], // Юго-запад
      [74.530, 42.810], // Юг (до Октябрьского)
      [74.530, 42.860], // Восток
      [74.560, 42.880], // Северо-восток
      [74.530, 42.900], // Север
      [74.480, 42.890], // Северо-запад
      [74.480, 42.820]  // Замыкание
    ]]
  },
  {
    id: 'sverdlovsky',
    name: 'Свердловский',
    nameEn: 'Sverdlovsky',
    population: 550000, // Включает жилмассивы
    density: 'medium',
    densityMultiplier: 1.1,
    center: [42.895, 74.580],
    color: '#f59e0b', // Оранжевый
    neighbors: ['pervomaysky', 'oktyabrsky', 'leninsky'],
    // Северо-восточная часть (включает жилмассивы Ак-Тилек, Келечек, Ак-Бата)
    coordinates: [[
      [74.530, 42.900], // Юго-запад (от Ленинского)
      [74.560, 42.880], // Юг (от Октябрьского)
      [74.595, 42.900], // От Первомайского
      [74.660, 42.900], // Северо-восток (Первомайский)
      [74.660, 42.940], // Север
      [74.530, 42.940], // Северо-запад
      [74.530, 42.900]  // Замыкание
    ]]
  }
];

// Общее население всех районов
export const TOTAL_POPULATION = districts.reduce((sum, d) => sum + d.population, 0);

/**
 * Получить район по ID
 */
export function getDistrictById(id: string): District | undefined {
  return districts.find(d => d.id === id);
}

/**
 * Конвертировать координаты района в GeoJSON Feature
 */
export function districtToGeoJSON(district: District) {
  return {
    type: 'Feature' as const,
    properties: {
      id: district.id,
      name: district.name,
      population: district.population,
      density: district.density
    },
    geometry: {
      type: 'Polygon' as const,
      coordinates: district.coordinates
    }
  };
}

/**
 * Получить все районы как GeoJSON FeatureCollection
 */
export function getAllDistrictsGeoJSON() {
  return {
    type: 'FeatureCollection' as const,
    features: districts.map(districtToGeoJSON)
  };
}

/**
 * Распределить население по районам пропорционально их базовому населению
 */
export function distributePopulation(totalPopulation: number): Map<string, number> {
  const result = new Map<string, number>();
  const baseTotalPop = districts.reduce((sum, d) => sum + d.population, 0);

  let distributed = 0;
  districts.forEach((district, index) => {
    if (index === districts.length - 1) {
      // Последний район получает остаток (избегаем ошибок округления)
      result.set(district.id, totalPopulation - distributed);
    } else {
      const share = Math.round((district.population / baseTotalPop) * totalPopulation);
      result.set(district.id, share);
      distributed += share;
    }
  });

  return result;
}
