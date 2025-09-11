<template>
  <div class="speedometer-container">
    <canvas ref="gaugeCanvas" width="140" height="140"></canvas>
    <span id="speed">
      <span id="preview-textfield"></span><br>
      <span id="kph">Kph</span>
    </span>

    <span id="total">
      {{ odometer }}
    </span> 
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue';
import { Gauge } from 'gaugeJS';

const props = defineProps({
  speed: { type: Number, default: 0 },
  max: { type: Number, default: 220 },
  odometer: { type: String, default: '0' }
});

const gaugeCanvas = ref<HTMLCanvasElement | null>(null);
let gauge: any = null;

const opts = {
  angle: -0.30, // -36/100
  lineWidth: 0.12, // 12/100
  radiusScale: 1, // 100/100
  pointer: {
    length: 0.41, // 41/100
    strokeWidth: 0.035, // 35/1000
    color: "#00000000" // Pointer color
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
    labels: [0, 20,  60, 80, 100, 120, 140, 160,  200, 220],
    color: "#000",
    fractionDigits: 0
  },
  fontSize: 28,
  animationSpeed: 61,
  staticZones: [
    { strokeStyle: "#FEE6B8", min: 0, max: 220 },   // green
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
  font-family: 'Orbitron', 'Courier New', Courier, monospace;
  display: flex;
  background-color: rgb(255, 255, 255);
  /* red box shadow */
  box-shadow: 0 0 10px 5px rgba(255, 0, 0, 0.5);
  border-radius: 50%;
  padding: 10px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
#speed { 
    position: absolute;
    top: 40px;
    left: 50%;
    transform: translateX(-50%);
    font-family: 'Orbitron', 'Courier New', Courier, monospace;
    font-size: 18px; 
    font-weight: 900;
    color: rgb(250, 4, 4);
    text-align: center;
}

#total {
    position: absolute;
    bottom: 45px;
    left: 50%;
    transform: translateX(-50%);
    font-family: 'Orbitron', 'Courier New', Courier, monospace;
    font-size: 12px; 
    font-weight: 900;
    color: rgb(0, 0, 0);
}
#kph {
    content: 'kph';
    font-size: 15px;
    font-weight: bold;
    color: rgb(250, 4, 4);
}
</style>
