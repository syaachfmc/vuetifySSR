// src/stores/appStore.js
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAppStore = defineStore('appStore', () => {
  // === SHARED DATA: SHIPMENTS ===
  const shipments = ref([
    {
      id: 'SHP-001',
      blNumber: 'BL-JKT-2026-881',
      project: 'Lombok CFSPP FTP-2',
      vendor: 'PT Baja Nusantara',
      incoterm: 'CFR',
      origin: 'Shanghai, CN',
      destination: 'Mataram, ID',
      eta: '2026-12-10',
      status: 'In Transit',
      remarks: 'Main boiler structural steel batch 1',
      isPriority: true
    },
    {
      id: 'SHP-002',
      blNumber: 'BL-SBY-2026-412',
      project: 'PKT Soda Ash Pkg B',
      vendor: 'Siemens Energy',
      incoterm: 'CIF',
      origin: 'Hamburg, DE',
      destination: 'Bontang, ID',
      eta: '2026-12-18',
      status: 'Customs Clearance',
      remarks: 'Turbine control instrumentation',
      isPriority: false
    },
    {
      id: 'SHP-003',
      blNumber: 'BL-CKP-2026-109',
      project: 'NPK PKC Cikampek',
      vendor: 'Mitsubishi Heavy Ind',
      incoterm: 'DDP',
      origin: 'Kobe, JP',
      destination: 'Cikampek, ID',
      eta: '2026-12-05',
      status: 'Delivered',
      remarks: 'High pressure reactor valves',
      isPriority: true
    }
  ])

  // === SHARED DATA: CARGO PACKAGES (Terkait dengan Shipment) ===
  const cargoItems = ref([
    { id: 'PKG-101', shipmentId: 'SHP-001', packageNo: 'BOX-01', description: 'H-Beam Steel Column', grossWeight: 14500, cbm: 22.5 },
    { id: 'PKG-102', shipmentId: 'SHP-001', packageNo: 'BOX-02', description: 'Anchor Bolts & Plates', grossWeight: 4200, cbm: 5.1 },
    { id: 'PKG-103', shipmentId: 'SHP-002', packageNo: 'CRATE-01', description: 'PLC Control Cabinet', grossWeight: 1850, cbm: 4.8 },
    { id: 'PKG-104', shipmentId: 'SHP-003', packageNo: 'CASE-01', description: 'DN400 Gate Valve', grossWeight: 3100, cbm: 3.9 }
  ])

  // === SHARED DATA: RSR (Requisition Status Report) ===
  const rsrRecords = ref([
    { rsrNo: 'RSR-LMB-001', shipmentId: 'SHP-001', project: 'Lombok CFSPP FTP-2', discipline: 'Civil & Steel', pic: 'Syarif Achmad', clearanceStatus: 'PIB Drafted' },
    { rsrNo: 'RSR-LMB-002', shipmentId: 'SHP-001', project: 'Lombok CFSPP FTP-2', discipline: 'Mechanical', pic: 'Hertiana W.', clearanceStatus: 'Masterlist Approved' },
    { rsrNo: 'RSR-BTG-014', shipmentId: 'SHP-002', project: 'PKT Soda Ash Pkg B', discipline: 'Instrument', pic: 'Reyner Riano', clearanceStatus: 'SPPB Issued' },
    { rsrNo: 'RSR-CKP-009', shipmentId: 'SHP-003', project: 'NPK PKC Cikampek', discipline: 'Piping', pic: 'Syarif Achmad', clearanceStatus: 'Completed' }
  ])

  // === SHARED DATA: VENDORS ===
  const vendors = ref([
    { code: 'VND-01', name: 'PT Baja Nusantara', country: 'Indonesia', category: 'Structural Steel', rating: 'A', active: true },
    { code: 'VND-02', name: 'Siemens Energy', country: 'Germany', category: 'Automation & Electrical', rating: 'A+', active: true },
    { code: 'VND-03', name: 'Mitsubishi Heavy Ind', country: 'Japan', category: 'Rotating & Valves', rating: 'A', active: true }
  ])

  // === CROSS-TAB SELECTION STATE ===
  const selectedShipmentId = ref('SHP-001')

  const selectedShipment = computed(() =>
    shipments.value.find((s) => s.id === selectedShipmentId.value) || null
  )

  const filteredCargoByShipment = computed(() =>
    cargoItems.value.filter((c) => c.shipmentId === selectedShipmentId.value)
  )

  const filteredRsrByShipment = computed(() => {
    if (!selectedShipmentId.value) return rsrRecords.value
    return rsrRecords.value.filter((r) => r.shipmentId === selectedShipmentId.value)
  })

  // === ACTIONS ===
  function selectShipment(id) {
    selectedShipmentId.value = id
  }

  function updateShipment(updatedRow) {
    const idx = shipments.value.findIndex((item) => item.id === updatedRow.id)
    if (idx !== -1) {
      shipments.value[idx] = { ...updatedRow }
    }
  }

  function addShipment(newRow) {
    shipments.value.unshift(newRow)
    selectedShipmentId.value = newRow.id
  }

  function deleteShipment(id) {
    shipments.value = shipments.value.filter((item) => item.id !== id)
    if (selectedShipmentId.value === id) {
      selectedShipmentId.value = shipments.value[0]?.id || null
    }
  }

  function addCargoItem(item) {
    cargoItems.value.push(item)
  }

  return {
    shipments,
    cargoItems,
    rsrRecords,
    vendors,
    selectedShipmentId,
    selectedShipment,
    filteredCargoByShipment,
    filteredRsrByShipment,
    selectShipment,
    updateShipment,
    addShipment,
    deleteShipment,
    addCargoItem
  }
})