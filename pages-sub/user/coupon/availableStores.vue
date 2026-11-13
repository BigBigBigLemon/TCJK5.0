<template>
  <view class="root">
    <!-- 顶部城市选择 + 地图展开/收起 -->
    <view class="map-toggle">
      <view class="areaName" @click="openSettings" v-if="!locationPermission">
        请开启定位
        <uni-icons type="right" size="14" color="#000" />
      </view>
      <view class="areaName" v-else @click="showDialogArea = true">
        {{ areaName || '请选择' }}
        <uni-icons type="right" size="14" color="#000" />
      </view>
      <view @click="toggleMap">{{ mapExpanded ? '收起地图' : '展开地图' }}</view>
    </view>

    <!-- 地图组件 -->
    <view class="map-wrapper" :class="{ collapsed: !mapExpanded }">
      <TencentMap v-show="mapExpanded" :latitude="centerGCJ.lat" :longitude="centerGCJ.lng" :markers="markers"
        :show-location="true" @region-change="onRegionChange" />
    </view>

    <!-- 门店列表 -->
    <view v-if="storeList.length" class="storelist">
      <view class="storelist-child" v-for="item in storeList" :key="item.id">
        <view class="storelist-child-content">
          <view class="storelist-child-imgbox">
            <image class="storelist-child-img" :src="item.logoImageUrl" mode="aspectFill" lazy-load />
          </view>
          <view class="storelist-child-rightbox">
            <view class="header">
              <view class="name">{{ item.shopName }}</view>
              <view class="distance" v-if="locationPermission">{{ formatDistance(item.distance) }}</view>
            </view>
            <text class="address">{{ item.address }}</text>
            <view class="footer">
              <text class="time">{{ item.openTime }} - {{ item.closingTime }}</text>
              <view class="footer-actions">
                <image class="footer-icon" :src="`${imgPrefix}wxa4.0/other/icon-tel.png`" mode="aspectFill"
                  @click.stop="makePhoneCall(item.telephone)" />
                <image class="footer-icon" :src="`${imgPrefix}wxa4.0/other/icon-navigation.png`" mode="aspectFill"
                  @click.stop="openMapAPP(item)" />
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <empty-data v-if="!loading && !storeList.length" :imgUrl="`${imgPrefix}wxa4.0/noData3.png`" first-line="暂无门店" />

    <!-- 定位未开启提示 -->
    <view class="locationFiexd" @click="openSettings" v-if="!locationPermission">
      <view class="textLeft">
        <view class="text">定位服务未开启</view>
        <view class="text2">开启后才能定位附近门店，享受服务</view>
      </view>
      <view class="rightBtn">去开启</view>
    </view>

    <!-- 城市选择弹窗 -->
    <DialogArea :show="showDialogArea" useWashCarApi @update:show="showDialogArea = $event" @selectArea="selectArea" />
  </view>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useLocateStore } from '@/store/locate'
import { getThirdCouponShops } from '@/api/coupon'
import { toast, debounce } from '@/utils'
import { bd09ToGcj02 } from '@/utils/coord'
import TencentMap from '@/pages-sub/user/components/tencent-map/tencent-map.vue'
import DialogArea from '@/components/dialog-area/dialog-area.vue'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const locateStore = useLocateStore()

// ===== Pinia state 映射 =====
const locationPermission = computed(() => locateStore.locationPermission)
const bMapLocation = computed(() => locateStore.bMapLocation || { lat: '', lng: '' })

// ===== 状态 =====
const storeList = ref([])
const loading = ref(false)
const mapExpanded = ref(true)
const showDialogArea = ref(false)
const areaName = ref('')
const areaCode = ref('')
const mapCenter = ref({ lng: 0, lat: 0 })  // 当前地图中心 (gcj02)

// ===== 计算: 转换地图中心为 gcj02 =====
const centerGCJ = computed(() => {
  if (mapCenter.value.lng && mapCenter.value.lat) return mapCenter.value
  // 初始: 用定位坐标 (bd09→gcj02)
  const { lat, lng } = bMapLocation.value
  if (lat && lng) {
    const c = bd09ToGcj02(lng, lat)
    return { lng: c.lng, lat: c.lat }
  }
  return { lng: 112.56496, lat: 37.788308 }  // 默认太原
})

// ===== 地图 marker: 标记当前位置 =====
const markers = computed(() => {
  if (!centerGCJ.value.lat) return []
  return [{
    id: 1,
    width: 32,
    height: 32,
    latitude: centerGCJ.value.lat,
    longitude: centerGCJ.value.lng,
    iconPath: `${imgPrefix}wxa4.0/other/Location3.png`,
  }]
})

// ===== helpers =====

const formatDistance = (distance) => {
  if (distance == null) return ''
  if (distance > 1000) {
    const km = distance / 1000
    return Math.floor(km * 100) / 100 + 'km'
  }
  return distance + 'm'
}

// ===== 方法 =====
const toggleMap = () => {
  mapExpanded.value = !mapExpanded.value
}

const selectArea = (item) => {
  showDialogArea.value = false
  areaName.value = item.baiduName
  areaCode.value = item.id
  getStoreList()
}

const onRegionChange = (e) => {
  // tencent-map 回调: { phase, center, ... }
  if (e?.phase !== 'end') return
  const { longitude, latitude } = e.center || {}
  if (longitude && latitude) {
    mapCenter.value = { lng: longitude, lat: latitude }
    debouncedLoad()
  }
}

const debouncedLoad = debounce(() => getStoreList(), 500)

const getStoreList = async () => {
  loading.value = true
  uni.showLoading({ title: '加载中', mask: true })
  try {
    const res = await getThirdCouponShops({
      areaCode: areaCode.value,
      lon: mapCenter.value.lng,
      lat: mapCenter.value.lat,
    })
    storeList.value = res || []
  } catch (e) {
    console.error('[availableStores getStoreList]', e)
  } finally {
    loading.value = false
    uni.hideLoading()
  }
}

const openSettings = () => {
  uni.openSetting({
    success: async (res) => {
      if (res.authSetting?.['scope.userLocation']) {
        await locateStore.checkPermission()
        await locateStore.getLocation()
        // 更新地图中心
        const { lat, lng } = bMapLocation.value
        if (lat && lng) {
          const c = bd09ToGcj02(lng, lat)
          mapCenter.value = { lng: c.lng, lat: c.lat }
        }
        getStoreList()
      }
    },
  })
}

const makePhoneCall = (phoneNumber) => {
  if (!phoneNumber) return
  uni.makePhoneCall({ phoneNumber })
}

const openMapAPP = (item) => {
  if (!item.gcjCoordinate) return
  const [lng, lat] = item.gcjCoordinate.split(',')
  uni.openLocation({
    longitude: Number(lng),
    latitude: Number(lat),
    name: item.shopName,
    address: item.address,
  })
}

// ===== 生命周期 =====
onShow(async () => {
  // 如果已有定位坐标, 直接加载; 否则尝试获取
  const { lat, lng } = bMapLocation.value
  if (lat && lng) {
    const c = bd09ToGcj02(lng, lat)
    mapCenter.value = { lng: c.lng, lat: c.lat }
    getStoreList()
  } else if (locationPermission.value) {
    const loc = await locateStore.getLocation()
    if (loc) {
      mapCenter.value = { lng: loc.longitude, lat: loc.latitude }
      getStoreList()
    }
  }
})
</script>

<style scoped>
.root {
  padding-bottom: 32rpx;
  min-height: 100vh;
  background-color: #F5F5F5;
}

.map-toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 32rpx;
  height: 64rpx;
  background-color: #fff;
  font-size: 26rpx;
  color: #333;
}

.map-toggle .areaName {
  display: flex;
  align-items: center;
  gap: 4rpx;
  font-weight: 600;
  color: #000;
}

.map-wrapper {
  overflow: hidden;
  width: 100%;
  height: 400rpx;
  transition: height 0.3s ease;
}

.map-wrapper.collapsed {
  height: 0;
}

.storelist-child {
  background-color: #fff;
  border-radius: 12rpx;
  margin-top: 16rpx;
  padding: 32rpx;
}

.storelist-child-content {
  display: flex;
  align-items: center;
  margin-top: 8rpx;
}

.storelist-child-imgbox {
  flex-shrink: 0;
  width: 176rpx;
  height: 176rpx;
  background-color: #f5f5f5;
  border-radius: 8rpx;
  overflow: hidden;
}

.storelist-child-img {
  width: 100%;
  height: 100%;
}

.storelist-child-rightbox {
  flex: 1;
  margin-left: 24rpx;
  overflow: hidden;
}

.storelist-child-rightbox .header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.storelist-child-rightbox .header .name {
  flex: 1;
  font-size: 28rpx;
  font-weight: 500;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}

.storelist-child-rightbox .header .distance {
  margin-left: 20rpx;
  font-size: 20rpx;
}

.storelist-child-rightbox .address {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  line-clamp: 2;
  -webkit-line-clamp: 2;
  text-overflow: ellipsis;
  overflow: hidden;
  height: 72rpx;
  margin-top: 8rpx;
  font-size: 24rpx;
  color: #999;
  line-height: 36rpx;
}

.storelist-child-rightbox .footer {
  flex-shrink: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 40rpx;
  margin-top: 16rpx;
}

.storelist-child-rightbox .footer .time {
  font-size: 24rpx;
  color: #757575;
}

.footer-actions {
  display: flex;
  gap: 8rpx;
}

.footer-icon {
  width: 40rpx;
  height: 40rpx;
}

.locationFiexd {
  position: fixed;
  left: 32rpx;
  right: 32rpx;
  bottom: 42rpx;
  display: flex;
  align-items: center;
  padding: 24rpx 32rpx;
  border-radius: 12rpx;
  background: rgba(17, 17, 17, 0.80);
  box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.12);
}

.textLeft {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.textLeft .text {
  font-size: 28rpx;
  font-weight: 500;
  color: #fff;
}

.text2 {
  font-size: 24rpx;
  color: #fff;
  margin-top: 4rpx;
}

.rightBtn {
  flex-shrink: 0;
  margin-left: 24rpx;
  padding: 12rpx 32rpx;
  border-radius: 32rpx;
  background-color: #241DC2;
  color: #fff;
  font-size: 26rpx;
}
</style>
