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
                    <ion-col size="6" v-if="availableCommands.includes('start')">
                        <ion-card button class="command-card start" @click="sendCommand('start')">
                            <ion-card-content class="command-card-content">
                                <ion-icon :icon="sendOutline" class="command-card-icon" />
                                <ion-label class="command-card-label">Démarrer</ion-label>
                            </ion-card-content>
                        </ion-card>
                    </ion-col>
                    <ion-col size="6" v-if="availableCommands.includes('stop')">
                        <ion-card button class="command-card stop" @click="sendCommand('stop')">
                            <ion-card-content class="command-card-content">
                                <ion-icon :icon="stopCircle" class="command-card-icon" />
                                <ion-label class="command-card-label">Arrêter</ion-label>
                            </ion-card-content>
                        </ion-card>
                    </ion-col>
                    <ion-col size="6" v-if="availableCommands.includes('location')">
                        <ion-card button class="command-card location" @click="sendCommand('location')">
                            <ion-card-content class="command-card-content">
                                <ion-icon :icon="locationOutline" class="command-card-icon" />
                                <ion-label class="command-card-label">Position</ion-label>
                            </ion-card-content>
                        </ion-card>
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
.command-card {
    background: #1e1e1e;
    border-radius: 12px;
    color: #fff;
    text-align: center;
    margin-bottom: 12px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
    transition: box-shadow 0.2s;
}

.command-card:hover {
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
}

.command-card.start {
    background: linear-gradient(135deg, rgba(45, 211, 111, 0.2), rgba(45, 211, 111, 0.1));
    border: 1px solid rgba(45, 211, 111, 0.3);
}

.command-card.stop {
    background: linear-gradient(135deg, rgba(235, 68, 90, 0.2), rgba(235, 68, 90, 0.1));
    border: 1px solid rgba(235, 68, 90, 0.3);
}

.command-card.location {
    background: linear-gradient(135deg, rgba(56, 128, 255, 0.2), rgba(56, 128, 255, 0.1));
    border: 1px solid rgba(56, 128, 255, 0.3);
}

.command-card-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 20px 0;
}

.command-card-icon {
    font-size: 2.5em;
    margin-bottom: 10px;
}

.command-card.start .command-card-icon {
    color: #2dd36f;
}

.command-card.stop .command-card-icon {
    color: #eb445a;
}

.command-card.location .command-card-icon {
    color: #3880ff;
}

.command-card-label {
    font-size: 1.3em;
    font-weight: bold;
    color: #fff;
    text-align: center;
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
