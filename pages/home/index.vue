<template>
  <view class="container">
    <!-- 动态模块区: 根据 programs 数组渲染对应 type 的子组件 -->
    <!-- 注意: mp-weixin 不支持 <component :is> 动态组件, 故用条件渲染 + type 映射 -->
    <template v-for="(item, i) in programs" :key="i">
      <HomeKVPlate v-if="item.type === 'KVPlate'" :data="item" />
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
import { computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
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
