
<!-- src/tabs/Tb10.vue -->

<script setup>
import { computed,watch,ref } from 'vue'

import { useAppStore } from '../stores/appStore'

import MatrixFormContainer from '../components/form/MatrixFormContainer.vue'

import FormContainer from '../components/form/FormContainer.vue'

import {
    shipments_scheme
} from '../dataSource/data_shipment.js' 


// =====================================================
// STORE
// =====================================================

const store = useAppStore()
const formData = ref({})

watch(
  () => store.selectedShipment,
  (row) => {
    formData.value = row ? { ...row } : {}
  },
  { immediate: true }
)

const formFields = [
  { key: 'id', label: 'Shipment ID', type: 'text', readonly: true, minWidth: '130px', maxWidth: '150px' },
  { key: 'ShipmentNo', label: 'Shipment No', type: 'text', minWidth: '180px' },
  {
    key: 'project',
    label: 'Project Name',
    type: 'autocomplete',
    items: ['Lombok CFSPP FTP-2', 'PKT Soda Ash Pkg B', 'NPK PKC Cikampek','ii'],
    minWidth: '200px'
  },
  {
    key: 'incoterm',
    label: 'Incoterm',
    type: 'select',
    items: ['EXW', 'FCA', 'FOB', 'CFR', 'CIF', 'DDP'],
    minWidth: '120px',
    maxWidth: '140px'
  },
  { key: 'eta', label: 'Estimated Arrival (ETA)', type: 'date', minWidth: '160px' },
  {
    key: 'status',
    label: 'Shipment Status',
    type: 'select',
    items: ['Booked', 'In Transit', 'Customs Clearance', 'Delivered'],
    minWidth: '170px'
  },
  { key: 'remarks', label: 'Cargo Remarks', type: 'text', minWidth: '240px' },
  { key: 'isPriority', label: 'Priority Cargo', type: 'switch', minWidth: '140px', maxWidth: '160px' }
]

// =====================================================
// SHIPMENT GRID CONFIGURATION
// =====================================================

const shipmentLayout = [

    ['ShipmentNo', '', '', '#blank', 'MasterRef', 'CombinedShipmentCode'],

    ['ShipmentDescription', '', '', '#blank', 'SIDate', 'ShipmentType'],

    ['#blank', 'PONo', '', '', '', ''],

    ['', 'POAddendum', '', '', '', ''],

    ['', '', '', '', 'ShipmentArrangedBy', '']

]


// =====================================================
// SELECTED SHIPMENT
// =====================================================

const selectedShipment = computed(() =>
    store.selectedShipment
)
//= HANDLER FUNCTIONS


function handleSaveForm() {
  if (!formData.value?.id) return
  store.updateShipment(formData.value)
}

</script>

<template>
    <div class="tab-shipment">

        <MatrixFormContainer
            v-if="selectedShipment"
            v-model="store.selectedShipment"
            :title="`Edit Shipment: ${selectedShipment?.id || '-'}`"
            :matrix="shipmentLayout"
            :scheme="shipments_scheme"
            :disabled="!selectedShipment"
            @save="store.saveSelectedShipment()"
            @reset="store.resetSelectedShipment()"
        />

        <FormContainer
            v-if="selectedShipment"
            v-model="formData"
            :title="`Edit Shipment: ${formData.id || '-'}`"
            :fields="formFields"
            :disabled="false"
            @save="handleSaveForm"
            @reset="handleResetForm"
        />

        <div v-else class="empty-state">
            <span>No shipment selected. Please select a shipment from the list.</span>
        </div>

    </div>
</template>

<style scoped>

.tab-shipment {
    width: 100%;
    height: 100%;
    overflow: auto;
}

.empty-state {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 150px;
    color: #888;
}

</style>
