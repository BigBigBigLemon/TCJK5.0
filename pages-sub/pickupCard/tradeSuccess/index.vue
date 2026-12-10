<template>
  <view class="flex-root">
    <custom-navbar title="交易完成" />
    <scroll-view scroll-y type="list" class="page-scroll">
      <view class="success-section flex-col-center">
        <image class="success-icon"
          :src="`${imgPrefix}wxa4.0/takeout/paysuccess/paysuccess-normal.png`" />
        <text class="success-title">交易完成</text>

        <view class="order-info">
          <text class="label">交易单号:</text>
          <text class="value">{{ pickupCardOrderCode }}</text>
        </view>
        <view class="order-info">
          <text class="label">实付金额:</text>
          <text class="price">{{ formatMoney(payableTotalAmount) }}</text>
        </view>

        <view class="btn-operation flex-center gap-md">
          <view class="btn-secondary" @click="goToOrderList">查看提货卡记录</view>
          <view class="btn-primary" @click="goToHome">回到首页</view>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { formatMoney } from '@/utils'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const pickupCardOrderCode = ref('')
const payableTotalAmount = ref(0)

onLoad((option) => {
  pickupCardOrderCode.value = option.pickupCardOrderCode || ''
  payableTotalAmount.value = Number(option.payableTotalAmount || 0)
})

const goToOrderList = () => {
  uni.redirectTo({ url: '/pages-sub/pickupCard/pickupCardRecord/pickupCardList' })
}

const goToHome = () => {
  uni.switchTab({ url: '/pages/home/index' })
}
</script>

<style scoped>
/* ===== 成功卡片 ===== */
.success-section {
  padding-top: 200rpx;
  background-color: #fff;
}

.success-icon {
  width: 220rpx;
  height: 220rpx;
  margin-bottom: 24rpx;
}

.success-title {
  font-size: 40rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 40rpx;
}

/* ===== 订单信息 ===== */
.order-info {
  display: flex;
  align-items: center;
  padding: 16rpx 0;
}

.order-info .label {
  margin-right: 20rpx;
  font-size: 28rpx;
  color: #666;
}

.order-info .value {
  font-size: 28rpx;
  color: #333;
}

.price {
  color: #241DC2;
  font-size: 50rpx;
  font-weight: 600;
}

/* ===== 操作按钮 ===== */
.btn-operation {
  margin-top: 60rpx;
}

.btn-secondary,
.btn-primary {
  width: 300rpx;
  height: 78rpx;
  border-radius: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  font-weight: 500;
}

.btn-secondary {
  color: #241DC2;
  border: 1rpx solid #241DC2;
}

.btn-primary {
  color: #fff;
  background-color: #241DC2;
}
</style>
