import { defineStore } from 'pinia'
import { ref } from 'vue'
import { searchDepot, findNearDepot, getDepotOrderInfo } from '@/api/depot'

export const useDepotStore = defineStore('depot', () => {
  const depotList = ref([])
  const recommendDepot = ref(uni.getStorageSync('recommendDepotData') || {})
  const chosenDeliveryDepot = ref(uni.getStorageSync('chosenDeliveryDepotData') || {})
  const chosenPickupDepot = ref(uni.getStorageSync('chosenPickupDepotData') || {})
  const nearDepot = ref([])
  const buyDepot = ref([])
  const orderDepotInfo = ref({})

  const fetchDepotList = async (data) => {
    const res = await searchDepot(data)
    depotList.value = res || []
    recommendDepot.value = depotList.value[0] || {}
    uni.setStorageSync('recommendDepotData', recommendDepot.value)
    return res
  }

  const fetchNearBuyList = async (data) => {
    const res = await findNearDepot(data)
    nearDepot.value = res?.nearDepotList || []
    buyDepot.value = res?.buyDepotList || []
    return res
  }

  const fetchOrderDepotInfo = async (data) => {
    const res = await getDepotOrderInfo(data)
    orderDepotInfo.value = res || {}
    return res
  }

  const setChosenDelivery = (data) => {
    chosenDeliveryDepot.value = data
    uni.setStorageSync('chosenDeliveryDepotData', data)
  }

  const setChosenPickup = (data) => {
    chosenPickupDepot.value = data
    uni.setStorageSync('chosenPickupDepotData', data)
  }

  const clearChosenDelivery = () => {
    chosenDeliveryDepot.value = {}
    uni.removeStorageSync('chosenDeliveryDepotData')
  }

  const clearDepotList = () => {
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
