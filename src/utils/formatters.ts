/**
 * Утилиты для форматирования данных
 */

/**
 * Форматирование числа с разделителями тысяч
 */
export function formatNumber(num: number, locale = 'ru-RU'): string {
  return num.toLocaleString(locale);
}

/**
 * Форматирование процента
 */
export function formatPercent(value: number, decimals = 2): string {
  return value.toFixed(decimals) + '%';
}

/**
 * Форматирование числа с префиксом знака
 */
export function formatWithSign(num: number, locale = 'ru-RU'): string {
  const prefix = num > 0 ? '+' : '';
  return prefix + num.toLocaleString(locale);
}

/**
 * Форматирование большого числа (сокращение: 1K, 1M)
 */
export function formatCompact(num: number): string {
  if (num >= 1_000_000) {
    return (num / 1_000_000).toFixed(1) + 'M';
  }
  if (num >= 1_000) {
    return (num / 1_000).toFixed(1) + 'K';
  }
  return num.toString();
}

/**
 * Форматирование дня симуляции
 */
export function formatDay(day: number): string {
  return `День ${day}`;
}

/**
 * Получение цвета для R(t)
 */
export function getRtColor(rt: number): string {
  if (rt < 1) return '#22c55e';    // Зелёный - безопасно
  if (rt < 1.5) return '#eab308';  // Жёлтый - предупреждение
  if (rt < 2) return '#f97316';    // Оранжевый - опасно
  return '#ef4444';                 // Красный - критично
}

/**
 * Получение текстового описания R(t)
 */
export function getRtDescription(rt: number): string {
  if (rt < 1) return 'Эпидемия затухает';
  if (rt < 1.5) return 'Медленный рост';
  if (rt < 2) return 'Активное распространение';
  return 'Экспоненциальный рост';
}

/**
 * Интерполяция цвета между зелёным и красным
 */
export function interpolateColor(percent: number): string {
  // Ограничиваем значение от 0 до 100
  const p = Math.max(0, Math.min(100, percent));

  if (p < 25) {
    // Зелёный -> Лайм
    const t = p / 25;
    return interpolateHex('#22c55e', '#84cc16', t);
  } else if (p < 50) {
    // Лайм -> Жёлтый
    const t = (p - 25) / 25;
    return interpolateHex('#84cc16', '#eab308', t);
  } else if (p < 75) {
    // Жёлтый -> Оранжевый
    const t = (p - 50) / 25;
    return interpolateHex('#eab308', '#f97316', t);
  } else {
    // Оранжевый -> Красный
    const t = (p - 75) / 25;
    return interpolateHex('#f97316', '#ef4444', t);
  }
}

/**
 * Интерполяция между двумя HEX цветами
 */
function interpolateHex(color1: string, color2: string, t: number): string {
  const r1 = parseInt(color1.slice(1, 3), 16);
  const g1 = parseInt(color1.slice(3, 5), 16);
  const b1 = parseInt(color1.slice(5, 7), 16);

  const r2 = parseInt(color2.slice(1, 3), 16);
  const g2 = parseInt(color2.slice(3, 5), 16);
  const b2 = parseInt(color2.slice(5, 7), 16);

  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const b = Math.round(b1 + (b2 - b1) * t);

  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}
