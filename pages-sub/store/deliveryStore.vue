<template>
  <view class="flex-root">
    <custom-navbar title="选择门店" />
    <scroll-view scroll-y type="list" class="page-scroll">

      <!-- 收货地址 -->
      <view class="address-box px-md py-md bg-card">
        <view class="flex items-start gap-xs mb-sm" @click="editAddress">
          <uni-icons type="location-filled" size="14" color="#241DC2" />
          <text class="text-color-primary font-w900 text-base flex-1">{{ addressStore.currentAddress.addressName || '请选择收货地址' }}</text>
          <uni-icons type="right" size="12" color="#999" />
        </view>
        <text v-if="hasLogin" class="text-sm text-color-tertiary">
          {{ addressStore.currentAddress.consigneeName || userStore.userInfo?.nickName }}
          &ensp;
          {{ addressStore.currentAddress.mobile || userStore.userInfo?.mobile }}
        </text>
      </view>

      <!-- 门店列表 -->
      <view v-if="depotStore.depotList.length">
        <!-- 推荐门店 (第一个) -->
        <view v-if="depotStore.depotList[0]" class="section-wrap">
          <view class="section-title text-sm text-color-secondary px-md">推荐选择</view>
          <view class="store-item flex" @click="handleSelect(depotStore.depotList[0])">
            <image class="store-img" :src="imgPrefix + (depotStore.depotList[0].imageRespVos?.[0]?.image || 'wxaNew/tcjk_1.png')" mode="aspectFill" />
            <view class="store-info flex-1">
              <view class="store-head flex-between">
                <text class="store-name text-lg font-w900">{{ depotStore.depotList[0].name }}</text>
                <text class="store-distance text-sm text-color-tertiary">{{ formatDistance(depotStore.depotList[0].distance) }}</text>
              </view>
              <text class="store-address text-sm text-color-tertiary text-ellipsis">{{ depotStore.depotList[0].address }}</text>
              <view class="store-bottom flex-between">
                <view class="store-status flex items-start gap-xs">
                  <text class="status-tag">{{ depotStore.depotList[0].depotDurationStatus }}</text>
                  <text class="text-xs text-color-tertiary" v-if="depotStore.depotList[0].durationCount">
                    {{ depotStore.depotList[0].durationCount }}单 配送中
                  </text>
                </view>
                <text class="deliver-time text-sm text-color-tertiary">预计{{ depotStore.depotList[0].deliveriesTime }}</text>
              </view>
            </view>
          </view>
        </view>

        <!-- 可服务门店 (其余) -->
        <view v-if="depotStore.depotList.length > 1" class="section-wrap">
          <view class="section-title text-sm text-color-secondary px-md">可服务门店</view>
          <view v-for="item in depotStore.depotList.slice(1)" :key="item.id" class="store-item flex" @click="handleSelect(item)">
            <image class="store-img" :src="imgPrefix + (item.imageRespVos?.[0]?.image || 'wxaNew/tcjk_1.png')" mode="aspectFill" />
            <view class="store-info flex-1">
              <view class="store-head flex-between">
                <text class="store-name text-lg font-w900">{{ item.name }}</text>
                <text class="store-distance text-sm text-color-tertiary">{{ formatDistance(item.distance) }}</text>
              </view>
              <text class="store-address text-sm text-color-tertiary text-ellipsis">{{ item.address }}</text>
              <view class="store-bottom flex-between">
                <view class="store-status flex items-start gap-xs">
                  <text class="status-tag">{{ item.depotDurationStatus }}</text>
                  <text class="text-xs text-color-tertiary" v-if="item.durationCount">
                    {{ item.durationCount }}单 配送中
                  </text>
                </view>
                <text class="deliver-time text-sm text-color-tertiary">预计{{ item.deliveriesTime }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <empty-data v-else first-line="暂无可用门店" />

    </scroll-view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useAddressStore } from '@/store/address'
import { useDepotStore } from '@/store/depot'
import { useUserStore } from '@/store/user'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const addressStore = useAddressStore()
const depotStore = useDepotStore()
const userStore = useUserStore()

const hasLogin = computed(() => !!userStore.token)

// ====== 工具: 距离格式化 ======
const formatDistance = (distance) => {
  if (!distance || distance < 0) return ''
  if (distance < 1000) return `${Math.round(distance)}m`
  return `${(distance / 1000).toFixed(1)}km`
}

// ====== 编辑收货地址 ======
const editAddress = () => {
  uni.navigateTo({ url: '/pages-sub/user/address/selectAddress' })
}

// ====== 选择门店 → 存缓存 + 跳酒库 tab ======
const handleSelect = (store) => {
  depotStore.setChosenDelivery(store)
  uni.switchTab({ url: '/pages/wine/index' })
}

// ====== 生命周期 ======
onShow(async () => {
  await depotStore.fetchDepotList({
    lat: addressStore.currentAddress?.loginLat,
    lon: addressStore.currentAddress?.loginLon,
  })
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

/* 收货地址区 */
.address-box {
  margin-bottom: 10rpx;
}

/* section 标题 */
.section-wrap {
  background-color: var(--color-bg-card, #fff);
  margin-bottom: 10rpx;
}
.section-title {
  padding-top: 16rpx;
  padding-bottom: 8rpx;
}

/* 门店卡片 */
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
}
.store-distance {
  font-size: 24rpx;
  color: var(--color-text-tertiary, #999);
}
.store-address {
  font-size: 24rpx;
  margin-bottom: 10rpx;
}
.store-bottom {
  align-items: center;
}
.store-status {
  align-items: center;
}
.status-tag {
  font-size: 22rpx;
  padding: 2rpx 12rpx;
  border-radius: 8rpx;
  background-color: rgba(36, 29, 194, 0.1);
  color: var(--brand-primary, #241DC2);
}
.deliver-time {
  font-size: 24rpx;
  color: var(--color-text-tertiary, #999);
}
</style>
