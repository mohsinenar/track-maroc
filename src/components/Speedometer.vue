<template>
  <div class="speedometer-container">
    <canvas ref="gaugeCanvas" width="200" height="200"></canvas>
    <span id="preview-textfield"></span>km/h
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue';
import { Gauge } from 'gaugeJS';

const props = defineProps({
  speed: { type: Number, default: 0 },
  max: { type: Number, default: 120 }
});

const gaugeCanvas = ref<HTMLCanvasElement | null>(null);
let gauge: any = null;

const opts = {
  angle: -0.36, // -36/100
  lineWidth: 0.12, // 12/100
  radiusScale: 1, // 100/100
  pointer: {
    length: 0.41, // 41/100
    strokeWidth: 0.035, // 35/1000
    color: "#FFFFFF" // Pointer color
  },
  renderTicks: {
    divisions: 5,
    divWidth: 1.1,
    divLength: 1,
    divColor: '#000000', // Tick color
    subDivisions: 3,
    subLength: 0.5,
    subWidth: 0.1,
    subColor: '#000000' // Subdivision color    
  },
  staticLabels: {
    font: "10px sans-serif",
    labels: [0, 20, 40, 60, 80, 100, 120],
    color: "#FFFFFF",
    fractionDigits: 0
  },
  fontSize: 28,
  animationSpeed: 61,
  staticZones: [
    { strokeStyle: "#30ff30", min: 0, max: 70 },   // green
    { strokeStyle: "#ffff30", min: 70, max: 100 }, // yellow
    { strokeStyle: "#ff3030", min: 100, max: 120 } // red
  ]
};

onMounted(() => {
  if (gaugeCanvas.value) {
    gauge = new Gauge(gaugeCanvas.value).setOptions(opts);
    gauge.setTextField(document.getElementById("preview-textfield"));
    gauge.maxValue = props.max;
    gauge.setMinValue(0);
    gauge.set(props.speed);
  }
});

watch(
  () => props.speed,
  (newSpeed) => {
    if (gauge) {
      gauge.set(newSpeed);
    }
  }
);

watch(
  () => props.max,
  (newMax) => {
    if (gauge) {
      gauge.maxValue = newMax;
    }
  }
);
</script>

<style scoped>
.speedometer-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
</style>
