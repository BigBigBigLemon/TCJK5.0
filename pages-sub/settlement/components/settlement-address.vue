<template>
  <view class="userbox" :class="{ 'userbox--readonly': store.isReOrder }">
    <view class="userbox-icon"></view>

    <!-- 自取: 门店 + 会员信息 -->
    <template v-if="store.isPickup && !store.isReOrder">
      <view class="userbox-top" v-if="!store.locationPermission" @click="emit('openSettings')">
        <text class="userbox-address">请开启定位信息</text>
        <view class="st-arrow-right5"></view>
      </view>
      <view class="userbox-top" v-else @click="navigate('/pages-sub/store/list?mode=select')">
        <text class="userbox-address">{{ store.storeData?.name }}</text>
        <view class="st-arrow-right5"></view>
      </view>
      <text class="userbox-bottom" v-if="!store.noChoosedDepot">{{ userStore.userInfo?.nickName }}&nbsp;{{ userStore.userInfo?.mobile }}</text>
    </template>

    <!-- 外送: 选择地址 / 展示地址 / 重新下单只读 -->
    <template v-else>
      <view class="userbox-top" @click="handleSelectAddress">
        <template v-if="(store.noChoosedAddress || !displayAddress) && !store.isReOrder">
          <text class="userbox-address">请选择配送地址</text>
          <view class="st-arrow-right5"></view>
        </template>
        <template v-else>
          <text v-if="store.getAddressInfo?.labelName" class="userbox-label">{{ store.getAddressInfo.labelName }}</text>
          <text class="userbox-address">{{ displayAddress }}</text>
          <view v-if="!store.isReOrder" class="st-arrow-right5"></view>
        </template>
      </view>
      <text class="userbox-bottom" v-if="!store.noChoosedAddress || store.isReOrder">
        {{ store.consigneeName }}&nbsp;{{ store.consigneeMobile }}
      </text>
    </template>

    <!-- 详细地址 (地图/定位地址需补充门牌号) -->
    <view class="detailaddress" v-if="!store.isPickup && !store.getAddressInfo?.id && !store.isReOrder">
      <text class="detailaddress-label">详细地址</text>
      <view class="detailaddress-content">
        <input
          class="detailaddress-input"
          v-model="store.form.address"
          :placeholder-style="`color:${store.inputFocus ? 'red' : '#ccc'}`"
          :focus="store.inputFocus"
          placeholder="请输入详细地址"
          @focus="store.inputFocus = true"
          @blur="store.inputFocus = false"
        />
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { useSettlementStore, useUserStore } from '@/store'
import { navigate } from '@/utils'
import { formatAddressFull } from '../helpers'

/** 地址与门店信息展示区 (复用旧项目 confirmOrder.css .userbox / .detailaddress) */
const store = useSettlementStore()
const userStore = useUserStore()
const emit = defineEmits(['selectAddress', 'openSettings'])
const displayAddress = computed(() => formatAddressFull(store.getAddressInfo?.addressName))

const handleSelectAddress = () => {
  if (!store.isReOrder) emit('selectAddress')
}
</script>

<style scoped>
.userbox {
  position: relative;
  z-index: 1;
  padding-left: 152rpx;
  height: 136rpx;
}
.userbox--readonly {
  opacity: 0.6;
}
.userbox-icon {
  position: absolute;
  top: 0;
  left: 0;
  width: 112rpx;
  height: 112rpx;
  margin-right: 40rpx;
  background-image: url('https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/takeout/confirmOrder/electric-car.png');
  background-position: center;
  background-size: cover;
}
.userbox-top {
  display: flex;
  align-items: center;
  height: 54rpx;
}
.userbox-label {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 12rpx;
  margin-right: 12rpx;
  height: 32rpx;
  border: 1rpx solid #757575;
  font-size: 20rpx;
  color: #757575;
  border-radius: 24rpx 12rpx 2rpx 24rpx;
}
.userbox-address {
  flex: 1;
  font-size: 36rpx;
  font-weight: 500;
  color: #111;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}
.userbox-bottom {
  display: block;
  margin-top: 16rpx;
  line-height: 42rpx;
  font-size: 28rpx;
  color: #757575;
}
.detailaddress {
  display: flex;
  align-items: center;
  position: relative;
  z-index: 1;
  height: 42rpx;
  margin-top: 24rpx;
}
.detailaddress-label {
  flex-shrink: 0;
  font-size: 28rpx;
  font-weight: 500;
  color: #757575;
}
.detailaddress-content {
  flex: 1;
  display: flex;
  align-items: center;
  height: 100%;
  margin-left: 16rpx;
  overflow: hidden;
}
.detailaddress-input {
  flex: 1;
  height: 42rpx;
  font-size: 28rpx;
  font-weight: 500;
  color: #111;
}
</style>
