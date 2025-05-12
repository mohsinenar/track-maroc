<template>
  <div class="marker-status offline">
    <ion-icon :icon="cloudOfflineOutline" color="medium" class="marker-icon"></ion-icon>
  </div>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue';
import { cloudOfflineOutline } from 'ionicons/icons';
const props = defineProps({
  event: { type: Object, required: true }
});
</script>

<style scoped>
.marker-status.offline {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  border: 2px solid #92949c;
  border-radius: 50%;
  width: 32px;
  height: 32px;
  box-shadow: 0 2px 6px rgba(0,0,0,0.15);
}
.marker-icon {
  font-size: 20px;
}
</style>
