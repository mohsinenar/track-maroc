<template>
    <div>
        
        <l-tile-layer 
            :key="activeLayer.key" 
            :url="activeLayer.url" 
            layer-type="base" 
            :name="activeLayer.name"
        />

        <div class="fab-container">
            <ion-button 
                @click="toggleExpanded"
                class="fab-main"
                :class="{ rotated: isExpanded }"
                shape="round"
            >
                <ion-icon  slot="icon-only" :icon="mapOutline" />
            </ion-button>
            <div :class="['fab-menu', { expanded: isExpanded }]">
                <ion-button 
                    v-for="layer in mapLayers" 
                    :key="layer.key"
                    @click="setActiveLayer(layer.key)"
                    :class="['fab-option', { active: activeLayer.key === layer.key }]"
                    v-show="isExpanded"
                    fill="outline"
                    shape="round"
                    size="small"
                >
                    {{ layer.name }}
                </ion-button>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { LControlZoom, LTileLayer } from '@vue-leaflet/vue-leaflet';
import { IonButton, IonIcon } from '@ionic/vue';
import { layersOutline, mapOutline } from 'ionicons/icons';

// Map layers configuration
const mapLayers = [
    {
        key: 'google-satellite-hybrid',
        url: 'https://mt0.google.com/vt/lyrs=y&hl=en&x={x}&y={y}&z={z}&s=Ga',
        layerType: 'base',
        name: 'Google Satellite Hybrid'
    },
    {
        key: 'google-satellite',
        url: 'https://mt0.google.com/vt/lyrs=s&hl=en&x={x}&y={y}&z={z}&s=Ga',
        layerType: 'base',
        name: 'Google Satellite'
    },
    {
        key: 'google-terrain',
        url: 'https://mt0.google.com/vt/lyrs=p&hl=en&x={x}&y={y}&z={z}&s=Ga',
        layerType: 'base',
        name: 'Google Terrain'
    },
    {
        key: 'google-roadmap',
        url: 'https://mt0.google.com/vt/lyrs=m&hl=en&x={x}&y={y}&z={z}&s=Ga',
        layerType: 'base',
        name: 'Google Roadmap'
    }
];

// Active layer state
const activeLayerKey = ref('google-satellite-hybrid');
const isExpanded = ref(false);

// Computed property to get the active layer object
const activeLayer = computed(() => {
    return mapLayers.find(layer => layer.key === activeLayerKey.value) || mapLayers[0];
});

// Function to set active layer
const setActiveLayer = (layerKey: string) => {
    activeLayerKey.value = layerKey;
    isExpanded.value = false; // Close FAB after selection
};

// Function to toggle FAB expansion
const toggleExpanded = () => {
    isExpanded.value = !isExpanded.value;
};
</script>

<style scoped>
.fab-container {
    position: absolute;
    top: 20px;
    left: 20px;
    z-index: 1000;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
}




.fab-menu {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-top: 8px;
    opacity: 0;
    transform: translateY(-10px);
    transition: all 0.3s ease;
    pointer-events: none;
}

.fab-menu.expanded {
    opacity: 1;
    transform: translateY(0);
    pointer-events: auto;
}

.fab-option {
    --background: white;
    --color: #333;
    --border-color: #ccc;
    --border-radius: 20px;
    font-size: 11px;
    transition: all 0.2s;
    --box-shadow: 0 1px 3px rgba(0,0,0,0.1);
    white-space: nowrap;
    min-width: 100px;
    margin: 0;
    height: 32px;
}

.fab-option:hover {
    --background: #f0f0f0;
    transform: scale(1.05);
}

.fab-option.active {
    --background: #007cba;
    --color: white;
    --border-color: #007cba;
}
</style>
