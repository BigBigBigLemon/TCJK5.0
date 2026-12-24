<template>
  <!-- 门店活动区 (旧 .commonlist) -->
  <view class="commonlist">
    <view class="commonlist-child">
      <text class="list-label">促销活动</text>
      <view class="rightbox" @click="emit('openActivity')">
        <text class="st-ff581b" v-if="optionalPromotions.length">{{ promotionText }}</text>
        <text class="st-placeholder" v-else>暂无可用</text>
        <view class="st-arrow-right"></view>
      </view>
    </view>

    <view
      class="commonlist-child gift-row"
      v-if="hasStorePromotion && ['PURCHASE_GIFT', 'RAISE_PRICE_REDEMPTION'].includes(storePromotion.promotionType)"
    >
      <view class="flex-row">
        <text class="list-label">{{ storePromotion.promotionType === 'RAISE_PRICE_REDEMPTION' ? '选择换购' : '选择赠品' }}</text>
        <view class="rightbox" @click="handleStoreGiftClick">
          <text>{{ storeGiftText }}</text>
          <view class="st-arrow-right"></view>
        </view>
      </view>
      <view class="giftlist" v-if="showGiftPreview">
        <view class="gift-item" v-for="(gift, index) in giftPreviewList" :key="gift.productCode || index">
          <image class="gift-img" :src="imgPrefix + (gift.logo || 'wxaNew/tcjk_1.png')" mode="aspectFill"></image>
          <text class="gift-qty">X{{ gift.quantity }}</text>
        </view>
      </view>
    </view>

    <view class="commonlist-child">
      <text class="list-label">优惠券</text>
      <view class="rightbox" @click="emit('openCoupon')">
        <text class="st-ff581b" v-if="hasCoupon"> - ¥{{ formatMoney(discountCouponMoneyTotal) }}</text>
        <text class="st-ff581b" v-else-if="coupons.length">{{ couponCount }}张可用</text>
        <text class="st-placeholder" v-else>暂无可用</text>
        <view class="st-arrow-right"></view>
      </view>
    </view>

    <view class="commonlist-child">
      <text class="list-label">邀请码</text>
      <view class="rightbox">
        <input
          class="invite-input"
          :value="form.mallStoreOrder?.franchiser?.invt || ''"
          placeholder="选填：如有邀请码请填写"
          placeholder-style="color:#ccc"
          @input="emit('update:invt', $event.detail.value)"
          @blur="emit('blurInvt')"
        />
      </view>
    </view>
  </view>

  <!-- 订单活动区 (旧 .commonlist) -->
  <view class="commonlist">
    <view class="commonlist-child">
      <text class="list-label">订单活动</text>
      <view class="rightbox" @click="emit('openOrderActivity')">
        <text class="st-ff581b" v-if="orderPromotionGifts.length">
          {{ orderPromotionText || `${usableCount(orderPromotionGifts)}个可用` }}
        </text>
        <text class="st-placeholder" v-else>暂无可用</text>
        <view class="st-arrow-right"></view>
      </view>
    </view>

    <view class="commonlist-child gift-row" v-if="hasOrderPromotion">
      <view class="flex-row">
        <text class="list-label">选择赠品</text>
        <view class="rightbox" @click="handleOrderGiftClick">
          <text>{{ orderGiftText }}</text>
          <view class="st-arrow-right"></view>
        </view>
      </view>
      <view class="giftlist" v-if="orderGiftList.length && orderPromotion.giftType === 'PRODUCT'">
        <view class="gift-item" v-for="(gift, index) in orderGiftList" :key="gift.productCode || index">
          <image class="gift-img" :src="imgPrefix + (gift.logo || 'wxaNew/tcjk_1.png')" mode="aspectFill"></image>
          <text class="gift-qty">X{{ gift.quantity }}</text>
        </view>
      </view>
    </view>
  </view>

  <!-- 积分 (旧 .jifen) -->
  <view class="jifen commonlist-child" v-if="integralInfo">
    <text class="list-label">积分<view class="st-help"></view></text>
    <view class="rightbox rightbox--plain">
      <text class="integral-info" v-if="integralInfo.info">{{ integralInfo.info }}</text>
      <view
        class="st-checkbox integral-checkbox"
        :class="integralInfo.enable ? (integralChecked ? 'st-checkbox--checked' : '') : 'st-checkbox--disabled'"
        @click="handleIntegral"
      ></view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { formatMoney } from '@/utils'
import { usableCount } from '../helpers'

/** 营销与优惠体系 (复用旧项目 confirmOrder.css .commonlist / .jifen) */
const props = defineProps({
  settlementData: { type: Object, default: () => ({}) },
  form: { type: Object, default: () => ({}) },
  imgPrefix: { type: String, default: '' },
})
const emit = defineEmits([
  'openActivity', 'openOrderActivity', 'openGifts', 'openRaisePrice',
  'openOrderGifts', 'openCouponGifts', 'openCoupon', 'toggleIntegral',
  'update:invt', 'blurInvt',
])

const storeOrder = computed(() => props.settlementData?.storeOrder || {})
const storePromotion = computed(() => storeOrder.value?.promotion || {})
const optionalPromotions = computed(() => storeOrder.value?.optionalPromotions || [])
const coupons = computed(() => storeOrder.value?.coupons || [])
const orderPromotionGifts = computed(() => props.settlementData?.orderPromotionGifts || [])
const orderPromotion = computed(() => props.settlementData?.orderPromotion || {})
const integralInfo = computed(() => props.settlementData?.integralConsumePromotionInfo || null)

const promotionText = computed(() =>
  storePromotion.value?.name ||
  (optionalPromotions.value.length ? `${usableCount(optionalPromotions.value)}个可用` : '')
)
const hasStorePromotion = computed(() =>
  !!storePromotion.value?.name && String(storePromotion.value?.id) !== '-1'
)
const storeGiftList = computed(() =>
  storePromotion.value?.promotionType === 'RAISE_PRICE_REDEMPTION'
    ? (props.form?.mallStoreOrder?.raisePriceProducts || [])
    : (props.form?.mallStoreOrder?.selectedComplimentaryGifts || [])
)
const showGiftPreview = computed(() =>
  storeGiftList.value.length > 0 &&
  !['COUPON', 'MEMBER_POINT'].includes(storePromotion.value?.giftType)
)
const giftPreviewList = computed(() =>
  storePromotion.value?.promotionType === 'RAISE_PRICE_REDEMPTION'
    ? (props.form?.mallStoreOrder?.raisePriceProducts || [])
    : (props.form?.mallStoreOrder?.selectedComplimentaryGifts || [])
)

const storeGiftText = computed(() => {
  const gifts = storeGiftList.value
  if (!gifts.length) return '暂无赠品'
  if (storePromotion.value?.promotionType === 'PURCHASE_GIFT' && storePromotion.value?.giftType === 'COUPON') {
    return '赠送券礼包，点击后详见优惠券'
  }
  if (storePromotion.value?.promotionType === 'PURCHASE_GIFT' && storePromotion.value?.giftType === 'MEMBER_POINT') {
    return `+${gifts[0]?.giftIntegral || 0}积分`
  }
  return gifts[0]?.productName || gifts[0]?.giftName || '请选择'
})

const hasCoupon = computed(() => !!storeOrder.value?.coupon?.couponId)
const couponCount = computed(() => usableCount(coupons.value, 'couponId'))
const discountCouponMoneyTotal = computed(() => props.settlementData?.discountCouponMoneyTotal || 0)

const hasOrderPromotion = computed(() =>
  !!orderPromotion.value?.name && String(orderPromotion.value?.id) !== '-1'
)
const orderPromotionText = computed(() => orderPromotion.value?.name || '')
const orderGiftList = computed(() => props.settlementData?.orderSelectedComplimentaryGifts || [])
const orderGiftText = computed(() => {
  if (orderPromotion.value?.giftType === 'COUPON') return '赠送券礼包，点击后详见优惠券'
  const gifts = orderGiftList.value
  if (orderPromotion.value?.giftType === 'PRODUCT' && gifts.length) {
    return gifts[0]?.giftName || '请选择'
  }
  if (orderPromotion.value?.giftType === 'MEMBER_POINT' && gifts.length) {
    return `+${gifts[0]?.giftIntegral || 0}积分`
  }
  return '暂无可用'
})
const integralChecked = computed(() => !!props.form?.selectIntegralConsume)

const handleStoreGiftClick = () => {
  if (storePromotion.value?.promotionType === 'PURCHASE_GIFT' && storePromotion.value?.giftType === 'COUPON') {
    emit('openCouponGifts')
  } else if (storePromotion.value?.promotionType === 'RAISE_PRICE_REDEMPTION') {
    emit('openRaisePrice')
  } else {
    emit('openGifts')
  }
}

const handleOrderGiftClick = () => {
  if (orderPromotion.value?.giftType === 'COUPON') emit('openCouponGifts')
  else emit('openOrderGifts')
}

const handleIntegral = () => {
  if (integralInfo.value?.enable) emit('toggleIntegral', !integralChecked.value)
}
</script>

<style scoped>
.commonlist {
  position: relative;
  padding: 16rpx 32rpx;
  margin-top: 32rpx;
  background-color: #fff;
  border-radius: 12rpx;
  overflow: hidden;
}
.commonlist-child {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 68rpx;
}
.gift-row {
  display: block;
}
.flex-row {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.list-label {
  flex-shrink: 0;
  font-size: 24rpx;
  font-weight: 500;
  color: #111;
}
.rightbox {
  flex: 1;
  display: flex;
  align-items: center;
  position: relative;
  margin-left: 32rpx;
  overflow: hidden;
}
.rightbox--plain {
  justify-content: flex-end;
}
.rightbox text,
.invite-input {
  flex: 1;
  line-height: 68rpx;
  text-align: right;
  font-size: 24rpx;
  color: #111;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}
.giftlist {
  display: flex;
  flex-wrap: wrap;
  margin: 16rpx 0;
  gap: 24rpx;
}
.gift-item {
  display: flex;
  align-items: flex-end;
}
.gift-img {
  width: 144rpx;
  height: 144rpx;
  border-radius: 4rpx;
  background-color: #f6f6f6;
}
.gift-qty {
  margin-left: 8rpx;
  font-size: 24rpx;
  color: #999;
}
.jifen {
  position: relative;
  padding: 16rpx 32rpx;
  margin-top: 32rpx;
  background-color: #fff;
  border-radius: 12rpx;
  overflow: hidden;
}
.integral-info {
  flex: none !important;
  margin-right: 8rpx;
}
.integral-checkbox {
  margin-left: 8rpx;
}
</style>
