<template>
  <!-- Skyline: 不支持 page 级滚动, 必须用 scroll-view 实现 -->
  <!-- HomeKVPlate 有自己的 fixed 顶栏, 不需要额外 custom-navbar -->
  <scroll-view scroll-y class="home-page" :style="{ height: scrollViewHeight + 'px' }" @scroll="onHomeScroll" :show-scrollbar="false" >
    <!-- ========== 首页模块区 ========== -->
    <template v-for="(item, i) in programs" :key="i">
      <!-- KV板 (需要滚动位置) -->
      <HomeKVPlate v-if="item.type === 'KVPlate'" :data="item" :scroll-top="pageScrollTop" @open-login="loginModalShow = true" @open-vip-code="vipCodeShow = true" @open-wallet="walletShow = true" />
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
      <HomeSlideAdvertisement v-else-if="item.type === 'SlideAdvertisement'" :data="item" />
      <!-- 翻牌特效 -->
      <HomeFlipEffect v-else-if="item.type === 'FlipEffect'" :data="item" @open-login="loginModalShow = true" />
      <!-- 多图弹性 -->
      <HomeMultiImageElastic v-else-if="item.type === 'MultiImageElastic'" :data="item" />
    </template>

    <!-- 登录弹窗 -->
    <dialog-login v-model:show="loginModalShow" @login-success="onLoginSuccess" />
    <!-- 会员码弹窗 -->
    <dialog-vipcode v-model:show="vipCodeShow" />
    <!-- 电子钱包弹窗 -->
    <dialog-wallet v-model:show="walletShow" />
    <!-- 公共弹窗 -->
    <dialog-public />
  </scroll-view>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { getNavInfo } from '@/utils/nav'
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
const nav = getNavInfo()

// ====== scroll-view 高度: windowHeight - tabbar(50px) - safe area bottom ======
//   首页是 tabbar 页面, 原生 tabbar 覆盖在 windowHeight 底部, 内容被盖住一截
const TABBAR_HEIGHT = 50
const scrollViewHeight = nav.windowHeight - TABBAR_HEIGHT - (nav.safeAreaInsets.bottom || 0)

const loginModalShow = ref(false)
const vipCodeShow = ref(false)
const walletShow = ref(false)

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

// ====== 滚动位置 (节流后传给子组件, 替代 onPageScroll) ======
const pageScrollTop = ref(0)
let scrollTimer = null

const onHomeScroll = (e) => {
  if (scrollTimer) return
  scrollTimer = setTimeout(() => {
    pageScrollTop.value = e.detail.scrollTop
    scrollTimer = null
  }, 16)
}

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
