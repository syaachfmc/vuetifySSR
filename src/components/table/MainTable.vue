<!-- src\components\table\MainTable.vue -->

<script setup>
import { ref, watch, onMounted, onUnmounted, nextTick } from 'vue'

import { useAppStore } from '../../stores/appStore'
import TablePanel from '../../components/table/TablePanel.vue'

import {
  shipments_loading,
  shipments_error,
  shipments_fetchData,
  shipments_cancel
} from '../../dataSource/data_shipment.js'


// =====================================================
// INITIALIZATION
// =====================================================

const store = useAppStore()

onMounted(async () => {
  try {
    const rows = await shipments_fetchData()

    if (!Array.isArray(rows) || rows.length === 0) {
      store.selectShipment(null)
      return
    }

    // Pastikan setiap row mempunyai field id
    const firstId = rows[0]?.id

    if (firstId === undefined || firstId === null || firstId === '') {
      console.error(
        'Shipment ID tidak ditemukan. Periksa nama kolom ID dari Google Sheets.',
        rows[0]
      )
      return
    }

    // Periksa apakah selection sebelumnya masih valid
    const selectedExists = rows.some(
      row => row.id === store.selectedShipmentId
    )

    // Pilih shipment pertama jika selection belum valid
    if (!selectedExists) {
      store.selectShipment(firstId)
    }

    console.log('Selected Shipment:', store.selectedShipmentId)

  } catch (error) {
    console.error('Fetch shipments error:', error)
  }
})

onUnmounted(() => {
  shipments_cancel()
})


// =====================================================
// TABLE STATE
// =====================================================

const searchText = ref('')
const dataTableRef = ref(null)

// =====================================================
// NAVIGATE TO SELECTED SHIPMENT
// =====================================================

// =====================================================
// NAVIGATE TO SELECTED SHIPMENT
// =====================================================

async function handleGoToSelected() {
  const selectedId = store.selectedShipmentId

  if (!selectedId) return

  await nextTick()

  const table = dataTableRef.value?.$el

  if (!table) {
    console.warn('Data table element tidak ditemukan')
    return
  }

  // Cari row berdasarkan Shipment ID
  const rows = table.querySelectorAll(
    'tbody tr[data-shipment-id]'
  )

  const targetRow = [...rows].find(row =>
    row.dataset.shipmentId === String(selectedId)
  )

  if (!targetRow) {
    console.warn(
      'Selected shipment tidak ditemukan:',
      selectedId
    )
    return
  }

  // Cari container scroll internal Vuetify
  const scrollContainer = table.querySelector(
    '.v-table__wrapper'
  )

  if (!scrollContainer) {
    console.warn('Table scroll container tidak ditemukan')
    return
  }

  // Hitung posisi row di dalam container
  const rowRect = targetRow.getBoundingClientRect()
  const containerRect = scrollContainer.getBoundingClientRect()

  const targetPosition =
    scrollContainer.scrollTop +
    rowRect.top -
    containerRect.top -
    (scrollContainer.clientHeight / 2) +
    (targetRow.offsetHeight / 2)

  // Smooth scroll menuju selected row
  scrollContainer.scrollTo({
    top: targetPosition,
    behavior: 'smooth'
  })

  console.log('Navigated to shipment:', selectedId)
}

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
  const row = item?.raw ?? item

  if (!row?.id) {
    console.error('Shipment ID tidak ditemukan:', item)
    return
  }

  store.selectShipment(row.id)
}

// =====================================================
// SHIPMENT ACTIONS
// =====================================================

function handleAddShipment() {
  const timestamp = Date.now()

  const newId = `SHP-${timestamp}`
  const newBlNumber = `BL-NEW-${timestamp}`

  store.addShipment({
    id: newId,
    blNumber: newBlNumber,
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
  const selectedId = store.selectedShipmentId

  if (!selectedId) return

  store.deleteShipment(selectedId)
}


// =====================================================
// REFRESH SHIPMENTS
// =====================================================

async function handleRefreshShipment() {
  try {
    await shipments_fetchData()
  } catch (error) {
    console.error('Refresh shipments error:', error)
  }
}



// =====================================================
// RETRY FETCH
// =====================================================

function handleRetryFetch() {
  shipments_fetchData().catch((error) => {
    console.error('Retry shipments error:', error)
  })
}

</script>


<template>
  <div class="tab-workspace">

<!-- SELECTED SHIPMENT -->
<div class="d-flex align-center ga-2">

<p class="mb-0">
  Selected Shipment: {{ store.selectedShipmentId || '-' }}
</p>

<v-btn
  size="small"
  color="primary"
  variant="tonal"
  prepend-icon="mdi-crosshairs-gps"
  :disabled="!store.selectedShipmentId"
  @click="handleGoToSelected"
>
  Go to Selected
</v-btn>

</div>

    <!-- TABLE PANEL -->
    <TablePanel 
      v-model:search="searchText" 
      title="Master Shipments" 
      subtitle="Baris untuk sinkronisasi form & detail"
      :record-count="store.shipments.length" 
      :disable-delete="!store.selectedShipmentId" 
      @add="handleAddShipment"
      @delete="handleDeleteShipment"
      @refresh="handleRefreshShipment"
      >
 
      <!-- DATA TABLE -->
      <v-data-table
  ref="dataTableRef"
  :items="store.shipments"
  :search="searchText"
  :loading="shipments_loading"
  loading-text="Mengambil data shipment..."
  item-value="id"
  density="compact"
  fixed-header
  hover
  hide-default-footer
  :items-per-page="-1"

  :row-props="({ item }) => {
    const row = item?.raw ?? item

    return {
      'data-shipment-id': String(row?.id ?? ''),
      class: row?.id === store.selectedShipmentId
        ? 'bg-blue-lighten-5 font-weight-medium cursor-pointer'
        : 'cursor-pointer'
    }
  }"

  @click:row="handleRowClick"
>

        <!-- SKELETON LOADING -->
        <template #loading>
          <v-skeleton-loader type="table-row@5" />
        </template>


        <!-- STATUS COLUMN -->
        <template #item.status="{ item }">
          <v-chip size="x-small" :color="item.raw?.status === 'Delivered'
            ? 'success'
            : item.raw?.status === 'In Transit'
              ? 'info'
              : 'warning'
            " variant="tonal">
            {{ item.raw?.status ?? '-' }}
          </v-chip>
        </template>


        <!-- EMPTY STATE -->
        <template #no-data>
          <div class="text-center pa-6">

            <v-icon size="32" color="grey">
              mdi-database-outline
            </v-icon>

            <div class="text-body-2 mt-2">
              {{ shipments_error || 'Tidak ada data shipment' }}
            </div>

            <v-btn v-if="shipments_error" size="small" color="primary" variant="text" class="mt-2"
              :loading="shipments_loading" @click="handleRetryFetch">
              Coba Lagi
            </v-btn>

          </div>
        </template>

      </v-data-table>

    </TablePanel>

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
