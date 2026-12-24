<template>
  <half-sheet v-model:show="visible" :title="''" :show-close="false" max-height="85vh">
    <view class="st-popup-close" @click="visible = false">
      <uni-icons type="closeempty" size="36" color="#111"></uni-icons>
    </view>
    <text class="st-popup-title">优惠明细</text>

    <scroll-view scroll-y type="list" class="count">
      <view class="countchild">
        <text class="count-label">商品总额</text>
        <view class="count-rightbox">
          <text class="count-price"><text class="count-yen">￥</text>{{ formatMoney(data.normalTotalAmount) }}</text>
        </view>
      </view>

      <view class="countchild" @click="showBreakdown = !showBreakdown">
        <text class="count-label">优惠金额</text>
        <view class="count-rightbox">
          <text class="count-minus st-ff581b">-</text>
          <text class="count-price st-ff581b"><text class="count-yen">￥</text>{{ formatMoney(data.discountMoneyTotal) }}</text>
          <view :class="showBreakdown ? 'st-arrow-price-top' : 'st-arrow-price-bottom'"></view>
        </view>
      </view>

      <template v-if="showBreakdown">
        <view class="countchild">
          <text class="count-label count-label--disable">优惠券</text>
          <view class="count-rightbox">
            <text class="count-minus st-ff581b">-</text>
            <text class="count-price st-ff581b"><text class="count-yen">￥</text>{{ formatMoney(data.discountCouponMoneyTotal) }}</text>
          </view>
        </view>
        <view class="countchild">
          <text class="count-label count-label--disable">会员折扣</text>
          <view class="count-rightbox">
            <text class="count-minus st-ff581b">-</text>
            <text class="count-price st-ff581b"><text class="count-yen">￥</text>{{ formatMoney(data.discountPriceMoneyTotal) }}</text>
          </view>
        </view>
        <view class="countchild">
          <text class="count-label count-label--disable">优惠活动</text>
          <view class="count-rightbox">
            <text class="count-minus st-ff581b">-</text>
            <text class="count-price st-ff581b"><text class="count-yen">￥</text>{{ formatMoney(data.discountPromotionMoneyTotal) }}</text>
          </view>
        </view>
      </template>

      <view class="countchild">
        <text class="count-label">积分</text>
        <view class="count-rightbox">
          <text class="count-minus st-ff581b">-</text>
          <text class="count-price st-ff581b"><text class="count-yen">￥</text>{{ formatMoney(integralDiscount) }}</text>
        </view>
      </view>
      <view class="countchild">
        <text class="count-label">包装费<view class="st-help"></view></text>
        <view class="count-rightbox">
          <text class="count-price"><text class="count-yen">￥</text>{{ formatMoney(data.packingFee) }}</text>
        </view>
      </view>
      <view class="countchild" v-if="!store.isPickup">
        <text class="count-label">配送费<view class="st-help"></view></text>
        <view class="count-rightbox">
          <text class="delivery-fee-tips" v-if="data.actualDeliveryFee">已减免配送费</text>
          <text class="actual-delivery-fee" v-if="data.actualDeliveryFee">¥{{ formatMoney(data.actualDeliveryFee) }}</text>
          <text class="count-price"><text class="count-yen">￥</text>{{ formatMoney(data.deliveryFee) }}</text>
        </view>
      </view>

      <view class="counttotal">
        <text class="counttotal-discount">共优惠：<text class="counttotal-discount-num st-ff581b"><text class="count-yen">￥</text>{{ formatMoney(data.discountMoneyTotal) }}</text></text>
        <text class="counttotal-payable">合计<text class="counttotal-payable-num"><text class="counttotal-payable-yen">￥</text>{{ formatMoney(data.payableTotalAmount) }}</text></text>
      </view>
    </scroll-view>
  </half-sheet>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useSettlementStore } from '@/store'
import { formatMoney } from '@/utils'

/** 优惠明细弹层 (复用旧 DialogDiscount 视觉) */
const props = defineProps({ show: { type: Boolean, default: false } })
const emit = defineEmits(['update:show'])
const store = useSettlementStore()
const visible = computed({
  get: () => props.show,
  set: (val) => emit('update:show', val),
})
const data = computed(() => store.settlementData || {})
const showBreakdown = ref(false)
const integralDiscount = computed(() => data.value.integralConsumePromotionInfo?.discountIntegralConsume || 0)
</script>

<style scoped>
.count {
  padding: 16rpx 32rpx 32rpx;
  margin-top: 32rpx;
}
.countchild {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  min-height: 68rpx;
}
.count-label {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  font-size: 24rpx;
  font-weight: 500;
  color: #111;
}
.count-label--disable {
  color: #757575;
}
.count-rightbox {
  flex: 1;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  margin-left: 32rpx;
  overflow: hidden;
}
.count-minus {
  margin-right: 4rpx;
  font-size: 28rpx;
  font-weight: 700;
}
.count-price {
  line-height: 68rpx;
  font-size: 32rpx;
  font-weight: 600;
  color: #241dc2;
}
.count-yen {
  margin-right: 2rpx;
  font-size: 20rpx;
  font-weight: 700;
}
.delivery-fee-tips {
  font-size: 22rpx;
  color: #ff573e;
}
.actual-delivery-fee {
  display: inline-block;
  padding: 0 10rpx;
  font-size: 22rpx;
  color: #999;
  text-decoration: line-through;
}
.counttotal {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  border-top: 2rpx dotted #ccc;
  padding-top: 32rpx;
  margin-top: 16rpx;
}
.counttotal-discount {
  margin-left: 32rpx;
  line-height: 40rpx;
  font-size: 24rpx;
  font-weight: 500;
  color: #111;
}
.counttotal-discount-num {
  font-size: 32rpx;
  font-weight: 600;
}
.counttotal-payable {
  margin-left: 32rpx;
  line-height: 40rpx;
  font-size: 24rpx;
  font-weight: 500;
  color: #111;
}
.counttotal-payable-num {
  margin-left: 16rpx;
  font-size: 40rpx;
  font-weight: 600;
}
.counttotal-payable-yen {
  margin-right: 2rpx;
  font-size: 24rpx;
  font-weight: 700;
}
</style>
