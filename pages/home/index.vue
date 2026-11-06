<template>
  <view class="container">
    <!-- 动态模块区: 通过 homeModules 映射表渲染, 新增 type 只需改 home-modules.js -->
    <component
      :is="homeModules[item.type]"
      v-for="(item, i) in programs"
      v-if="homeModules[item.type]"
      :key="i"
      :data="item"
      :scroll-top="item.type === 'KVPlate' ? pageScrollTop : undefined"
      @open-login="loginModalShow = true"
    />

    <!-- 登录弹窗 -->
    <LoginModal v-model:show="loginModalShow" @login-success="onLoginSuccess" />
    <public-dialog />
  </view>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { onLoad, onShow, onPageScroll } from '@dcloudio/uni-app'
import { useHomepageStore } from '@/store/homepage'
import { useAddressStore } from '@/store/address'
import { useLocateStore } from '@/store/locate'
import { useDepotStore } from '@/store/depot'
import { setCommonParams } from '@/utils/request'
import homeModules from './home-modules'
import LoginModal from '@/components/login-modal/login-modal.vue'

const homepageStore = useHomepageStore()
const addressStore = useAddressStore()
const locateStore = useLocateStore()
const depotStore = useDepotStore()

const loginModalShow = ref(false)

const programs = computed(() => homepageStore.data?.programs || [])

// ====== depotCode 变更 → 统一收敛更新公参 depotCode + 刷新首页 ======
watch(
  () => depotStore.recommendDepot.depotCode,
  (newCode, oldCode) => {
    if (newCode && newCode !== oldCode) {
      setCommonParams({ depotCode: newCode })
      homepageStore.fetchData()
    }
  }
)

// ====== 滚动位置 (节流后传给子组件) ======
const pageScrollTop = ref(0)
let scrollTimer = null

onPageScroll((e) => {
  if (scrollTimer) return
  // 节流 16ms (~60fps), 微信小程序没有 rAF, 用 setTimeout
  scrollTimer = setTimeout(() => {
    pageScrollTop.value = e.scrollTop
    scrollTimer = null
  }, 16)
})

onLoad(async () => {
  homepageStore.fetchData()
})
onShow(async () => {
  // ====== 优先使用手动选择的地址 (从地址页 navigateBack 回来) ======
  const chosen = addressStore.chosenAddress
  if (chosen && Object.keys(chosen).length && chosen.loginLat && chosen.loginLon) {
    setCommonParams({ lat: chosen.loginLat, lon: chosen.loginLon })
    const prevCode = depotStore.recommendDepot.depotCode
    await depotStore.fetchDepotList({ lat: chosen.loginLat, lon: chosen.loginLon })
    // edge case: 选地址后推荐门店和之前一样 → depotCode 没变 → watch 不触发 fetchData
    // 此时需要手动兜底一次刷新
    if (depotStore.recommendDepot.depotCode === prevCode) {
      await homepageStore.fetchData()
    }
    return
  }

  // ====== 没有手动选择 → 走自动定位 ======
  await locateStore.checkPermission()
  if (locateStore.locationPermission) {
    const res = await locateStore.getLocation()
    if (res) {
      const payload = await locateStore.reverseGeocodeAddress()
      if (payload) locateStore.applyGeocodeResult(payload)
      // 同理: 先写 lat/lon, depotCode 由 watch 收敛
      setCommonParams({ lat: res.latitude, lon: res.longitude })
      const prevCode = depotStore.recommendDepot.depotCode
      await depotStore.fetchDepotList({ lat: res.latitude, lon: res.longitude })
      if (depotStore.recommendDepot.depotCode === prevCode) {
        await homepageStore.fetchData()
      }
    }
  }
})

const onLoginSuccess = async () => {
  uni.showTabBar({ animation: true })
  await homepageStore.fetchData()
}
</script>

<style src="./home.css" scoped></style>
