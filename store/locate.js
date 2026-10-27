/**
 * 定位 Store — 只做定位 + 逆地理, 一函数一事
 *
 * 典型用法 (home/index.vue, selectAddress.vue):
 *   await locateStore.checkPermission()
 *   await locateStore.getLocation()                         // 拿坐标 + 存 bMapLocation (bd09)
 *   const payload = await locateStore.reverseGeocodeAddress() // 纯 API 调用
 *   if (payload) locateStore.applyGeocodeResult(payload)      // 写 state + 持久化
 */

import { defineStore } from 'pinia'
import { ref } from 'vue'
import { gcj02ToBd09 } from '@/utils/coord'
import { bmapInstance } from '@/utils/bmap'

export const useLocateStore = defineStore('locate', () => {
  // ===== state =====
  const locationPermission = ref(uni.getStorageSync('locationPermission') || false)
  const currentAddress = ref(uni.getStorageSync('currentAddress') || '')
  const currentLocationMarker = ref({})
  const nearbyPois = ref([])
  const bMapLocation = ref(uni.getStorageSync('bMapLocation') || { lat: '', lng: '' })

  // ===== 持久化 helpers =====
  const persist = (key, value) => uni.setStorageSync(key, value)

  // ===== 1. 查权限 — 只干这个 =====
  const checkPermission = async () => {
    const res = await new Promise((resolve) => {
      uni.getSetting({ success: resolve, fail: () => resolve({}) })
    })
    const setting = res.authSetting || {}
    if (setting['scope.userLocation'] !== undefined) {
      locationPermission.value = !!setting['scope.userLocation']
      persist('locationPermission', locationPermission.value)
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
    persist('locationPermission', locationPermission.value)
    return locationPermission.value
  }

  // ===== 2. 拿坐标 — 只做 getLocation → gcj02→bd09 → 存 bMapLocation, 不碰逆地理 =====
  const getLocation = async () => {
    try {
      const res = await new Promise((resolve, reject) => {
        uni.getLocation({
          type: 'gcj02',
          isHighAccuracy: true,
          success: resolve,
          fail: reject,
        })
      })
      bMapLocation.value = gcj02ToBd09(res.longitude, res.latitude)
      persist('bMapLocation', bMapLocation.value)
      return res
    } catch (err) {
      console.warn('定位失败:', err)
      return null
    }
  }

  // ===== 3. 纯 API 调用 — 直接调 SDK 单例, 显式传 location + coordtype =====
  const reverseGeocodeAddress = async () => {
    const { lat, lng } = bMapLocation.value
    if (!lat || !lng) return null
    try {
      const payload = await new Promise((resolve, reject) => {
        bmapInstance.reverseGeocoding({
          location: `${lat},${lng}`,
          coordtype: 'bd09ll',
          success: resolve,
          fail: reject,
        })
      })
      return payload || null
    } catch (err) {
      console.warn('逆地址解析失败:', err)
      return null
    }
  }

  // ===== 4. 纯状态写入 — POI 归一化 + 三处 state 赋值 + 持久化 =====
  // 注意: bmap-wx.js 的 wxMarkerData[0] 只含 id/latitude/longitude/address/desc/business
  // pois / city / 完整 address 都在 originalData.result 里, 从那里取
  const applyGeocodeResult = (payload) => {
    const result = payload?.originalData?.result || {}
    const addr = result.pois?.[0]?.name || result.formatted_address || ''

    // POI 字段归一化: name / point.x(y) → name / point.lng(lat)
    nearbyPois.value = (result.pois || []).map((p) => ({
      name: p.name || '',
      addr: p.addr || '',
      point: { lat: p.point?.y, lng: p.point?.x },
      distance: p.distance || '',
    }))

    if (!addr) return

    currentAddress.value = result.pois?.[0]?.name || ''
    persist('currentAddress', addr)
    currentLocationMarker.value = {
      addressName: addr,
      detailAddress: result.pois?.[0]?.addr || '',
      city: result.addressComponent?.city || '',
      loginLat: bMapLocation.value.lat,
      loginLon: bMapLocation.value.lng,
    }
  }

  return {
    locationPermission,
    currentAddress,
    currentLocationMarker,
    nearbyPois,
    bMapLocation,
    checkPermission,
    getLocation,
    reverseGeocodeAddress,
    applyGeocodeResult,
  }
})
