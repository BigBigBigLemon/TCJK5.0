<template>
  <view class="container">
    <!-- 动态模块区: 根据 programs 数组渲染对应 type 的子组件 -->
    <template v-for="(item, i) in programs" :key="i">
      <HomeKVPlate v-if="item.type === 'KVPlate'" :data="item" :scroll-top="pageScrollTop" @open-login="loginModalShow = true" />
      <HomeInterval v-else-if="item.type === 'Interval'" :data="item" />
      <HomeTitleBar v-else-if="item.type === 'TitleBar'" :data="item" />
      <HomeSlideAdvertisement v-else-if="item.type === 'SlideAdvertisement'" :data="item" />
      <HomeTodayPush v-else-if="item.type === 'TodayPush'" :data="item" />
      <HomeClassGoods v-else-if="item.type === 'ClassGoods'" :data="item" />
      <HomeList v-else-if="item.type === 'List'" :data="item" />
      <HomeFlipEffect v-else-if="item.type === 'FlipEffect'" :data="item" />
      <HomeChannel v-else-if="item.type === 'Channel'" :data="item" />
      <HomeMultiImageElastic v-else-if="item.type === 'MultiImageElastic'" :data="item" />
      <!-- 未知 type 兜底, 方便调试接口新返回的类型 -->
      <view v-else class="home-module home-module--unknown" v-if="item.type">
        <text>未识别的模块类型: {{ item.type }}</text>
      </view>
    </template>

    <!-- 登录弹窗 -->
    <LoginModal v-model:show="loginModalShow" @login-success="onLoginSuccess" />
    <public-dialog />
  </view>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { onLoad, onShow, onPageScroll } from '@dcloudio/uni-app'
import { useHomepageStore } from '@/store/homepage'
import { useLocateStore } from '@/store/locate'
import { useDepotStore } from '@/store/depot'
import { setCommonParams } from '@/utils/request'

import HomeKVPlate from './components/HomeKVPlate.vue'
import HomeInterval from './components/HomeInterval.vue'
import HomeTitleBar from './components/HomeTitleBar.vue'
import HomeSlideAdvertisement from './components/HomeSlideAdvertisement.vue'
import HomeTodayPush from './components/HomeTodayPush.vue'
import HomeClassGoods from './components/HomeClassGoods.vue'
import HomeList from './components/HomeList.vue'
import HomeFlipEffect from './components/HomeFlipEffect.vue'
import HomeChannel from './components/HomeChannel.vue'
import HomeMultiImageElastic from './components/HomeMultiImageElastic.vue'
import LoginModal from '@/components/login-modal/login-modal.vue'

const homepageStore = useHomepageStore()
const locateStore = useLocateStore()
const depotStore = useDepotStore()

const loginModalShow = ref(false)

const programs = computed(() => homepageStore.data?.programs || [])

// ====== depotCode 变更 → 刷新首页 (统一收敛所有触发点: 自动定位 / 手动选门店 / 选地址页回来) ======
watch(
  () => depotStore.recommendDepot.depotCode,
  (newCode, oldCode) => {
    if (newCode && newCode !== oldCode) {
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
  await locateStore.checkPermission()
  if (locateStore.locationPermission) {
    const res = await locateStore.getLocation()
    if (res) {
      const payload = await locateStore.reverseGeocodeAddress()
      if (payload) locateStore.applyGeocodeResult(payload)
      await depotStore.fetchDepotList({ lat: res.latitude, lon: res.longitude })
      setCommonParams({ lat: res.latitude, lon: res.longitude, depotCode: depotStore.recommendDepot.depotCode || '' })
    }
  }
})

const onLoginSuccess = async () => {
  await homepageStore.fetchData()
}
</script>

<style scoped>
.home-module--unknown {
  padding: 20rpx;
  background: #fff3cd;
  color: #856404;
  font-size: 12px;
  margin: 8rpx;
  text-align: center;
}
</style>

<style src="./home.css" scoped></style>
