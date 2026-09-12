import { defineStore } from 'pinia'
import { ref } from 'vue'
import { decodeGeo, findAllProvince, findCitiesByProvince, findDistrictsByCity } from '@/api/geo'

export const useLocateStore = defineStore('locate', () => {
  const locationPermission = ref(uni.getStorageSync('locationPermission') || false)
  const decodeAddressData = ref({})
  const province = ref([])
  const city = ref([])
  const area = ref([])
  const qqMapLocation = ref(uni.getStorageSync('qqMapLocation') || {})
  const bMapLocation = ref(uni.getStorageSync('bMapLocation') || { lat: '', lng: '' })

  const checkPermission = async () => {
    const res = await new Promise((resolve) => {
      uni.getSetting({ success: resolve, fail: () => resolve({}) })
    })
    const setting = res.authSetting || {}
    if (setting['scope.userLocation'] !== undefined) {
      locationPermission.value = !!setting['scope.userLocation']
      uni.setStorageSync('locationPermission', locationPermission.value)
      return locationPermission.value
    }
    try {
      await new Promise((resolve, reject) => {
        uni.authorize({ scope: 'scope.userLocation', success: resolve, fail: reject })
      })
      locationPermission.value = true
    } catch (_) {
      locationPermission.value = false
    }
    uni.setStorageSync('locationPermission', locationPermission.value)
    return locationPermission.value
  }

  const getLocation = async () => {
    try {
      const res = await new Promise((resolve, reject) => {
        uni.getLocation({
          type: 'gcj02',
          isHighAccuracy: true,
          success: resolve,
          fail: reject
        })
      })
      qqMapLocation.value = { longitude: res.longitude, latitude: res.latitude }
      bMapLocation.value = { lat: res.latitude, lng: res.longitude }
      uni.setStorageSync('qqMapLocation', qqMapLocation.value)
      uni.setStorageSync('bMapLocation', bMapLocation.value)
      return res
    } catch (err) {
      console.warn('定位失败:', err)
      return null
    }
  }

  const decodeAddress = async (data) => {
    const res = await decodeGeo(data)
    decodeAddressData.value = res
    return res
  }

  const fetchProvince = async () => {
    const data = await findAllProvince()
    province.value = data || []
    return data
  }

  const fetchCity = async (provinceId) => {
    const data = await findCitiesByProvince(provinceId)
    city.value = data || []
    return data
  }

  const fetchArea = async (cityId) => {
    const data = await findDistrictsByCity(cityId)
    area.value = data || []
    return data
  }

  return {
    locationPermission,
    decodeAddressData,
    province,
    city,
    area,
    qqMapLocation,
    bMapLocation,
    checkPermission,
    getLocation,
    decodeAddress,
    fetchProvince,
    fetchCity,
    fetchArea
  }
})
