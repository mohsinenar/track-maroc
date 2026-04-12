---
description: "Use when editing Leaflet map views/components, marker movement, map layers, polylines, and coordinate parsing for TrackMaroc."
name: "Map And Leaflet Guidelines"
applyTo:
  - "src/views/Map.vue"
  - "src/views/CarMap.vue"
  - "src/components/Map*.vue"
  - "src/components/FullHistoryMap.vue"
---

# Map And Leaflet Guidelines

## Scope
- Applies to map-focused work in Leaflet/Vue components only.
- For general app conventions, follow `.github/copilot-instructions.md`.

## Component Pattern
- Use Vue 3 `script setup lang=\"ts\"` and import Ionic components per file.
- Use Leaflet components from `@vue-leaflet/vue-leaflet` (`LMap`, `LMarker`, `LPolyline`, `LTileLayer`, `LPopup`, `LIcon`).
- Keep `:use-global-leaflet=\"false\"` on `LMap` and import `leaflet/dist/leaflet.css` in map views.
- Reuse `MapLayers` for base-layer switching instead of duplicating tile layer menus.

## Coordinates And Data Safety
- Treat lat/lng from API as mixed string/number values; normalize with `parseFloat` when needed.
- Guard all coordinate usage with null/NaN checks before rendering markers/polylines.
- When building trails, skip invalid points and only append current position if valid.
- Keep fallback center from `src/config/mapConfig.ts` when entity position is missing.

## Marker Movement And Animation
- Use `src/views/CarMap.vue` as the reference for smooth marker movement.
- Prefer `requestAnimationFrame` interpolation over timer jumps for live position updates.
- Stop/cancel running animations before starting a new one to avoid overlap.
- Clean up animation frames in `onUnmounted`.

## Map View Behavior
- Fit bounds once on map-ready or explicit data-refresh events, not on every reactive change.
- Avoid automatic recenter/zoom changes during user pan unless the feature explicitly requires follow mode.
- Keep polyline weight/opacity consistent with existing map views unless product requirements change.

## Performance Rules
- Do not add extra high-frequency polling from map components; `App.vue` already polls cars every 5 seconds.
- Use computed values for derived marker/trail data to minimize repeated parsing work.
- Prefer incremental updates to existing map state rather than remounting entire map trees.

## UX And Interaction
- Keep marker popups concise (name/time/status), with heavy details in modals.
- Use existing modal patterns (`CarModal`, history modals) for detailed drill-down.
- Preserve current map layer controls and floating actions unless requested otherwise.

## Validation Checklist
- Marker/trail rendering works with string and number coordinates.
- No console errors when map data is partially missing.
- Animations stop cleanly on route/component change.
- Tile-layer switcher still works and active layer updates correctly.
