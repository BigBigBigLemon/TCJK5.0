<template>
  <view class="flex-root">
    <custom-navbar title="选择门店" />
    <scroll-view scroll-y type="list" class="page-scroll">

      <!-- 搜索 + 地图切换 -->
      <view class="list-header px-md py-md bg-card">
        <input class="search-input" v-model="keyword" placeholder="搜索门店" confirm-type="search"
          placeholder-class="text-color-tertiary" @confirm="fetchStoreList" />
        <view class="map-toggle flex-start gap-xs mt-sm" @click="showMap = !showMap">
          <text class="text-color-secondary text-sm">{{ showMap ? '收起地图' : '显示地图' }}</text>
          <uni-icons :type="showMap ? 'up' : 'down'" size="12" color="#999" />
        </view>
      </view>

      <!-- 地图区域 -->
      <view v-if="showMap" class="map-box">
        <tencent-map
          v-if="mapMarkers.length"
          :latitude="userLat"
          :longitude="userLng"
          :scale="12"
          :markers="mapMarkers"
          coord-system="bd09"
          show-location
          @region-change="onRegionChange"
        />
      </view>

      <!-- 内层 tab: 附近门店 / 常去常买 -->
      <view class="inner-tab flex bg-card">
        <view class="tab-item" :class="{ active: innerTab === 'near' }" @click="innerTab = 'near'">
          <text>附近门店</text>
        </view>
        <view class="tab-item" :class="{ active: innerTab === 'buy' }" @click="innerTab = 'buy'">
          <text>常去常买</text>
        </view>
      </view>

      <!-- 门店列表 -->
      <view v-if="currentList.length" class="store-list">
        <view v-for="item in currentList" :key="item.id" class="store-item flex" @click="handleStoreTap(item)">
          <image class="store-img" :src="imgPrefix + (item.imageRespVos?.[0]?.image || 'wxaNew/tcjk_1.png')" mode="aspectFill" />
          <view class="store-info flex-1">
            <view class="store-head flex-between">
              <text class="store-name text-lg font-w900 text-color-primary">{{ item.name }}</text>
              <text class="store-distance text-sm text-color-secondary">{{ formatDistance(item.distance) }}</text>
            </view>
            <text class="store-address text-sm text-color-tertiary text-ellipsis">{{ item.address }}</text>
            <view class="store-bottom flex-between">
              <text class="store-time text-xs text-color-tertiary">
                {{ item.beginBusiness }}-{{ item.endBusiness }}
              </text>
              <view class="flex gap-md">
                <uni-icons type="phone" size="16" color="#111" @click.stop="makePhone(item.telPhone)" />
                <uni-icons type="location-filled" size="16" color="#111" @click.stop="openMap(item)" />
              </view>
            </view>
          </view>
        </view>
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

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const addressStore = useAddressStore()
const depotStore = useDepotStore()

// ====== 路由参数 ======
const mode = ref('browse')  // browse | select
const keyword = ref('')
const showMap = ref(true)
const innerTab = ref('near')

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

// ====== 工具: 距离格式化 ======
const formatDistance = (distance) => {
  if (!distance || distance < 0) return ''
  if (distance < 1000) return `${Math.round(distance)}m`
  return `${(distance / 1000).toFixed(1)}km`
}

// ====== 工具: 拨打电话 ======
const makePhone = (phone) => {
  if (!phone) return
  uni.makePhoneCall({ phoneNumber: phone })
}

// ====== 工具: 打开三方地图 ======
const openMap = (store) => {
  uni.openLocation({
    latitude: Number(store.depotLatitude),
    longitude: Number(store.depotLongitude),
    name: store.name,
    address: store.address,
  })
}

// ====== 门店点击: 根据 mode 分流 ======
const handleStoreTap = (store) => {
  if (mode.value === 'browse') {
    // 浏览模式 → 跳详情页
    uni.navigateTo({
      url: `/pages-sub/store/detail?storeData=${encodeURIComponent(JSON.stringify(store))}`,
    })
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

/* 搜索 + 地图切换 */
.list-header {
  background-color: var(--color-bg-card, #fff);
}
.search-input {
  width: 100%;
  height: 60rpx;
  padding: 0 24rpx;
  border-radius: 30rpx;
  background-color: rgba(0, 0, 0, 0.05);
  font-size: 28rpx;
  color: var(--color-text-primary, #111);
}
.map-toggle {
  margin-top: 16rpx;
}

/* 地图 */
.map-box {
  width: 100%;
  height: 400rpx;
  margin-top: 10rpx;
}

/* 内层 tab */
.inner-tab {
  height: 80rpx;
  align-items: center;
  background-color: var(--color-bg-card, #fff);
  margin-top: 10rpx;
}
.tab-item {
  flex: 1;
  justify-content: center;
  text-align: center;
}
.tab-item text {
  font-size: 30rpx;
  color: var(--color-text-tertiary, #999);
  position: relative;
}
.tab-item.active text {
  color: var(--brand-primary, #241DC2);
  font-weight: 600;
}

/* 门店列表 */
.store-list {
  background-color: var(--color-bg-card, #fff);
  margin-top: 10rpx;
}
.store-item {
  padding: 24rpx;
  border-bottom: 1rpx solid rgba(0, 0, 0, 0.05);
  gap: 20rpx;
}
.store-img {
  width: 160rpx;
  height: 120rpx;
  border-radius: 12rpx;
  flex-shrink: 0;
}
.store-info {
  min-width: 0;
}
.store-head {
  margin-bottom: 8rpx;
}
.store-name {
  font-size: 30rpx;
  font-weight: 600;
  color: var(--color-text-primary, #111);
}
.store-distance {
  font-size: 24rpx;
  color: var(--color-text-tertiary, #999);
}
.store-address {
  font-size: 24rpx;
  color: var(--color-text-tertiary, #999);
  margin-bottom: 8rpx;
}
.store-bottom {
  align-items: center;
}
.store-time {
  font-size: 22rpx;
  color: var(--color-text-tertiary, #999);
}
</style>
