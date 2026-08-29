import { defineStore } from 'pinia'
import { ref } from 'vue'
import { searchDepot, findNearDepot, getDepotOrderInfo } from '@/api/depot'

export const useDepotStore = defineStore('depot', () => {
  const depotList = ref([])
  const recommendDepot = ref({})
  const chosenDeliveryDepot = ref(uni.getStorageSync('chosenDeliveryDepotData') || {})
  const chosenPickupDepot = ref(uni.getStorageSync('chosenPickupDepotData') || {})
  const nearDepot = ref([])
  const buyDepot = ref([])
  const orderDepotInfo = ref({})

  async function fetchDepotList(data) {
    const res = await searchDepot(data)
    depotList.value = res || []
    recommendDepot.value = depotList.value[0] || {}
    uni.setStorageSync('recommendDepotData', recommendDepot.value)
    return res
  }

  async function fetchNearBuyList(data) {
    const res = await findNearDepot(data)
    nearDepot.value = res?.nearDepotList || []
    buyDepot.value = res?.buyDepotList || []
    return res
  }

  async function fetchOrderDepotInfo(data) {
    const res = await getDepotOrderInfo(data)
    orderDepotInfo.value = res || {}
    return res
  }

  function setChosenDelivery(data) {
    chosenDeliveryDepot.value = data
    uni.setStorageSync('chosenDeliveryDepotData', data)
  }

  function setChosenPickup(data) {
    chosenPickupDepot.value = data
    uni.setStorageSync('chosenPickupDepotData', data)
  }

  function clearChosenDelivery() {
    chosenDeliveryDepot.value = {}
    uni.removeStorageSync('chosenDeliveryDepotData')
  }

  function clearDepotList() {
    depotList.value = []
  }

  return {
    depotList,
    recommendDepot,
    chosenDeliveryDepot,
    chosenPickupDepot,
    nearDepot,
    buyDepot,
    orderDepotInfo,
    fetchDepotList,
    fetchNearBuyList,
    fetchOrderDepotInfo,
    setChosenDelivery,
    setChosenPickup,
    clearChosenDelivery,
    clearDepotList
  }
})
