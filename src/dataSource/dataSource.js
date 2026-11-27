//src\dataSource\dataSource.js
import { ref } from 'vue'

export const Data_Shipments = ref([])
export const loadingShipments = ref(false)
export const errorShipments = ref(null)

const API_URL = 'https://script.google.com/macros/s/AKfycbyF407p8GUbkMJ9IlniQD0XNbOiB4rZQsAfw_XoRmogxbeNaVxQ_KOhFyGmJzOtUIQ7Ew/exec'

export function fetchShipments() {
  loadingShipments.value = true
  errorShipments.value = null

  return new Promise((resolve, reject) => {
    const callbackName = `shipmentCallback_${Date.now()}`
    const script = document.createElement('script')

    let timeout

    function cleanup() {
      clearTimeout(timeout)
      delete window[callbackName]
      script.remove()
    }

    window[callbackName] = (data) => {
      Data_Shipments.value = Array.isArray(data) ? data : []

      cleanup()
      loadingShipments.value = false

      resolve(Data_Shipments.value)
    }

    script.onerror = () => {
      cleanup()

      loadingShipments.value = false
      errorShipments.value = 'Gagal mengambil data shipment'

      reject(new Error(errorShipments.value))
    }

    timeout = setTimeout(() => {
      cleanup()

      loadingShipments.value = false
      errorShipments.value = 'Request timeout'

      reject(new Error(errorShipments.value))
    }, 15000)

    script.src = `${API_URL}?callback=${callbackName}`

    document.head.appendChild(script)
  })
}
