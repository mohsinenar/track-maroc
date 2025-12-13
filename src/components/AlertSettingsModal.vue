<template>
  <ion-modal :is-open="isOpen" @will-dismiss="$emit('close')">
    <ion-header>
          <ion-toolbar>
      <ion-buttons slot="start">
        <ion-button color="medium" @click="$emit('close')">Annuler</ion-button>
      </ion-buttons>
        <ion-title>{{ isCreateMode ? 'Créer une alerte' : 'Configuration' }}</ion-title>
      <ion-buttons slot="end">
        <ion-button @click="saveChanges" :strong="true" :disabled="loading || loadingAlertDetails || !isValid">{{ isCreateMode ? 'Créer' : 'Sauvegarder' }}</ion-button>
      </ion-buttons>
    </ion-toolbar>
    </ion-header>
    
    <ion-content v-if="alert || isCreateMode">
      <div style="padding: 8px 16px;" v-if="loadingAlertDetails">
        <ion-spinner name="crescent" />
        <ion-text color="medium">Chargement des détails de l'alerte...</ion-text>
      </div>
      <ion-segment v-model="selectedTab" @ionChange="onTabChange">
        <ion-segment-button value="general">
          <ion-label>Général</ion-label>
        </ion-segment-button>
        <ion-segment-button value="alert-type">
          <ion-label>Type d'alerte</ion-label>
        </ion-segment-button>
        <ion-segment-button value="notifications">
          <ion-label>Notifications</ion-label>
        </ion-segment-button>
      </ion-segment>

      <!-- Tab 1: General Information -->
      <div v-show="selectedTab === 'general'">

            <ion-item lines="full">
              <ion-icon :icon="textOutline" slot="start" color="medium"></ion-icon>
              <IonInput 
                v-model="editableAlert.name"
                placeholder="Nom de l'alerte"
                :maxlength="100"
              />
            </ion-item>
            
            <ion-item lines="full">
              <ion-icon :icon="Number(editableAlert.active) === 1 ? checkmarkCircleOutline : pauseCircleOutline" 
                       slot="start" 
                       :color="Number(editableAlert.active) === 1 ? 'success' : 'medium'"></ion-icon>
              <ion-toggle 
                v-model="toggleActive"
              >
                <ion-label>Alerte {{ Number(editableAlert.active) === 1 ? 'active' : 'inactive' }}</ion-label>
              </ion-toggle>
            </ion-item>
                <ion-item-divider v-if="editableAlert.devices && editableAlert.devices.length > 0">
                    <ion-label> {{ editableAlert.devices.length }} véhicule(s) configuré(s)</ion-label>
                </ion-item-divider>

            <ion-item lines="full">
              <ion-icon :icon="carOutline" slot="start" color="primary"></ion-icon>
              <ion-select
                v-model="editableAlert.devices"
                multiple
                label="Véhicules"
                label-placement="stacked"
                placeholder="Sélectionnez un ou plusieurs véhicules"
                interface="popover"
              >
                <ion-select-option v-for="car in flattenedCars" :key="car.id" :value="car.id">
                  {{ car.name }} - {{ car.plate_number || '' }}
                </ion-select-option>
              </ion-select>
            </ion-item>
            <div style="padding: 8px 16px;">
              <ion-text color="medium" v-if="carStore.loading">Chargement des véhicules...</ion-text>
              <ion-text color="warning" v-else-if="carStoreLoaded && flattenedCars.length === 0">Aucun véhicule trouvé dans le compte.</ion-text>
            </div>

            <ion-item lines="full" v-for="device in mappedDevices" :key="device.id">
              <ion-icon :icon="carOutline" slot="start" color="primary"></ion-icon>
              <ion-label>
                <h3>{{ device.label }}</h3>
              </ion-label>
            </ion-item>

            <ion-item lines="none" v-if="!editableAlert.devices || editableAlert.devices.length === 0">
              <ion-icon :icon="alertCircleOutline" slot="start" color="warning"></ion-icon>
              <ion-label>
                <h3>Aucun véhicule associé</h3>
                <p>Cette alerte n'est associée à aucun véhicule</p>
              </ion-label>
            </ion-item>
            <ion-item lines="none" v-if="missingDeviceIds && missingDeviceIds.length > 0">
              <ion-icon :icon="warningOutline" slot="start" color="warning"></ion-icon>
              <ion-label>
                <h3>Véhicules non trouvés</h3>
                <p>IDs non trouvés: {{ missingDeviceIds.join(', ') }}</p>
              </ion-label>
            </ion-item>
        <ion-card v-if="editableAlert.geofences && editableAlert.geofences.length > 0">
            <ion-item lines="none">
              <ion-icon :icon="checkmarkCircleOutline" slot="start" color="success"></ion-icon>
              <ion-label>
                <h3>{{ editableAlert.geofences.length }} zone(s) configurée(s)</h3>
                <p>Cette alerte s'applique à {{ editableAlert.geofences.length }} géofence{{ editableAlert.geofences.length > 1 ? 's' : '' }}</p>
              </ion-label>
            </ion-item>
        </ion-card>
      </div>

      <!-- Tab 2: Alert Type Configuration -->
      <div v-show="selectedTab === 'alert-type'">

            <!-- Quick buttons removed per UX request; dropdown will restrict to the three allowed types -->

            <template v-if="isCreateMode">
              <ion-item lines="full">
                <ion-icon :icon="notificationsOutline" slot="start" color="primary"></ion-icon>
                <ion-select
                  v-model="editableAlert.type"
                  label="Type d'alerte"
                  label-placement="stacked"
                  placeholder="Sélectionnez un type"
                  interface="popover"
                >
                  <ion-select-option value="overspeed">Excès de vitesse</ion-select-option>
                  <ion-select-option value="stop_duration">Arrêt prolongé</ion-select-option>
                  <ion-select-option value="ignition_on">Démarrage véhicule</ion-select-option>
                </ion-select>
              </ion-item>
            </template>
            <template v-else>
              <ion-item lines="full">
                <ion-icon :icon="notificationsOutline" slot="start" color="primary"></ion-icon>
                <ion-label>
                  <h3>{{ getAlertTypeLabel(editableAlert.type || 'custom') }}</h3>
                  <ion-text color="medium"><small>Le type d'alerte ne peut pas être modifié après création.</small></ion-text>
                </ion-label>
              </ion-item>
            </template>

            <!-- Overspeed specific settings -->
            <div v-if="editableAlert.type === 'overspeed'">
              <ion-item lines="full">
                <ion-icon :icon="speedometerOutline" slot="start" color="warning"></ion-icon>
                <ion-input
                  v-model="editableAlert.overspeed_speed"
                  type="number"
                  label="Limite de vitesse (km/h)"
                  label-placement="stacked"
                  placeholder="80"
                  min="1"
                  max="300"
                ></ion-input>
              </ion-item>
              
              <ion-item lines="full">
                <ion-icon :icon="navigateOutline" slot="start" color="medium"></ion-icon>
                <ion-input
                  v-model="editableAlert.overspeed_distance"
                  type="number"
                  label="Distance de dépassement (km)"
                  label-placement="stacked"
                  placeholder="1"
                  min="0.1"
                  step="0.1"
                ></ion-input>
              </ion-item>
            </div>

            <!-- Duration-based alerts -->
            <div v-if="editableAlert.type === 'stop_duration'">
              <ion-item lines="full">
                <ion-icon :icon="timeOutline" slot="start" color="medium"></ion-icon>
                <ion-input
                  v-model="editableAlert.stop_duration"
                  type="number"
                  label="Durée d'arrêt (minutes)"
                  label-placement="stacked"
                  placeholder="15"
                  min="1"
                ></ion-input>
              </ion-item>
            </div>

            <div v-if="editableAlert.type === 'idle_duration'">
              <ion-item lines="full">
                <ion-icon :icon="pauseCircleOutline" slot="start" color="medium"></ion-icon>
                <ion-input
                  v-model="editableAlert.idle_duration"
                  type="number"
                  label="Durée de ralenti (minutes)"
                  label-placement="stacked"
                  placeholder="10"
                  min="1"
                ></ion-input>
              </ion-item>
            </div>

            <div v-if="editableAlert.type === 'move_duration'">
              <ion-item lines="full">
                <ion-icon :icon="playCircleOutline" slot="start" color="medium"></ion-icon>
                <ion-input
                  v-model="editableAlert.move_duration"
                  type="number"
                  label="Durée de mouvement (minutes)"
                  label-placement="stacked"
                  placeholder="60"
                  min="1"
                ></ion-input>
              </ion-item>
            </div>

            <div v-if="editableAlert.type === 'offline'">
              <ion-item lines="full">
                <ion-icon :icon="cloudOfflineOutline" slot="start" color="medium"></ion-icon>
                <ion-input
                  v-model="editableAlert.offline_duration"
                  type="number"
                  label="Durée hors ligne (minutes)"
                  label-placement="stacked"
                  placeholder="30"
                  min="1"
                ></ion-input>
              </ion-item>
            </div>
      </div>

      <!-- Tab 3: Notifications Configuration -->
      <div v-show="selectedTab === 'notifications'">
            <ion-item lines="full">
              <ion-icon :icon="mailOutline" slot="start" color="primary"></ion-icon>
              <ion-input
                v-model="editableAlert.email"
                type="email"
                label="Email de notification"
                label-placement="stacked"
                placeholder="votre@email.com"
                :clear-input="true"
              ></ion-input>
            </ion-item>
            
            <ion-item lines="full">
              <ion-icon :icon="chatbubbleOutline" slot="start" color="secondary"></ion-icon>
              <ion-input
                v-model="editableAlert.mobile_phone"
                type="tel"
                label="Numéro de téléphone SMS"
                label-placement="stacked"
                placeholder="+212 6XX XXX XXX"
                :clear-input="true"
              ></ion-input>
            </ion-item>
      </div>
    </ion-content>
  </ion-modal>
</template>

<script setup lang="ts">
import { ref, watch, computed, onMounted, reactive } from 'vue';
import { useCarStore } from '@/stores/carStore';
import {
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonItemDivider,
  IonLabel,
  IonModal,
  IonSegment,
  IonSegmentButton,
  IonSelect,
  IonSelectOption,
  IonText,
  IonTitle,
  IonToggle,
  IonToolbar
} from '@ionic/vue';
import { 
  alertCircleOutline,
  bulbOutline,
  calendarOutline,
  carOutline,
  chatbubbleOutline, 
  checkmarkCircleOutline,
  checkmarkOutline,
  closeOutline, 
  cloudOfflineOutline,
  helpCircleOutline,
  informationCircleOutline,
  locationOutline,
  mailOutline, 
  navigateOutline,
  notificationsOffOutline,
  notificationsOutline,
  pauseCircleOutline,
  playCircleOutline,
  speedometerOutline,
  textOutline,
  timeOutline,
  warningOutline
} from 'ionicons/icons';
import type { Alert } from '@/stores/alertStore';
import { apiClient } from '@/services/apiClient';
import { authService } from '@/services/authService';

const props = defineProps<{
  isOpen: boolean;
  alert: Alert | null;
}>();

const emit = defineEmits<{
  close: [];
}>();

// Tab management
const selectedTab = ref('general');
const loading = ref(false);

// Editable alert data (reactive to avoid ref unwrapping issues)
const editableAlert = reactive<Partial<Alert>>({} as Partial<Alert>);

// Car store + flattened devices list
const carStore = useCarStore();
onMounted(() => {
  if (!carStore.groups || carStore.groups.length === 0) {
    carStore.fetchCars();
  }
});

const flattenedCars = computed(() => {
  const groups: any[] = (carStore.groups as any) || [];
  return groups.flatMap((g: any) => (g.items || [])).map((c: any) => ({ ...c, id: Number(c.id) }));
});

// Map editable devices IDs to actual car objects and display-friendly labels
const selectedDeviceIds = computed(() => ((editableAlert.devices || []) as any).map((d: any) => {
  // devices may be numbers, strings, or objects; try various fields
  if (typeof d === 'number') return Number(d);
  if (typeof d === 'string') return Number(d);
  if (d && typeof d === 'object') {
    if (d.id !== undefined) return Number(d.id);
    if (d.device_id !== undefined) return Number(d.device_id);
    if (d.pivot && d.pivot.device_id !== undefined) return Number(d.pivot.device_id);
  }
  return Number(d);
}));

const mappedDevices = computed(() => {
  const ids = selectedDeviceIds.value as number[];
  return ids.map(id => {
    const found = flattenedCars.value.find((c: any) => c.id === id);
    return found
      ? { id: found.id, label: (found.name || found.plate_number || `Vehicle ${found.id}`) }
      : { id, label: `Véhicule inconnu (ID: ${id})` };
  });
});

// compute missing device ids that do not exist in carStore (only checked when cars are loaded)
const missingDeviceIds = computed(() => {
  const ids = selectedDeviceIds.value as number[];
  return ids.filter(id => !flattenedCars.value.find((c: any) => c.id === id));
});

// Alert data loading state
const loadingAlertDetails = ref(false);
const availableTypes = ref<any[]>([]);

// Load data from API for edit/create
const loadAlertData = async (alertId?: number | null) => {
  loadingAlertDetails.value = true;
  try {
    const token = await authService.getToken();
    if (!token) throw new Error('Authentification requise');

    if (alertId) {
      const response: any = await apiClient.get('/edit_alert_data', { params: { user_api_hash: token, alert_id: alertId } });
      if (response && response.item) {
        const item = response.item;
        // Map fields similar to earlier mapping
        const overspeedVal = (item as any).overspeed ?? item.overspeed_speed;
        const overspeedDistanceVal = (item as any).overspeed_distance ?? (item as any).distance;
        Object.assign(editableAlert, {
          ...item,
          devices: (item.devices || []).map((d: any) => {
            if (typeof d === 'number') return Number(d);
            if (typeof d === 'string') return Number(d);
            if (d && typeof d === 'object') {
              if (d.id !== undefined) return Number(d.id);
              if (d.device_id !== undefined) return Number(d.device_id);
              if (d.pivot && d.pivot.device_id !== undefined) return Number(d.pivot.device_id);
            }
            return Number(d);
          }),
          active: Number(item.active || 0),
          name: item.name || '',
          type: item.type || 'overspeed',
          email: item.email || '',
          mobile_phone: item.mobile_phone || '',
          overspeed_speed: overspeedVal !== undefined ? String(overspeedVal) : undefined,
          overspeed_distance: overspeedDistanceVal !== undefined ? String(overspeedDistanceVal) : undefined,
          stop_duration: item.stop_duration ? Number(item.stop_duration) : undefined,
          idle_duration: item.idle_duration ? Number(item.idle_duration) : undefined,
          move_duration: item.move_duration ? Number(item.move_duration) : undefined,
          offline_duration: item.offline_duration ? Number(item.offline_duration) : undefined,
          ignition_duration: item.ignition_duration ? Number(item.ignition_duration) : undefined,
        } as Partial<Alert>);

        // Map available types
        if (response.types && Array.isArray(response.types)) {
          availableTypes.value = response.types;
          // apply default attributes to editableAlert if not present in item
          response.types.forEach((typeDef: any) => {
            if (!typeDef.attributes || !Array.isArray(typeDef.attributes)) return;
            typeDef.attributes.forEach((attr: any) => {
              const name = attr.name;
              const defValue = attr.default;
              if (name === 'overspeed') {
                // map to overspeed_speed field in UI
                if (editableAlert.overspeed_speed === undefined || editableAlert.overspeed_speed === null) {
                  editableAlert.overspeed_speed = defValue !== undefined ? String(defValue) : undefined;
                }
              } else if (name === 'distance' || name === 'overspeed_distance') {
                if (editableAlert.overspeed_distance === undefined || editableAlert.overspeed_distance === null) {
                  editableAlert.overspeed_distance = defValue !== undefined ? String(defValue) : undefined;
                }
              } else {
                // bind defaults directly
                if ((editableAlert as any)[name] === undefined || (editableAlert as any)[name] === null) {
                  (editableAlert as any)[name] = defValue;
                }
              }
            });
          });
        }
      }
    } else {
      // Create mode: fetch add_alert_data
      const response: any = await apiClient.get('/add_alert_data', { params: { user_api_hash: token } });
      if (response) {
        if (response.types && Array.isArray(response.types)) {
          availableTypes.value = response.types;
          // apply default attributes for create mode
          response.types.forEach((typeDef: any) => {
            if (!typeDef.attributes || !Array.isArray(typeDef.attributes)) return;
            typeDef.attributes.forEach((attr: any) => {
              const name = attr.name;
              const defValue = attr.default;
              if (name === 'overspeed') {
                if (!editableAlert.overspeed_speed) editableAlert.overspeed_speed = defValue !== undefined ? String(defValue) : undefined;
              } else if (name === 'distance' || name === 'overspeed_distance') {
                if (!editableAlert.overspeed_distance) editableAlert.overspeed_distance = defValue !== undefined ? String(defValue) : undefined;
              } else if ((editableAlert as any)[name] === undefined || (editableAlert as any)[name] === null) {
                (editableAlert as any)[name] = defValue;
              }
            });
          });
        }
        // Nothing else to prefill except defaults if provided
      }
    }
  } catch (error: any) {
    console.error('Échec du chargement des détails de l\'alerte :', error);
  } finally {
    loadingAlertDetails.value = false;
  }
};

// whether carStore has finished loading and we have a list of cars
const carStoreLoaded = computed(() => !!(carStore.fetched));

const onTabChange = (event: any) => {
  selectedTab.value = event.detail.value;
};

const onActiveToggle = (event: any) => {
  editableAlert.active = event.detail.checked ? 1 : 0;
};

// Use a v-model compatible computed for the toggle to guarantee reactivity
const toggleActive = computed({
  get: () => Number(editableAlert.active) === 1,
  set: (val: boolean) => { editableAlert.active = val ? 1 : 0; }
});

const isCreateMode = computed(() => !props.alert);

// Simple validation rules
const isValid = computed(() => {
  // devices required
  const devices = editableAlert.devices || [];
  if (!devices || (Array.isArray(devices) && devices.length === 0)) return false;
  const type = editableAlert.type;
  if (type === 'overspeed' && !((editableAlert as any).overspeed || editableAlert.overspeed_speed)) return false;
  if (type === 'stop_duration' && !editableAlert.stop_duration) return false;
  // If cars are loaded, do not allow missing device IDs. If cars are still loading, allow save
  if (carStoreLoaded.value && missingDeviceIds.value && missingDeviceIds.value.length > 0) return false;
  // Do not allow save while the alert details are still loading
  if (loadingAlertDetails.value) return false;
  return true;
});

// Watch for alert changes to update editable data
watch(
  () => props.alert,
  (newAlert) => {
    if (newAlert) {
      const overspeedVal = (newAlert as any).overspeed ?? newAlert.overspeed_speed;
      const overspeedDistanceVal = (newAlert as any).overspeed_distance ?? (newAlert as any).distance;
      Object.assign(editableAlert, {
        ...newAlert,
        devices: (newAlert.devices || []).map((d: any) => Number(d)),
        active: Number(newAlert.active || 0),
        name: newAlert.name || '',
        type: newAlert.type || 'overspeed',
        email: newAlert.email || '',
        mobile_phone: newAlert.mobile_phone || '',
        overspeed_speed: overspeedVal !== undefined ? String(overspeedVal) : undefined,
        overspeed_distance: overspeedDistanceVal !== undefined ? String(overspeedDistanceVal) : undefined,
        stop_duration: newAlert.stop_duration ? Number(newAlert.stop_duration) : undefined,
        idle_duration: newAlert.idle_duration ? Number(newAlert.idle_duration) : undefined,
        move_duration: newAlert.move_duration ? Number(newAlert.move_duration) : undefined,
        offline_duration: newAlert.offline_duration ? Number(newAlert.offline_duration) : undefined,
        ignition_duration: newAlert.ignition_duration ? Number(newAlert.ignition_duration) : undefined,
      } as Partial<Alert>);
      // fetch full alert data for editing to get all attributes
      loadAlertData(newAlert.id);
    } else {
      // create mode: set sensible defaults
      Object.assign(editableAlert, { active: 1, name: '', type: 'overspeed', devices: [] } as Partial<Alert>);
      // fetch add_alert_data as fallback for create
      loadAlertData(null);
    }
  },
  { immediate: true }
);

// Ensure that when the modal opens we populate the form from props.alert (useful if props change while modal is opened)
watch(
  () => props.isOpen,
  (isOpen) => {
    if (isOpen) {
      const newAlert = props.alert;
      if (newAlert) {
        const overspeedVal = (newAlert as any).overspeed ?? newAlert.overspeed_speed;
        const overspeedDistanceVal = (newAlert as any).overspeed_distance ?? (newAlert as any).distance;
        Object.assign(editableAlert, {
          ...newAlert,
          devices: (newAlert.devices || []).map((d: any) => {
            if (typeof d === 'number') return Number(d);
            if (typeof d === 'string') return Number(d);
            if (d && typeof d === 'object') {
              if (d.id !== undefined) return Number(d.id);
              if (d.device_id !== undefined) return Number(d.device_id);
              if (d.pivot && d.pivot.device_id !== undefined) return Number(d.pivot.device_id);
            }
            return Number(d);
          }),
          active: Number(newAlert.active || 0),
          name: newAlert.name || '',
          type: newAlert.type || 'overspeed',
          email: newAlert.email || '',
          mobile_phone: newAlert.mobile_phone || '',
          overspeed_speed: overspeedVal !== undefined ? String(overspeedVal) : undefined,
          overspeed_distance: overspeedDistanceVal !== undefined ? String(overspeedDistanceVal) : undefined,
          stop_duration: newAlert.stop_duration ? Number(newAlert.stop_duration) : undefined,
          idle_duration: newAlert.idle_duration ? Number(newAlert.idle_duration) : undefined,
          move_duration: newAlert.move_duration ? Number(newAlert.move_duration) : undefined,
          offline_duration: newAlert.offline_duration ? Number(newAlert.offline_duration) : undefined,
          ignition_duration: newAlert.ignition_duration ? Number(newAlert.ignition_duration) : undefined,
        } as Partial<Alert>);
        // ensure we have full alert details when opening modal
        loadAlertData(newAlert.id);
      } else {
        Object.assign(editableAlert, { active: 1, name: '', type: 'overspeed', devices: [] } as Partial<Alert>);
        // fetch add data for create mode
        loadAlertData(null);
      }
    }
  },
  { immediate: false }
);

// When cars are fetched and we have an alert, make sure devices list is coerced to numbers so IonSelect can bind selected options correctly
watch(
  () => carStore.fetched,
  (fetched) => {
    if (fetched && props.alert && props.alert.devices) {
      // Only apply device IDs from props if editableAlert doesn't already contain devices (to avoid overriding api fetched attributes)
      if (!editableAlert.devices || editableAlert.devices.length === 0) {
        Object.assign(editableAlert, { ...editableAlert, devices: (props.alert.devices || []).map((d: any) => {
          if (typeof d === 'number') return Number(d);
          if (typeof d === 'string') return Number(d);
          if (d && typeof d === 'object') {
            if (d.id !== undefined) return Number(d.id);
            if (d.device_id !== undefined) return Number(d.device_id);
            if (d.pivot && d.pivot.device_id !== undefined) return Number(d.pivot.device_id);
          }
          return Number(d);
        }) } as Partial<Alert>);
      }
    }
  }
);

// Helper function to decode HTML entities and extract error message
const getErrorMessage = (error: any, defaultMessage: string): string => {
  let errorMessage = defaultMessage;
  
  if (error?.message) {
    errorMessage = error.message;
  } else if (error?.data?.message) {
    errorMessage = error.data.message;
  } else if (error?.response?.data?.message) {
    errorMessage = error.response.data.message;
  }
  
  // Decode HTML entities
  return errorMessage
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
};

// Save changes function
const saveChanges = async () => {
  if (!editableAlert) return;
  
  loading.value = true;
  try {
    const token = await authService.getToken();
    if (!token) {
      throw new Error('Authentification requise');
    }

    // Prepare sanitized data for API call
    const payload: any = { user_api_hash: token };

    // Whitelisted fields accepted by API (per /edit_alert and /add_alert)
    let allowedFields = [
      'id', 'active', 'type', 'name', 'schedules', 'notifications', 'command',
      'zone', 'zones', 'devices', 'drivers', 'geofences', 'events_custom',
      'overspeed', 'overspeed_speed', 'overspeed_distance', 'stop_duration', 'idle_duration', 'move_duration', 'offline_duration', 'ignition_duration', 'min_parking_duration', 'distance', 'distance_tolerance',
      'email', 'mobile_phone'
    ];

    // If editing existing alert, do not allow changing the 'type'
    if (props.alert && props.alert.id) {
      allowedFields = allowedFields.filter((f) => f !== 'type');
    }

    // Copy allowed fields only
    allowedFields.forEach((field) => {
      const val = (editableAlert as any)[field];
      if (val !== undefined && val !== null) {
        payload[field] = val;
      }
    });

    // Helper to normalize various id array shapes to numeric array
    const normalizeArrayIds = (arr: any) => {
      if (!Array.isArray(arr)) return [];
      return arr.map((d: any) => {
        if (typeof d === 'number') return Number(d);
        if (typeof d === 'string') return Number(d);
        if (d && typeof d === 'object') {
          if (d.id !== undefined) return Number(d.id);
          if (d.device_id !== undefined) return Number(d.device_id);
          if (d.pivot && d.pivot.device_id !== undefined) return Number(d.pivot.device_id);
          if (d.value !== undefined) return Number(d.value);
        }
        return Number(d);
      }).filter((x: any) => !Number.isNaN(x));
    };

    // Ensure devices are numbers
    if (payload.devices && Array.isArray(payload.devices)) {
      payload.devices = payload.devices.map((d: any) => {
        if (typeof d === 'number') return d;
        if (typeof d === 'string') return Number(d);
        if (d && typeof d === 'object') {
          if (d.id !== undefined) return Number(d.id);
          if (d.device_id !== undefined) return Number(d.device_id);
          if (d.pivot && d.pivot.device_id !== undefined) return Number(d.pivot.device_id);
        }
        return Number(d);
      }).filter((x: any) => !Number.isNaN(x));
    }

    // Normalize other array fields to numeric ids
    if (payload.drivers && Array.isArray(payload.drivers)) payload.drivers = normalizeArrayIds(payload.drivers);
    if (payload.geofences && Array.isArray(payload.geofences)) payload.geofences = normalizeArrayIds(payload.geofences);
    if (payload.events_custom && Array.isArray(payload.events_custom)) payload.events_custom = normalizeArrayIds(payload.events_custom);
    if (payload.zones && Array.isArray(payload.zones)) payload.zones = normalizeArrayIds(payload.zones);

    // Normalize fields for API: support both overspeed_speed and overspeed
    if ((editableAlert as any).overspeed !== undefined || editableAlert.overspeed_speed !== undefined) {
      const speed = Number((editableAlert as any).overspeed ?? editableAlert.overspeed_speed);
      if (!Number.isNaN(speed)) {
        payload.overspeed = speed;
        payload.overspeed_speed = String(speed);
      }
    }
    if (editableAlert.overspeed_distance) {
      const dist = Number(editableAlert.overspeed_distance);
      payload.overspeed_distance = String(dist);
      payload.distance = dist;
    }
    // Normalize numeric fields for durations
    if (editableAlert.stop_duration !== undefined) payload.stop_duration = Number(editableAlert.stop_duration);
    if (editableAlert.idle_duration !== undefined) payload.idle_duration = Number(editableAlert.idle_duration);
    if (editableAlert.move_duration !== undefined) payload.move_duration = Number(editableAlert.move_duration);
    if (editableAlert.offline_duration !== undefined) payload.offline_duration = Number(editableAlert.offline_duration);
    if (editableAlert.ignition_duration !== undefined) payload.ignition_duration = Number(editableAlert.ignition_duration);

    // Determine if we're creating or editing
    let response: any = null;
    // Make sure we send id only when editing
    if (props.alert && props.alert.id) {
      payload.id = props.alert.id;
      // The server requires the 'type' field on edit; include it using the original value
      payload.type = props.alert.type ?? (editableAlert as any).type;
      // Edit
      console.debug('Sending edit_alert payload:', payload);
      response = await apiClient.post('/edit_alert', payload);
    } else {
      // Create
      console.debug('Sending add_alert payload:', payload);
      response = await apiClient.post('/add_alert', payload);
    }
    
    // Check if the API response indicates success
    if (response && response.status === 0) {
      // API returned an error status
      const errorMessage = getErrorMessage(response, 'Échec de la sauvegarde de l\'alerte. Veuillez réessayer.');
      alert(errorMessage);
      return;
    }
    
    // Close modal and refresh data in parent
    emit('close');
    
  } catch (error: any) {
    console.error('Échec de la sauvegarde de l\'alerte :', error);
    const errorMessage = getErrorMessage(error, 'Échec de la sauvegarde de l\'alerte. Veuillez réessayer.');
    alert(errorMessage);
  } finally {
    loading.value = false;
  }
};

// Alert type labels mapping
const alertTypeLabels: { [key: string]: string } = {
  'overspeed': 'Excès de vitesse',
  'geofence_enter': 'Entrée géofence',
  'geofence_exit': 'Sortie géofence',
  'offline': 'Hors ligne',
  'online': 'En ligne',
  'stop_duration': 'Arrêt prolongé',
  'move_duration': 'Mouvement prolongé',
  'idle_duration': 'Ralenti prolongé',
  'ignition_on': 'Démarrage véhicule',
  'ignition_off': 'Contact coupé',
  'fuel_drop': 'Chute de carburant',
  'maintenance': 'Maintenance',
  'custom': 'Personnalisée'
};

const getAlertTypeLabel = (type: string): string => {
  return alertTypeLabels[type] || type;
};

const formatDate = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return dateString;
  }
};
</script>

<style scoped>
ion-segment {
  margin: 8px 16px;
}

ion-card-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

ion-item ion-icon[slot="start"] {
  margin-right: 8px;
}

ion-badge {
  font-size: 0.7em;
}
</style>