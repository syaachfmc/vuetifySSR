// src\dataSource\data_shipment.js

import { createDataSource } from './dataFactory.js'


const dataSource = createDataSource({ 
  initialData: [],
  validator: Array.isArray
})

export const shipments_data = dataSource.data
export const shipments_loading = dataSource.loading
export const shipments_error = dataSource.error

export const shipments_fetchData = dataSource.fetchData
export const shipments_reset = dataSource.reset
export const shipments_cancel = dataSource.cancel
