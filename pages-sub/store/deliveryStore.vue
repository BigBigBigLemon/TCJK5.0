<template>
  <view class="flex-root">
    <custom-navbar title="选择门店" />
    <scroll-view scroll-y type="list" class="page-scroll">

      <!-- 收货地址 -->
      <view class="address-box">
        <image class="address-bg absolute inset-0" :src="imgPrefix + 'wxa4.0/takeout/map-bgimg2.png'"
          mode="scaleToFill" />
        <view class="relative">
          <view class="flex-start gap-xs mb-sm">
            <uni-icons type="location-filled" size="14" color="#999" />
            <text class="text-sm text-color-tertiary">收货地址</text>
          </view>
          <view class="flex-start gap-xs mb-sm" @click="editAddress">
            <text class="text-color-primary font-w900 text-base">{{ addressStore.currentAddress.addressName || '请选择收货地址'
              }}</text>
            <uni-icons type="right" size="12" color="#999" />
          </view>
          <text v-if="hasLogin" class="text-sm text-color-tertiary">
            {{ addressStore.currentAddress.consigneeName || userStore.userInfo?.nickName }}
            &ensp;
            {{ addressStore.currentAddress.mobile || userStore.userInfo?.mobile }}
          </text>
        </view>
      </view>

      <!-- 门店列表 -->
      <view v-if="depotStore.depotList.length">
        <!-- 推荐门店 (第一个) -->
        <view v-if="depotStore.depotList[0]" class="section-wrap">
          <view class="section-title text-sm text-color-secondary px-md">推荐选择</view>
          <store-card :store="depotStore.depotList[0]" type="delivery" @click="handleSelect" />
        </view>

        <!-- 可服务门店 (其余) -->
        <view v-if="depotStore.depotList.length > 1" class="section-wrap">
          <view class="section-title text-sm text-color-secondary px-md">可服务门店</view>
          <store-card v-for="item in depotStore.depotList.slice(1)" :key="item.id" :store="item" type="delivery"
            @click="handleSelect" />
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
  }, false)  // 不更新 recommendDepot, 避免触发首页 fetchData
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
  position: relative;
  margin-bottom: 10rpx;
  height: 160rpx;
  padding: 32rpx;
}

.address-bg {
  width: 100%;
  height: 100%;
  z-index: -1;
}

/* section 标题 */
.section-wrap {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  padding:0 32rpx;
}

.section-title {
  padding-top: 16rpx;
  padding-bottom: 8rpx;
}
</style>
