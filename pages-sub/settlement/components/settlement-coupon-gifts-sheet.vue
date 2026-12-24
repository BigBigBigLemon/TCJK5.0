<template>
  <half-sheet v-model:show="visible" :title="''" :show-close="false" max-height="80vh">
    <view class="st-popup-close" @click="visible = false">
      <uni-icons type="closeempty" size="36" color="#111"></uni-icons>
    </view>
    <text class="st-popup-title">优惠券</text>
    <text class="st-max-buy-tip">以下为券礼包中赠送的优惠券</text>

    <scroll-view scroll-y type="list" class="st-dialog-scroll">
      <view class="gift-coupon-item" v-for="(item, index) in list" :key="item.couponId || index">
        <view class="st-coupon-moneybox">
          <text class="st-coupon-money" v-if="item.promotionTypeCode === 'MONEY_OFF'">
            <text class="st-coupon-yen">¥</text>{{ formatMoney(item.faceValue) }}
          </text>
          <text class="st-coupon-money" v-else-if="item.promotionTypeCode === 'DISCOUNT'">
            {{ Number(item.faceValue || 0) * 10 }}<text class="st-coupon-fold">折</text>
          </text>
        </view>
        <view class="gift-coupon-right">
          <text class="gift-coupon-name">{{ item.promotionTypeName }} | {{ item.typeName }}</text>
        </view>
      </view>
      <empty-data v-if="!list.length" first-line="暂无赠送优惠券" />
    </scroll-view>

    <view class="st-btn-view">
      <view class="st-btn" @click="visible = false">确定</view>
    </view>
  </half-sheet>
</template>

<script setup>
import { computed } from 'vue'
import { formatMoney } from '@/utils'

/** 券礼包只读展示弹层 (复用旧 DialogCouponGifts 视觉) */
const props = defineProps({
  show: { type: Boolean, default: false },
  list: { type: Array, default: () => [] },
})
const emit = defineEmits(['update:show'])
const visible = computed({
  get: () => props.show,
  set: (val) => emit('update:show', val),
})
</script>

<style scoped>
.gift-coupon-item {
  display: flex;
  position: relative;
  height: 148rpx;
  margin-top: 24rpx;
}
.gift-coupon-right {
  flex: 1;
  margin-left: 24rpx;
  overflow: hidden;
}
.gift-coupon-name {
  display: block;
  margin-top: 13rpx;
  font-size: 24rpx;
  font-weight: 500;
  color: #111;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}
</style>
