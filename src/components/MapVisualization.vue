<script setup lang="ts">
/**
 * Интерактивная карта Бишкека с визуализацией заражения по районам
 * Модель SIRD: Susceptible-Infected-Recovered-Dead
 */
import { ref, onMounted, watch, onUnmounted } from 'vue';
import L from 'leaflet';
import { useSimulation } from '@/composables/useSimulation';
import { districts, BISHKEK_CENTER, BISHKEK_ZOOM, BISHKEK_BOUNDS } from '@/engine/districts';
import { interpolateColor, formatNumber, formatPercent } from '@/utils/formatters';

const { districtStates } = useSimulation();

const mapContainer = ref<HTMLElement | null>(null);
let map: L.Map | null = null;
let geoJsonLayer: L.GeoJSON | null = null;
let districtLabels: L.Marker[] = [];

// Создание карты
onMounted(() => {
  if (!mapContainer.value) return;

  map = L.map(mapContainer.value, {
    center: BISHKEK_CENTER,
    zoom: BISHKEK_ZOOM,
    minZoom: 11,
    maxZoom: 16,
    zoomControl: true,
    attributionControl: false,
    maxBounds: L.latLngBounds(BISHKEK_BOUNDS[0], BISHKEK_BOUNDS[1]),
    maxBoundsViscosity: 1.0
  });

  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    maxZoom: 19,
    subdomains: 'abcd'
  }).addTo(map);

  L.control.attribution({
    position: 'bottomleft',
    prefix: false
  }).addAttribution('&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>').addTo(map);

  createDistrictsLayer();
  createDistrictLabels();

  if (geoJsonLayer) {
    map.fitBounds(geoJsonLayer.getBounds(), { padding: [20, 20] });
  }
});

onUnmounted(() => {
  if (map) {
    map.remove();
    map = null;
  }
});

watch(districtStates, () => {
  updateDistrictColors();
  updateDistrictLabels();
}, { deep: true });

function createDistrictsLayer() {
  if (!map) return;

  const features = districts.map(district => ({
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
  }));

  geoJsonLayer = L.geoJSON(
    { type: 'FeatureCollection', features } as GeoJSON.FeatureCollection,
    {
      style: (feature) => getDistrictStyle((feature as GeoJSON.Feature)?.properties?.id),
      onEachFeature: (_feature, layer) => {
        layer.on({
          mouseover: highlightFeature,
          mouseout: resetHighlight,
          click: showDistrictInfo
        });
      }
    }
  ).addTo(map);
}

function createDistrictLabels() {
  if (!map) return;

  districts.forEach(district => {
    const state = districtStates.value.find(s => s.districtId === district.id);
    const infected = state?.infected ?? 0;

    const icon = L.divIcon({
      className: 'district-label',
      html: `
        <div class="district-label-content">
          <div class="district-name">${district.name}</div>
          <div class="district-infected">${formatNumber(infected)}</div>
        </div>
      `,
      iconSize: [100, 40],
      iconAnchor: [50, 20]
    });

    const marker = L.marker(district.center, { icon, interactive: false }).addTo(map!);
    districtLabels.push(marker);
  });
}

function updateDistrictLabels() {
  districts.forEach((district, index) => {
    const state = districtStates.value.find(s => s.districtId === district.id);
    const infected = state?.infected ?? 0;

    const icon = L.divIcon({
      className: 'district-label',
      html: `
        <div class="district-label-content">
          <div class="district-name">${district.name}</div>
          <div class="district-infected">${formatNumber(infected)} <span class="sick-icon">+</span></div>
        </div>
      `,
      iconSize: [100, 40],
      iconAnchor: [50, 20]
    });

    if (districtLabels[index]) {
      districtLabels[index].setIcon(icon);
    }
  });
}

function getDistrictStyle(districtId: string | undefined) {
  const state = districtStates.value.find(s => s.districtId === districtId);
  const percent = state?.percentInfected ?? 0;

  return {
    fillColor: interpolateColor(percent),
    weight: 2,
    opacity: 1,
    color: '#ffffff',
    dashArray: '',
    fillOpacity: 0.65
  };
}

function updateDistrictColors() {
  if (!geoJsonLayer) return;

  geoJsonLayer.eachLayer((layer) => {
    const geoLayer = layer as L.GeoJSON;
    const feature = geoLayer.feature as GeoJSON.Feature | undefined;
    if (feature && feature.properties) {
      const style = getDistrictStyle(feature.properties.id);
      (layer as L.Path).setStyle(style);
    }
  });
}

function highlightFeature(e: L.LeafletMouseEvent) {
  const layer = e.target as L.Path;
  layer.setStyle({
    weight: 3,
    color: '#1f2937',
    dashArray: '',
    fillOpacity: 0.8
  });
  layer.bringToFront();
}

function resetHighlight(e: L.LeafletMouseEvent) {
  const layer = e.target as L.GeoJSON;
  const feature = layer.feature as GeoJSON.Feature | undefined;
  if (feature && feature.properties) {
    const style = getDistrictStyle(feature.properties.id);
    (layer as unknown as L.Path).setStyle(style);
  }
}

function showDistrictInfo(e: L.LeafletMouseEvent) {
  const layer = e.target as L.GeoJSON;
  const feature = layer.feature as GeoJSON.Feature | undefined;
  if (!feature || !feature.properties) return;

  const props = feature.properties;
  const district = districts.find(d => d.id === props.id);
  const state = districtStates.value.find(s => s.districtId === props.id);

  if (!district || !state) return;

  const totalPop = state.susceptible + state.infected + state.recovered + state.dead;

  const densityText = {
    low: 'Низкая',
    medium: 'Средняя',
    high: 'Высокая'
  }[district.density];

  const riskColors = {
    safe: '#22c55e',
    low: '#84cc16',
    medium: '#eab308',
    high: '#f97316',
    critical: '#ef4444'
  };

  const riskText = {
    safe: 'Безопасно',
    low: 'Низкий риск',
    medium: 'Средний риск',
    high: 'Высокий риск',
    critical: 'Критический'
  }[state.riskLevel];

  const popupContent = `
    <div style="min-width: 220px; font-family: system-ui, sans-serif; padding: 4px;">
      <h3 style="margin: 0 0 10px 0; font-size: 16px; font-weight: 600; color: #1f2937;">${district.name}</h3>
      <div style="display: grid; gap: 6px; font-size: 13px;">
        <div style="display: flex; justify-content: space-between;">
          <span style="color: #6b7280;">Население:</span>
          <strong style="color: #1f2937;">${formatNumber(totalPop)}</strong>
        </div>
        <div style="display: flex; justify-content: space-between;">
          <span style="color: #6b7280;">Плотность:</span>
          <strong style="color: #1f2937;">${densityText}</strong>
        </div>
        <hr style="margin: 6px 0; border: none; border-top: 1px solid #e5e7eb;">
        <div style="display: flex; justify-content: space-between;">
          <span style="color: #6b7280;">Здоровых:</span>
          <strong style="color: #3b82f6;">${formatNumber(state.susceptible)}</strong>
        </div>
        <div style="display: flex; justify-content: space-between;">
          <span style="color: #6b7280;">Активно болеют:</span>
          <strong style="color: #f97316;">${formatNumber(state.infected)}</strong>
        </div>
        <div style="display: flex; justify-content: space-between;">
          <span style="color: #6b7280;">Выздоровело:</span>
          <strong style="color: #22c55e;">${formatNumber(state.recovered)}</strong>
        </div>
        <div style="display: flex; justify-content: space-between;">
          <span style="color: #6b7280;">Умерло:</span>
          <strong style="color: #6b7280;">${formatNumber(state.dead)}</strong>
        </div>
        <hr style="margin: 6px 0; border: none; border-top: 1px solid #e5e7eb;">
        <div style="display: flex; justify-content: space-between;">
          <span style="color: #6b7280;">% активных больных:</span>
          <strong style="color: #f97316;">${formatPercent(state.percentInfected)}</strong>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 4px;">
          <span style="color: #6b7280;">Статус:</span>
          <span style="background: ${riskColors[state.riskLevel]}; color: white; padding: 3px 10px; border-radius: 12px; font-size: 11px; font-weight: 500;">
            ${riskText}
          </span>
        </div>
      </div>
    </div>
  `;

  L.popup({
    closeButton: true,
    className: 'custom-popup'
  })
    .setLatLng(e.latlng)
    .setContent(popupContent)
    .openOn(map!);
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <!-- Карта -->
    <div class="relative w-full h-[450px] lg:h-[520px] rounded-xl overflow-hidden shadow-lg border border-gray-200 dark:border-gray-700">
      <div ref="mapContainer" class="w-full h-full z-0"></div>
    </div>

    <!-- Панель под картой: день и легенда -->
    <div class="flex flex-col sm:flex-row gap-3">
      <!-- Легенда -->
      <div class="flex-1 bg-white dark:bg-gray-800 rounded-lg shadow p-3 border border-gray-200 dark:border-gray-700">
        <div class="text-xs text-gray-500 dark:text-gray-400 mb-2">Уровень активного заражения в районе</div>
        <div class="flex items-center gap-0.5">
          <div class="flex-1 h-4 rounded-l" style="background: #22c55e;"></div>
          <div class="flex-1 h-4" style="background: #84cc16;"></div>
          <div class="flex-1 h-4" style="background: #eab308;"></div>
          <div class="flex-1 h-4" style="background: #f97316;"></div>
          <div class="flex-1 h-4 rounded-r" style="background: #ef4444;"></div>
        </div>
        <div class="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
          <span>0%</span>
          <span>15%</span>
          <span>30%+</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style>
.district-label {
  background: transparent !important;
  border: none !important;
}

.district-label-content {
  text-align: center;
  text-shadow: 0 1px 2px rgba(0,0,0,0.5);
  pointer-events: none;
}

.district-name {
  font-size: 11px;
  font-weight: 600;
  color: #1f2937;
  background: rgba(255,255,255,0.85);
  padding: 2px 6px;
  border-radius: 4px;
  display: inline-block;
  margin-bottom: 2px;
}

.district-infected {
  font-size: 12px;
  font-weight: 700;
  color: #fff;
  background: rgba(249, 115, 22, 0.9);
  padding: 2px 8px;
  border-radius: 4px;
  display: inline-block;
}

.sick-icon {
  font-size: 10px;
}

.dark .district-name {
  background: rgba(31, 41, 55, 0.9);
  color: #f3f4f6;
}

.leaflet-popup-content-wrapper {
  border-radius: 12px !important;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15) !important;
  padding: 0 !important;
}

.leaflet-popup-content {
  margin: 12px 14px !important;
}

.leaflet-popup-tip {
  box-shadow: none !important;
}

.leaflet-popup-close-button {
  top: 8px !important;
  right: 8px !important;
  color: #6b7280 !important;
}

.leaflet-popup-close-button:hover {
  color: #1f2937 !important;
}

.leaflet-control-zoom {
  border: none !important;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1) !important;
}

.leaflet-control-zoom a {
  background: white !important;
  color: #374151 !important;
  border: none !important;
  width: 32px !important;
  height: 32px !important;
  line-height: 32px !important;
  font-size: 16px !important;
}

.leaflet-control-zoom a:hover {
  background: #f3f4f6 !important;
}

.leaflet-control-zoom-in {
  border-radius: 8px 8px 0 0 !important;
}

.leaflet-control-zoom-out {
  border-radius: 0 0 8px 8px !important;
}

.leaflet-control-attribution {
  background: rgba(255, 255, 255, 0.8) !important;
  padding: 2px 8px !important;
  font-size: 10px !important;
  border-radius: 4px !important;
}

.dark .leaflet-control-zoom a {
  background: #1f2937 !important;
  color: #e5e7eb !important;
}

.dark .leaflet-control-zoom a:hover {
  background: #374151 !important;
}

.dark .leaflet-popup-content-wrapper {
  background: #1f2937 !important;
}

.dark .leaflet-popup-tip {
  background: #1f2937 !important;
}

.dark .leaflet-popup-content h3 {
  color: #f3f4f6 !important;
}

.dark .leaflet-popup-content span[style*="color: #6b7280"] {
  color: #9ca3af !important;
}

.dark .leaflet-popup-content strong[style*="color: #1f2937"] {
  color: #f3f4f6 !important;
}

.dark .leaflet-popup-content hr {
  border-color: #374151 !important;
}

.dark .leaflet-popup-close-button {
  color: #9ca3af !important;
}

.dark .leaflet-popup-close-button:hover {
  color: #f3f4f6 !important;
}

.dark .leaflet-control-attribution {
  background: rgba(31, 41, 55, 0.8) !important;
  color: #9ca3af !important;
}

.dark .leaflet-control-attribution a {
  color: #60a5fa !important;
}

.dark .leaflet-tile-pane {
  filter: brightness(0.85) contrast(1.1) saturate(0.9);
}
</style>
