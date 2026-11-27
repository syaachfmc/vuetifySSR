<!-- src\components\table\MainTable.vue -->

<script setup>
import { ref, watch, onMounted } from 'vue'

import { useAppStore } from '../../stores/appStore'
import { useResizable } from '../../composables/useResizable'

import TabHeader from '../../components/layout/TabHeader.vue'
import ResizableSplitter from '../../components/layout/ResizableSplitter.vue'
import TablePanel from '../../components/table/TablePanel.vue'
import FormContainer from '../../components/form/FormContainer.vue'

import {
  Data_Shipments,
  loadingShipments,
  errorShipments,
  fetchShipments
} from '../../dataSource/dataSource.js'


// =====================================================
// INITIALIZATION
// =====================================================

const store = useAppStore()

onMounted(async () => {
  try {
    await fetchShipments()
  } catch (error) {
    console.error('Fetch shipments error:', error)
  }
})


// =====================================================
// RESIZABLE PANEL
// =====================================================

const {
  containerRef,
  leftPercent,
  isDragging,
  leftPaneStyle,
  rightPaneStyle,
  startResize,
  resetSplit
} = useResizable({
  initialLeftPercent: 60,
  minPercent: 25,
  maxPercent: 75
})


// =====================================================
// TABLE STATE
// =====================================================

const searchLeft = ref('')


// =====================================================
// FORM STATE
// =====================================================

const formData = ref({})

watch(
  () => store.selectedShipment,
  (row) => {
    formData.value = row ? { ...row } : {}
  },
  { immediate: true }
)


// =====================================================
// ROW CLICK
// =====================================================

function handleRowClick(_, { item }) {
  store.selectShipment(item.id)
}


// =====================================================
// FORM ACTIONS
// =====================================================

function handleSaveForm() {
  if (!formData.value?.id) return

  store.updateShipment(formData.value)
}

function handleResetForm() {
  if (store.selectedShipment) {
    formData.value = { ...store.selectedShipment }
  }
}


// =====================================================
// SHIPMENT ACTIONS
// =====================================================

function handleAddShipment() {
  const nextNum = store.shipments.length + 1
  const newId = `SHP-00${nextNum}`

  store.addShipment({
    id: newId,
    blNumber: `BL-NEW-2026-00${nextNum}`,
    project: 'Lombok CFSPP FTP-2',
    vendor: 'PT Baja Nusantara',
    incoterm: 'CFR',
    origin: 'Jakarta, ID',
    destination: 'Lombok, ID',
    eta: '2026-12-25',
    status: 'Booked',
    remarks: 'New shipment entry',
    isPriority: false
  })
}

function handleDeleteShipment() {
  if (store.selectedShipmentId) {
    store.deleteShipment(store.selectedShipmentId)
  }
}


// =====================================================
// CARGO ACTIONS
// =====================================================

function handleAddCargo() {
  if (!store.selectedShipmentId) return

  const nextPkg = store.cargoItems.length + 101

  store.addCargoItem({
    id: `PKG-${nextPkg}`,
    shipmentId: store.selectedShipmentId,
    packageNo: `BOX-${nextPkg}`,
    description: 'Additional Equipment',
    grossWeight: 1200,
    cbm: 2.4
  })
}

</script>


<template>
  <div class="tab-workspace">

    <!-- LEFT: SHIPMENT TABLE -->

    <div
      :style="leftPaneStyle"
      class="pane-wrapper"
    >

      <TablePanel
        v-model:search="searchLeft"
        title="Master Shipments"
        subtitle="Klik baris untuk sinkronisasi form & detail"
        :record-count="Data_Shipments.length"
        :disable-delete="!store.selectedShipmentId"
        @add="handleAddShipment"
        @delete="handleDeleteShipment"
      >

        <v-data-table
          :items="Data_Shipments"
          :search="searchLeft"

          :loading="loadingShipments"
          loading-text="Mengambil data shipment..."

          item-value="id"
          density="compact"
          fixed-header
          hover
          hide-default-footer
          :items-per-page="-1"

          :row-props="({ item }) => ({
            class: item.id === store.selectedShipmentId
              ? 'bg-blue-lighten-5 font-weight-medium cursor-pointer'
              : 'cursor-pointer'
          })"

          @click:row="handleRowClick"
        >

          <!-- SKELETON LOADING -->

          <template #loading>
            <v-skeleton-loader
              type="table-row@5"
            />
          </template>


          <!-- STATUS COLUMN -->

          <template #item.status="{ item }">

            <v-chip
              size="x-small"
              :color="
                item.status === 'Delivered'
                  ? 'success'
                  : item.status === 'In Transit'
                    ? 'info'
                    : 'warning'
              "
              variant="tonal"
            >
              {{ item.status }}
            </v-chip>

          </template>


          <!-- EMPTY STATE -->

          <template #no-data>
            <div class="text-center pa-6">

              <v-icon
                size="32"
                color="grey"
              >
                mdi-database-outline
              </v-icon>

              <div class="text-body-2 mt-2">
                {{ errorShipments || 'Tidak ada data shipment' }}
              </div>

              <v-btn
                v-if="errorShipments"
                size="small"
                color="primary"
                variant="text"
                class="mt-2"
                @click="fetchShipments().catch(console.error)"
              >
                Coba Lagi
              </v-btn>

            </div>
          </template>

        </v-data-table>

      </TablePanel>

    </div>

  </div>
</template>


<style scoped>

.tab-workspace {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 0;
  min-width: 0;
  height: 100%;
}

.split-tables-row {
  flex: 1 1 auto;
  display: flex;
  flex-direction: row;
  min-height: 0;
  min-width: 0;
  width: 100%;
}

.pane-wrapper {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  min-width: 0;
}

@media (max-width: 768px) {

  .split-tables-row {
    flex-direction: column;
    gap: 10px;
  }

  .pane-wrapper {
    flex: 1 1 auto !important;
    width: 100% !important;
  }

}

</style>
