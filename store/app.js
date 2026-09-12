import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getMemberDynamic, initAppByLocation, getMemberEquity, getAppInit } from '@/api/init'
import { setVIPInfo, getVIPInfo, setInitData, getInitData, getMemberId } from '@/utils/auth'
import { setCommonParams } from '@/utils/request'

export const useAppStore = defineStore('app', () => {
  const vipInfo = ref(getVIPInfo())
  const initData = ref(getInitData())
  const memberEquity = ref(null)

  const fetchVIPInfo = async () => {
    const data = await getMemberDynamic()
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
    const token = uni.getStorageSync('token')
    const memberId = getMemberId()
    if (token) params.token = token
    if (memberId) params.memberId = memberId
    if (location.lat) params.lat = location.lat
    if (location.lng) params.lng = location.lng
    setCommonParams(params)
  }

  return {
    vipInfo,
    initData,
    memberEquity,
    fetchVIPInfo,
    fetchInitByLocation,
    fetchInit,
    fetchMemberEquity,
    updateCommonParams,
    initCommonParams
  }
})
