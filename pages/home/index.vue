<template>
  <!-- 首页是 webview renderer, 用 page 自带滚动 + onPageScroll -->
  <view class="container">
    <!-- ========== 首页模块区 ========== -->
    <template v-for="(item, i) in programs" :key="i">
      <!-- KV板 (需要滚动位置) -->
      <HomeKVPlate v-if="item.type === 'KVPlate'" :data="item" :scroll-top="pageScrollTop"
        @open-login="loginModalShow = true" @open-vip-code="vipCodeShow = true" @open-wallet="walletShow = true" />
      <!-- 标题栏 -->
      <HomeTitleBar v-else-if="item.type === 'TitleBar'" :data="item" />
      <!-- 公告条 -->
      <HomeInterval v-else-if="item.type === 'Interval'" :data="item" />
      <!-- 今日主推 -->
      <HomeTodayPush v-else-if="item.type === 'TodayPush'" :data="item" @open-login="loginModalShow = true" />
      <!-- 分类商品 -->
      <HomeClassGoods v-else-if="item.type === 'ClassGoods'" :data="item" @open-login="loginModalShow = true" />
      <!-- 频道 (多 tab 瀑布流) -->
      <HomeChannel v-else-if="item.type === 'Channel'" :data="item" @open-login="loginModalShow = true" />
      <!-- 商品列表 -->
      <HomeList v-else-if="item.type === 'List'" :data="item" @open-login="loginModalShow = true" />
      <!-- 幻灯广告 -->
      <HomeSlideAdvertisement v-else-if="item.type === 'SlideAdvertisement'" :data="item"
        @open-login="loginModalShow = true" />
      <!-- 翻牌特效 -->
      <HomeFlipEffect v-else-if="item.type === 'FlipEffect'" :data="item" @open-login="loginModalShow = true" />
      <!-- 多图弹性 -->
      <HomeMultiImageElastic v-else-if="item.type === 'MultiImageElastic'" :data="item"
        @open-login="loginModalShow = true" />
    </template>

    <!-- 登录弹窗 -->
    <dialog-login v-model:show="loginModalShow" @login-success="onLoginSuccess" />
    <!-- 会员码弹窗 -->
    <dialog-vipcode v-model:show="vipCodeShow" />
    <!-- 电子钱包弹窗 -->
    <dialog-wallet v-model:show="walletShow" />
    <!-- 公共弹窗 -->
    <dialog-public />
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
import HomeTitleBar from './components/HomeTitleBar.vue'
import HomeInterval from './components/HomeInterval.vue'
import HomeSlideAdvertisement from './components/HomeSlideAdvertisement.vue'
import HomeKVPlate from './components/HomeKVPlate.vue'
import HomeTodayPush from './components/HomeTodayPush.vue'
import HomeClassGoods from './components/HomeClassGoods.vue'
import HomeList from './components/HomeList.vue'
import HomeFlipEffect from './components/HomeFlipEffect.vue'
import HomeChannel from './components/HomeChannel.vue'
import HomeMultiImageElastic from './components/HomeMultiImageElastic.vue'

const homepageStore = useHomepageStore()
const addressStore = useAddressStore()
const locateStore = useLocateStore()
const depotStore = useDepotStore()

const loginModalShow = ref(false)
const vipCodeShow = ref(false)
const walletShow = ref(false)

const programs = computed(() => homepageStore.data?.programs || [])

// ====== onShow 去重: 记录上次跑 onShow 时的关键状态, 没变就跳过 ======
// 因为 onLoad 已经拉过一次首页, 非冷启动场景 (从其他页返回 / tab 切换) 不需要重复跑
let lastRunSnapshot = null
const shouldSkipOnShow = () => {
  const chosen = addressStore.chosenAddress
  const hasChosen = !!(chosen && Object.keys(chosen).length && chosen.loginLat && chosen.loginLon)
  const currentLat = hasChosen ? chosen.loginLat : locateStore.bMapLocation.value?.lat
  const currentLon = hasChosen ? chosen.loginLon : locateStore.bMapLocation.value?.lng
  const currentDepotCode = depotStore.recommendDepot.depotCode
  const currentAddrName = addressStore.chosenAddress?.addressName || ''

  if (!lastRunSnapshot) return false  // 第一次跑, 不跳过

  const s = lastRunSnapshot
  const latSame = Math.abs((Number(currentLat) || 0) - (Number(s.lat) || 0)) < 0.0001
  const lonSame = Math.abs((Number(currentLon) || 0) - (Number(s.lon) || 0)) < 0.0001
  const depotSame = currentDepotCode === s.depotCode
  const addrSame = currentAddrName === s.addrName

  return latSame && lonSame && depotSame && addrSame
}
const markOnShowDone = () => {
  const chosen = addressStore.chosenAddress
  lastRunSnapshot = {
    lat: chosen?.loginLat || locateStore.bMapLocation.value?.lat,
    lon: chosen?.loginLon || locateStore.bMapLocation.value?.lng,
    depotCode: depotStore.recommendDepot.depotCode,
    addrName: addressStore.chosenAddress?.addressName || '',
  }
}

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

// ====== 滚动位置: onPageScroll 监听 WebView page 滚动 ======
const pageScrollTop = ref(0)
let scrollTimer = null

onPageScroll((e) => {
  if (scrollTimer) return
  scrollTimer = setTimeout(() => {
    pageScrollTop.value = e.scrollTop
    scrollTimer = null
  }, 16)
})

onLoad(async () => {
  homepageStore.fetchData()
})
onShow(async () => {
  // ====== 状态没变化 → 跳过, 避免从 deliveryStore 等页返回时重复跑定位+查门店+查首页 ======
  if (shouldSkipOnShow()) return

  // ====== 优先使用手动选择的地址 (从地址页 navigateBack 回来) ======
  const chosen = addressStore.chosenAddress
  if (chosen && Object.keys(chosen).length && chosen.loginLat && chosen.loginLon) {
    setCommonParams({ lat: chosen.loginLat, lon: chosen.loginLon })
    const prevCode = depotStore.recommendDepot.depotCode
    await depotStore.fetchDepotList({ lat: chosen.loginLat, lon: chosen.loginLon })
    // 无论 depotCode 是否变化, 都同步一次公参 (冷启动 watcher 不触发时兜底)
    const next = depotStore.recommendDepot
    setCommonParams({
      depotCode: next.depotCode,
      deliveryRange: next.deliveryRangeTypeEnum,
    })
    // edge case: 选地址后推荐门店和之前一样 → depotCode 没变 → watch 不触发 fetchData
    if (next.depotCode === prevCode) {
      await homepageStore.fetchData()
    }
    markOnShowDone()
    return
  }

  // ====== 没有手动选择 → 走自动定位 ======
  await locateStore.checkPermission()
  if (locateStore.locationPermission) {
    const res = await locateStore.getLocation()
    if (res) {
      const payload = await locateStore.reverseGeocodeAddress()
      if (payload) locateStore.applyGeocodeResult(payload)
      setCommonParams({ lat: res.latitude, lon: res.longitude })
      const prevCode = depotStore.recommendDepot.depotCode
      await depotStore.fetchDepotList({ lat: res.latitude, lon: res.longitude })
      // 无论 depotCode 是否变化, 都同步一次公参 (冷启动 watcher 不触发时兜底)
      const next = depotStore.recommendDepot
      setCommonParams({
        depotCode: next.depotCode,
        deliveryRange: next.deliveryRangeTypeEnum,
      })
      if (next.depotCode === prevCode) {
        await homepageStore.fetchData()
      }
    }
  }
  markOnShowDone()
})

const onLoginSuccess = async () => {
  uni.showTabBar({ animation: true })
  await homepageStore.fetchData()
}
</script>

<style scoped>

</style>
