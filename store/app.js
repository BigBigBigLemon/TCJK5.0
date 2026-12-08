import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getMemberDynamic, initAppByLocation, getMemberEquity, getAppInit } from '@/api/init'
import { setVIPInfo, getVIPInfo, setInitData, getInitData, getUserInfo } from '@/utils/auth'
import { setCommonParams } from '@/utils/request'

export const useAppStore = defineStore('app', () => {
  const vipInfo = ref(getVIPInfo() || {})
  const initData = ref(getInitData())
  const categories = ref([])
  const hotKeywords = ref('')
  const memberEquity = ref(null)

  const fetchVIPInfo = async (params) => {
    const data = await getMemberDynamic(params)
    vipInfo.value = data
    setVIPInfo(data)
    return data
  }

  const fetchInitByLocation = async (data) => {
    const result = await initAppByLocation(data)
    initData.value = result
    setInitData(result)
    return result
  }

  const fetchInit = async (data) => {
    const result = await getAppInit(data)
    initData.value = result
    hotKeywords.value = result?.appConfig?.hotKeywords || ''
    categories.value = result?.categories || []
    setInitData(result)
    return result
  }

  const fetchMemberEquity = async () => {
    const data = await getMemberEquity()
    memberEquity.value = data
    return data
  }

  const updateCommonParams = (params) => {
    setCommonParams({ ...getCommonParams(), ...params })
  }

  const initCommonParams = (location = {}) => {
    const params = { platform: 'wx', version: '5.0' }
    const info = getUserInfo()
    if (info?.memberId) params.memberId = info.memberId
    if (info?.customerId) params.customerId = info.customerId
    if (info?.clientId) params.clientId = info.clientId
    if (location.lat) params.lat = location.lat
    if (location.lng) params.lng = location.lng
    setCommonParams(params)
  }

  return {
    vipInfo,
    initData,
    categories,
    hotKeywords,
    memberEquity,
    fetchVIPInfo,
    fetchInitByLocation,
    fetchInit,
    fetchMemberEquity,
    updateCommonParams,
    initCommonParams
  }
})
