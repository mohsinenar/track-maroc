<template>
  <ion-app>
    <side-menu v-if="showMenu"></side-menu>
    <ion-router-outlet id="main-content"></ion-router-outlet>
  </ion-app>
</template>

<script setup lang="ts">
import { IonApp, IonRouterOutlet } from '@ionic/vue';
import SideMenu from '@/components/SideMenu.vue';
import { computed } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();
// Show menu only when not on login page
const showMenu = computed(() => route.path !== '/login');
</script>
