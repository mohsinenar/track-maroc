<template>
    <ion-modal :is-open="isOpen" @didDismiss="closeModal">
        <ion-header>
            <ion-toolbar>
                <ion-title size="small">Commandes - {{ car?.name || car?.title || 'Véhicule' }}</ion-title>
                <ion-buttons slot="end">
                    <ion-button @click="closeModal">
                        <ion-icon :icon="closeOutline" slot="icon-only"></ion-icon>
                    </ion-button>
                </ion-buttons>
            </ion-toolbar>
        </ion-header>

        <ion-content>
            <div v-if="!availableCommands.length" class="no-commands">
                <ion-icon :icon="alertCircleOutline" class="no-commands-icon"></ion-icon>
                <p>Aucune commande disponible pour ce type d'appareil</p>
            </div>
            <ion-grid v-else>
                <ion-row>
                    <ion-col size="4" v-if="availableCommands.includes('start')">
                        <div class="command-card-container">
                            <ion-card button class="command-card" @click="sendCommand('start')"
                                    :style="{ backgroundImage: `url('/start.png')` }">
                                <div class="card-aspect-ratio"></div>
                            </ion-card>
                            <div class="command-card-label">Démarrer</div>
                        </div>
                    </ion-col>
                    <ion-col size="4" v-if="availableCommands.includes('stop')">
                        <div class="command-card-container">
                            <ion-card button class="command-card" @click="sendCommand('stop')"
                                    :style="{ backgroundImage: `url('/stop.png')` }">
                                <div class="card-aspect-ratio"></div>
                            </ion-card>
                            <div class="command-card-label">Arrêter</div>
                        </div>
                    </ion-col>
                    <ion-col size="4" v-if="availableCommands.includes('location')">
                        <div class="command-card-container">
                            <ion-card button class="command-card" @click="sendCommand('location')"
                                    :style="{ backgroundImage: `url('/location.png')` }">
                                <div class="card-aspect-ratio"></div>
                            </ion-card>
                            <div class="command-card-label">Position</div>
                        </div>
                    </ion-col>
                </ion-row>
            </ion-grid>
        </ion-content>
    </ion-modal>
</template>

<script setup lang="ts">
import {
    IonButton,
    IonButtons,
    IonCard,
    IonCardContent,
    IonCol,
    IonContent,
    IonGrid,
    IonHeader,
    IonIcon,
    IonLabel,
    IonModal,
    IonRow,
    IonTitle,
    IonToolbar
} from '@ionic/vue';
import { closeOutline, sendOutline, stopCircle, locationOutline, alertCircleOutline } from 'ionicons/icons';
import { computed } from 'vue';

const props = defineProps({
    isOpen: {
        type: Boolean,
        default: false
    },
    car: {
        type: Object,
        default: null
    }
});

const COMMAND_TO_TYPES = {
    "teltonika": {
        "start": "geo 123 setdigout 0",
        "stop": "geo 123 setdigout 1",
        "location": "geo 123 ggps",
    },
    "coban": {
        "start": "resume123456",
        "stop": "Stop123456",
    },
    "lk": {
        "start": "555",
        "stop": "666",
    },
};

const deviceModel = computed(() => props.car?.device_data?.device_model);
const simNumber = computed(() => props.car?.device_data?.sim_number);

const availableCommands = computed(() => {
    const commands = COMMAND_TO_TYPES[deviceModel.value];
    return commands ? Object.keys(commands) : [];
});

const sendCommand = (command: string) => {
    // open sms app with command to the device
    const commandText = COMMAND_TO_TYPES[deviceModel.value]?.[command];
    if (!commandText) {
        console.error(`Command text for ${command} not found for device model ${deviceModel.value}`);
        return;
    }
    window.open(`sms:${simNumber.value}?body=${commandText}`, '_blank');
};

const emit = defineEmits(['update:isOpen']);

const closeModal = () => {
    emit('update:isOpen', false);
};
</script>

<style scoped>
.command-card-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-bottom: 16px;
    padding: 8px;
}

.command-card {
    background-size: cover;
    background-repeat: no-repeat;
    background-position: center;
    border-radius: 12px;
    border: 1px solid #6d6d6d;
    position: relative;
    width: 100%;
    margin: 0;
}

.card-aspect-ratio {
    padding-top: 100%; /* This creates a 1:1 aspect ratio (square) */
}

.command-card:hover {
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
}

.command-card-label {
    font-size: 1.2em;
    font-weight: bold;
    text-align: center;
    margin-top: 8px;
}

.no-commands {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 40px 20px;
    text-align: center;
}

.no-commands-icon {
    font-size: 3em;
    color: #666;
    margin-bottom: 16px;
}

.no-commands p {
    color: #999;
    font-size: 1.1em;
    margin: 0;
}
</style>