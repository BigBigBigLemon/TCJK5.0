<template>
  <view class="flex-root">
    <custom-navbar title="选择门店" />
    <scroll-view scroll-y type="list" class="page-scroll">

      <!-- 搜索 + 地图切换 (同一行) -->
      <view class="list-header flex-between px-md py-lg bg-card">
        <view class="search-box flex-start gap-xs flex-1">
          <uni-icons type="search" size="16" color="#111" />
          <input class="search-input flex-1" v-model="keyword" placeholder="搜索门店" confirm-type="search"
            placeholder-class="text-color-tertiary" @confirm="fetchStoreList" />
        </view>
        <view class="map-toggle flex-center flex-shrink-0" @click="showMap = !showMap">
          <text class="text-color-secondary text-sm">{{ showMap ? '收起地图' : '显示地图' }}</text>
          <uni-icons :type="showMap ? 'up' : 'down'" size="12" color="#666" />
        </view>
      </view>

      <!-- 地图区域 (过渡动画: height 0 ↔ 400rpx) -->
      <view class="map-wrap" :class="{ 'map-wrap--visible': showMap }">
        <tencent-map v-if="mapMarkers.length" class="map-content" :latitude="userLat" :longitude="userLng" :scale="12"
          :markers="mapMarkers" coord-system="bd09" show-location @region-change="onRegionChange" />
      </view>

      <!-- 内层 tab: 附近门店 / 常去常买 (custom-tabs 全局自动注入) -->
      <custom-tabs :items="innerTabItems" :active="innerTab" :item-width="150" :item-height="86" :gap="40" :padding="32"
        @update:active="innerTab = $event" />

      <!-- 门店列表 -->
      <view v-if="currentList.length" class="store-list">
        <store-card v-for="item in currentList" :key="item.id" :store="item" type="pickup" @click="handleStoreTap" />
      </view>

      <empty-data v-else first-line="暂无门店" />

    </scroll-view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { useAddressStore } from '@/store/address'
import { useDepotStore } from '@/store/depot'
import { navigateWithData } from '@/utils/navigator'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const addressStore = useAddressStore()
const depotStore = useDepotStore()

// ====== 路由参数 ======
const mode = ref('browse')  // browse | select
const keyword = ref('')
const showMap = ref(true)
const innerTab = ref('near')
const innerTabItems = [
  { key: 'near', label: '附近门店' },
  { key: 'buy', label: '常去常买' },
]

// ====== 用户位置 ======
const userLat = computed(() => addressStore.currentAddress?.loginLat || 37.788308)
const userLng = computed(() => addressStore.currentAddress?.loginLon || 112.56496)

// ====== 当前列表 ======
const currentList = computed(() => {
  return innerTab.value === 'near' ? depotStore.nearDepot : depotStore.buyDepot
})

// ====== 地图 markers ======
const mapMarkers = computed(() => {
  const markers = [
    { id: 111, latitude: userLat.value, longitude: userLng.value, iconPath: `${imgPrefix}wxa4.0/other/Location3.png`, width: 32, height: 32 }
  ]
  depotStore.nearDepot.forEach((item, i) => {
    markers.push({
      id: i,
      latitude: item.depotLatitude,
      longitude: item.depotLongitude,
      iconPath: `${imgPrefix}wxa4.0/other/map-tcjk.png`,
      width: 32,
      height: 32,
    })
  })
  return markers
})

// ====== 加载门店列表 ======
const fetchStoreList = async () => {
  await depotStore.fetchNearBuyList({
    keyword: keyword.value,
    commonParams: { lat: userLat.value, lon: userLng.value },
  })
}

// ====== 地图区域变化 → 刷新列表 ======
const onRegionChange = () => {
  // region-change 时不自动刷新, 用户可手动搜索
}

// ====== 门店点击: 根据 mode 分流 ======
const handleStoreTap = (store) => {
  if (mode.value === 'browse') {
    navigateWithData('/pages-sub/store/detail', store)
    return
  }
  // 选择模式 → 存缓存 + 返回
  depotStore.setChosenPickup(store)
  uni.navigateBack({ delta: 1 })
}

// ====== 生命周期 ======
onLoad((option) => {
  if (option?.mode === 'select') mode.value = 'select'
})

onShow(() => {
  fetchStoreList()
})
</script>

<style scoped>
/* Skyline 滚动页面强制布局 */
.flex-root {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.page-scroll {
  flex: 1;
  min-height: 0;
  overflow: auto;
}

/* 搜索 + 地图切换: 同一行 flex */
.search-box {
  height: 56rpx;
  padding: 0 20rpx;
  border-radius: 30rpx;
  border: 1rpx solid #111;
}

.search-input {
  height: 100%;
  font-size: 26rpx;
  color: var(--color-text-primary, #111);
  background: transparent;
}

.map-toggle {
  height: 60rpx;
  padding: 0 20rpx;
  border-radius: 30rpx;
  gap: 8rpx;
}

/* 地图过渡动画 */
.map-wrap {
  width: 100%;
  height: 0;
  overflow: hidden;
  margin-top: 0;
  transition: height 0.3s ease, margin-top 0.3s ease;
}
.map-wrap--visible {
  height: 400rpx;
  margin-top: 10rpx;
}

.map-content {
  width: 100%;
  height: 100%;
}

/* 内层 tab 由 custom-tabs 组件接管 */

/* 门店列表 */
.store-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  padding: 32rpx;
}
</style>
