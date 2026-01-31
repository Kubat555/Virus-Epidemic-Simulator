# Симулятор эпидемии — Бишкек

Интерактивный веб-симулятор распространения вируса в городе Бишкек с использованием эпидемиологической модели SIRD.

![Vue.js](https://img.shields.io/badge/Vue.js-3.x-4FC08D?logo=vue.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript)
![Vite](https://img.shields.io/badge/Vite-6.x-646CFF?logo=vite)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.x-06B6D4?logo=tailwindcss)

## История создания

В начале 2026 года в Индии появилась новая вспышка вируса Нипах. Наблюдая за новостями и пытаясь понять динамику распространения инфекции, появилась идея создать образовательный симулятор, который наглядно показывает, как эпидемия может развиваться в городе.

Бишкек был выбран как город для симуляции — это позволяет жителям Кыргызстана лучше понять потенциальные риски и важность профилактических мер.

## Возможности

- **Интерактивная карта** — 4 района Бишкека с визуализацией уровня заражения
- **Модель SIRD** — реалистичная эпидемиологическая модель с выздоровлением и смертностью
- **Настраиваемые параметры**:
  - Население города
  - Район начала распространения
  - Количество контактов в день
  - Вероятность заражения при контакте
  - Скорость выздоровления
  - Летальность вируса
- **Графики в реальном времени** — динамика SIRD, новые случаи, коэффициент R(t)
- **Статистика по районам** — детальная информация при клике на район
- **Итоговый отчёт** — полная статистика после завершения симуляции
- **Тёмная тема** — поддержка светлой и тёмной темы

## Модель SIRD

Симулятор использует классическую эпидемиологическую модель SIRD:

- **S** (Susceptible) — здоровые люди, которые могут заразиться
- **I** (Infected) — активно болеющие, распространяют вирус
- **R** (Recovered) — выздоровевшие, имеют иммунитет
- **D** (Dead) — умершие от болезни

### Ключевые параметры

| Параметр | Описание |
|----------|----------|
| R₀ | Базовый коэффициент воспроизводства (сколько людей заражает один больной) |
| γ (gamma) | Скорость выздоровления (доля больных, завершающих болезнь в день) |
| μ (mu) | Летальность (процент умирающих среди заболевших) |

## Технологии

- **Vue 3** — фреймворк с Composition API
- **TypeScript** — типизация
- **Vite** — сборка
- **Pinia** — управление состоянием
- **Leaflet** — интерактивные карты
- **ECharts** — графики
- **Tailwind CSS** — стилизация

## Установка и запуск

```bash
# Клонирование репозитория
git clone https://github.com/your-username/virus-simulator-bishkek.git
cd virus-simulator-bishkek

# Установка зависимостей
npm install

# Запуск в режиме разработки
npm run dev

# Сборка для продакшена
npm run build
```

## Структура проекта

```
src/
├── components/       # Vue компоненты
│   ├── ControlPanel.vue      # Панель управления
│   ├── MapVisualization.vue  # Карта с районами
│   ├── StatisticsPanel.vue   # Статистика
│   ├── ChartPanel.vue        # Графики
│   └── SimulationSummary.vue # Итоговый отчёт
├── engine/           # Логика симуляции
│   ├── simulationEngine.ts   # Движок SIRD модели
│   └── districts.ts          # Данные о районах
├── stores/           # Pinia stores
├── composables/      # Vue composables
├── types/            # TypeScript типы
└── utils/            # Утилиты
```

## Районы Бишкека

Симулятор включает 4 официальных района города:

1. **Первомайский** — восточная часть города
2. **Октябрьский** — юго-восточная часть
3. **Ленинский** — юго-западная часть
4. **Свердловский** — северная часть

Вирус распространяется внутри районов и между соседними районами.

## Ограничения модели

Это **образовательная модель**, которая показывает общие принципы распространения инфекции. Она НЕ учитывает:

- Карантинные меры и локдауны
- Вакцинацию
- Социальное дистанцирование
- Суперспредеров
- Возрастные группы
- Сезонность

**Не используйте результаты симуляции для медицинских прогнозов.**

## Лицензия

MIT License

---

*Создано в образовательных целях для понимания динамики распространения инфекционных заболеваний.*

---

# Epidemic Simulator — Bishkek (English)

An interactive web simulator for virus spread in Bishkek city using the SIRD epidemiological model.

## Background

In early 2026, a new Nipah virus outbreak emerged in India. While following the news and trying to understand the dynamics of infection spread, the idea came to create an educational simulator that visually demonstrates how an epidemic can develop in a city.

Bishkek was chosen as the simulation city — this allows residents of Kyrgyzstan to better understand potential risks and the importance of preventive measures.

## Features

- **Interactive map** — 4 districts of Bishkek with infection level visualization
- **SIRD model** — realistic epidemiological model with recovery and mortality
- **Customizable parameters**:
  - City population
  - Starting district for outbreak
  - Number of daily contacts
  - Infection probability per contact
  - Recovery rate
  - Virus mortality rate
- **Real-time charts** — SIRD dynamics, new cases, R(t) coefficient
- **District statistics** — detailed information on district click
- **Final report** — complete statistics after simulation ends
- **Dark theme** — light and dark theme support

## SIRD Model

The simulator uses the classic SIRD epidemiological model:

- **S** (Susceptible) — healthy people who can get infected
- **I** (Infected) — actively sick, spreading the virus
- **R** (Recovered) — recovered with immunity
- **D** (Dead) — died from the disease

### Key Parameters

| Parameter | Description |
|-----------|-------------|
| R₀ | Basic reproduction number (how many people one patient infects) |
| γ (gamma) | Recovery rate (fraction of patients completing illness per day) |
| μ (mu) | Mortality rate (percentage of deaths among infected) |

## Tech Stack

- **Vue 3** — framework with Composition API
- **TypeScript** — type safety
- **Vite** — build tool
- **Pinia** — state management
- **Leaflet** — interactive maps
- **ECharts** — charts
- **Tailwind CSS** — styling

## Installation

```bash
# Clone repository
git clone https://github.com/your-username/virus-simulator-bishkek.git
cd virus-simulator-bishkek

# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

## Bishkek Districts

The simulator includes 4 official city districts:

1. **Pervomaysky** — eastern part of the city
2. **Oktyabrsky** — southeastern part
3. **Leninsky** — southwestern part
4. **Sverdlovsky** — northern part

The virus spreads within districts and between neighboring districts.

## Model Limitations

This is an **educational model** that demonstrates general principles of infection spread. It does NOT account for:

- Quarantine measures and lockdowns
- Vaccination
- Social distancing
- Superspreaders
- Age groups
- Seasonality

**Do not use simulation results for medical predictions.**

## License

MIT License

---

*Created for educational purposes to understand the dynamics of infectious disease spread.*
