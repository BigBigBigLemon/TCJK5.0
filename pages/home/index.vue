<template>
  <view class="container">
    <!-- 动态模块区: 根据 programs 数组渲染对应 type 的子组件 -->
    <template v-for="(item, i) in programs" :key="i">
      <HomeKVPlate v-if="item.type === 'KVPlate'" :data="item" :scroll-top="pageScrollTop" />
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

    <public-dialog />
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad, onPageScroll } from '@dcloudio/uni-app'
import { useHomepageStore } from '@/store/homepage'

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

const homepageStore = useHomepageStore()

const programs = computed(() => homepageStore.data?.programs || [])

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

onLoad(() => {
  homepageStore.fetchData()
})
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
