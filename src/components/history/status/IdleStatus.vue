<template>
  <div>
  </div>
</template>

<script setup lang="ts">
import {defineProps} from 'vue';

const props = defineProps({
  event: {
    type: Object,
    required: true
  }
});

function getSensorValue(sensorId) {
  if (!props.event || !props.event.sensors_data || !Array.isArray(props.event.sensors_data)) {
    return null;
  }

  const sensor = props.event.sensors_data.find(s => s.id === sensorId);
  return sensor ? sensor.value : null;
}
</script>