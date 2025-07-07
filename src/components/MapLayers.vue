<template>
    <div>
        <l-control-layers position="topright">
        </l-control-layers>
        <l-tile-layer v-for="layer in mapLayers" :key="layer.key" :url="layer.url" layer-type="base" :name="layer.name"
            :ref="layer.key">
        </l-tile-layer>
    </div>
</template>

<script setup lang="ts">
import { LControlLayers, LTileLayer } from '@vue-leaflet/vue-leaflet';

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
</script>
