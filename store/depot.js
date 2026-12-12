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

  /** 上次 fetchDepotList 的查询参数, 用于坐标偏移量去重 */
  const DEPOT_CACHE_THRESHOLD = 0.0001  // 约 11 米, GPS 抖动一般在 5-10 米内
  let cachedFetchParams = null

  /**
   * 查询门店列表 (带坐标去重)
   * @param {Object} data           查询参数 (lat/lon/...)
   * @param {boolean} updateRecommend 是否同步更新 recommendDepot (默认 true)
   *   - home/index.vue 调: 默认 true, 每次都查 (定位变化应该刷新推荐)
   *   - deliveryStore.vue 调: 传 false, 坐标偏移 < 阈值直接返回缓存
   */
  const fetchDepotList = async (data, updateRecommend = true) => {
    const lat = Number(data?.lat) || 0
    const lon = Number(data?.lon) || 0

    // 去重: updateRecommend=false 且坐标偏移 < 阈值 → 返回缓存的 depotList
    if (!updateRecommend && cachedFetchParams) {
      const dLat = Math.abs(lat - cachedFetchParams.lat)
      const dLon = Math.abs(lon - cachedFetchParams.lon)
      if (dLat < DEPOT_CACHE_THRESHOLD && dLon < DEPOT_CACHE_THRESHOLD && depotList.value.length) {
        return depotList.value  // 直接返回, 不调接口
      }
    }

    const res = await searchDepot(data)
    depotList.value = res || []
    cachedFetchParams = { lat, lon }  // 记录本次查询坐标

    if (updateRecommend) {
      recommendDepot.value = depotList.value[0] || {}
      uni.setStorageSync('recommendDepotData', recommendDepot.value)
    }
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
