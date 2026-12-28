<template>
  <view class="paybox">
    <view class="paybox-leftbox" @click="emit('showDiscount')">
      <text class="paybox-total">合计：<text class="paybox-amount"><text class="paybox-yen">￥</text>{{ formatMoney(store.settlementData?.payableTotalAmount || 0) }}</text></text>
      <view class="cost-detail">
        <text class="cost-detail-text">共优惠：<text class="cost-detail-discount">¥{{ formatMoney(store.settlementData?.discountMoneyTotal || 0) }}</text></text>
        <view class="lookdetail">
          <text>查看明细</text>
          <uni-icons type="up" size="12" color="#241DC2"></uni-icons>
        </view>
      </view>
    </view>
    <view class="paybox-btn" :class="{ 'paybox-btn--disabled': paying }" @click="emit('pay')"></view>
  </view>
</template>

<script setup>
import { useSettlementStore } from '@/store'
import { formatMoney } from '@/utils'

/** 底部结算栏 (复用旧项目 .paybox + immediately-pay.png; Skyline flex 子项) */
defineProps({ paying: { type: Boolean, default: false } })
const emit = defineEmits(['showDiscount', 'pay'])
const store = useSettlementStore()
</script>

<style scoped>
.paybox {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 16rpx 32rpx;
  /* padding-bottom: max(16px, env(safe-area-inset-bottom)); */
  background-color: #fff;
  box-shadow: 0 -10rpx 40rpx 0 rgba(31, 40, 51, 0.05);
  box-sizing: border-box;
}
.paybox-leftbox {
  display: flex;
  flex-direction: column;
  justify-content: center;
  height: 120rpx;
}
.paybox-total {
  display: flex;
  align-items: center;
  height: 40rpx;
  font-size: 24rpx;
  font-weight: 500;
  color: #241dc2;
}
.paybox-amount {
  font-size: 40rpx;
  font-weight: 600;
  color: #241dc2;
}
.paybox-yen {
  margin-right: 4rpx;
  font-size: 24rpx;
  font-weight: 700;
}
.cost-detail {
  display: flex;
  align-items: center;
  height: 30rpx;
  margin-top: 6rpx;
}
.cost-detail-text {
  display: flex;
  align-items: center;
  height: 30rpx;
  font-size: 20rpx;
  color: #666;
}
.cost-detail-discount {
  height: 30rpx;
  font-size: 24rpx;
  font-weight: 600;
  color: #ff581b;
}
.lookdetail {
  display: flex;
  align-items: center;
  padding: 10rpx;
  font-weight: 500;
  font-size: 20rpx;
  color: #241dc2;
}
.paybox-btn {
  width: 192rpx;
  height: 88rpx;
  background-image: url('https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/takeout/immediately-pay.png');
  background-position: center;
  background-size: 100%;
}
.paybox-btn--disabled {
  opacity: 0.6;
}
</style>
