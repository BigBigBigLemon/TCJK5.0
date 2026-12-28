<template>
  <view v-if="!store.isReOrder && !store.isPickupCard" class="toptab">
    <view class="tab-container">
      <view class="tab-bg" :class="store.isPickup ? 'tab-bg--pickup' : 'tab-bg--delivery'"></view>
      <view class="tab-item" :class="{ 'tab-item--active': !store.isPickup }" @click="store.switchDeliveryTypeAction(DELIVER_TYPE.STORE)">
        <text class="tab-label">{{ store.deliveryTabLabel }}</text>
        <view v-if="!store.isPickup" class="tab-mark tab-mark--left"></view>
      </view>
      <view class="tab-item" :class="{ 'tab-item--active': store.isPickup }" @click="store.switchDeliveryTypeAction(DELIVER_TYPE.USER)">
        <text class="tab-label">门店自取</text>
        <view v-if="store.isPickup" class="tab-mark tab-mark--right"></view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { useSettlementStore } from '@/store'
import { DELIVER_TYPE } from '../helpers'

/** 配送方式切换 Tab (复用旧项目 confirmOrder.css .toptab 视觉; 重新下单/提货卡不展示) */
const store = useSettlementStore()
</script>

<style scoped>
.toptab {
  padding: 0;
}
.tab-container {
  position: relative;
  display: flex;
  border-radius: 38rpx 38rpx 0 0;
  overflow: hidden;
  background-color: #f5f5f5;
}
.tab-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 80%;
  height: 100%;
  background-image: url('https://tcjk-dev.oss-cn-beijing.aliyuncs.com/wxa4.0/other/switch-bg.png');
  background-position: center;
  background-size: 100% 100%;
  transition: transform 0.3s ease;
  z-index: 1;
}
.tab-bg--delivery {
  transform: translateX(-30%);
}
.tab-bg--pickup {
  transform: translateX(54%);
}
.tab-item {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100rpx;
  position: relative;
  z-index: 2;
}
.tab-label {
  font-size: 28rpx;
  color: #575757;
  font-weight: 500;
}
.tab-item--active .tab-label {
  color: #241dc2;
  font-weight: 900;
}
.tab-mark {
  position: absolute;
  top: 52rpx;
  width: 36rpx;
  height: 20rpx;
  background-image: url('/static/images/other/item-bg-icon.png');
  background-size: 36rpx 20rpx;
  z-index: 0;
}
.tab-mark--left {
  left: 208rpx;
}
.tab-mark--right {
  right: 208rpx;
}
</style>
