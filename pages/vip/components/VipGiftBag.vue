<template>
  <view class="gift-bag">
    <!-- 开卡礼 -->
    <view class="welcome-gift-container" v-if="showWelcomeGift">
      <image class="welcome-gift-image" :src="welcomeGiftBanner" mode="widthFix"></image>
      <scroll-view class="welcome-gift-scroll" scroll-x :show-scrollbar="false">
        <image class="welcome-gift-item" v-for="item in welcomeGiftList" :key="item.couponId" :src="item.pic"
          mode="heightFix" />
      </scroll-view>
    </view>

    <!-- 会员月券包 -->
    <view class="vip-coupon-container" v-if="showMonthCoupons">
      <!-- 标题栏 -->
      <view class="title-box flex-between ">
        <text class="title text-color-primary font-w900">会员券包</text>
        <text class="desc text-color-tertiary text-sm">¥{{ giftBagTotalAmountYuan }}通用券！红白洋啤都能省！</text>
      </view>
      <view class="vip-coupon-content" :style="{ background: theme.contentBg }">
        <view class="receive-coupon">
          <view class="summary-label">券包总价</view>
          <view class="summary-price">
            <text class="price-symbol" :style="{ color: theme.priceColor }">￥</text>
            <text class="price-value num-font" :style="{ color: theme.priceColor }">{{ giftBagTotalAmountYuan }}</text>
          </view>
          <view class="receive-btn" :class="{ received: isCouponReceived }" :style="theme.btn" @click="$emit('receive')">
            {{ isCouponReceived ? '已领取' : '一键领取' }}
          </view>
        </view>
        <view class="swiper-container">
          <swiper class="coupon-swiper" acceleration next-margin="80rpx">
            <swiper-item v-for="(group, gi) in monthCouponGrouped" :key="gi" class="coupon-swiper-item-group">
              <view class="coupon-pair">
                <view v-for="item in group" :key="item.eventId" class="coupon-card">
                  <image class="coupon-card-bg" :src="theme.couponBg" mode="aspectFill" />
                  <!-- coupon-info 的 color 由 CSS 继承父 .coupon-card 背景对比决定, 不走内联 -->
                  <view class="coupon-info" :style="{ color: theme.couponText }">
                    <text class="coupon-name" max-lines="1" overflow="ellipsis">{{ item.typeName }}</text>
                    <view class="coupon-face">
                      <!-- 通用券 (非 DISCOUNT) -->
                      <template v-if="item.promotionTypeCode !== 'DISCOUNT'">
                        <text class="face-symbol">￥</text>
                        <text class="face-value num-font">{{ item.faceValue / 100 }}</text>
                      </template>
                      <!-- 折扣券 (DISCOUNT) -->
                      <template v-else>
                        <text class="face-value num-font">{{ item.faceValue * 10 }}</text>
                        <text class="face-symbol">折</text>
                      </template>
                    </view>
                    <text class="coupon-condition">{{ item.conditionMoney || '' }}</text>
                  </view>
                </view>
              </view>
            </swiper-item>

          </swiper>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { useMemberStore } from '@/store/member'
import { TYPE, VIP_FAMILY } from '../constants'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const memberStore = useMemberStore()

const props = defineProps({
  swiperVipType: { type: String, default: TYPE.NORMAL },
  userVipType: { type: String, default: TYPE.NORMAL },
})

defineEmits(['receive'])

// 主题 —— 一个 computed 搞定 (只用 VIP_FAMILY 合并等价分支, 不建 config 表)
const theme = computed(() => {
  const isVip = VIP_FAMILY.includes(props.swiperVipType)
  const isSvip = props.swiperVipType === TYPE.SVIP
  const base = `${imgPrefix}wxa4.0/vip/`

  let contentBg, priceColor, couponText, couponBg, btn
  if (isSvip) {
    contentBg = 'linear-gradient(113.94deg, #E2E0FC 23.48%, #C4CFF6 56.16%, #FBF2E0 81.59%)'
    priceColor = '#111'
    couponText = '#C4CFF6'
    couponBg = `${base}subtract3.png`
    btn = { background: '#020C1D', color: '#C4CFF6' }
  } else if (isVip) {
    contentBg = 'linear-gradient(179deg, #FFECD3 0.93%, #FFFAF3 99.92%)'
    priceColor = '#111'
    couponText = '#FFD293'
    couponBg = `${base}subtract2.png`
    btn = { background: 'linear-gradient(0deg, rgba(24,22,22,0.20) 0%, rgba(24,22,22,0.20) 100%), linear-gradient(92deg, #FAEEDC 3.93%, rgba(255,242,224,0.75) 100%)', color: 'rgba(17,17,17,0.50)' }
  } else {
    // NORMAL / PAID
    contentBg = 'linear-gradient(179deg, #E9F0FF 0.93%, #FBFBFB 99.92%)'
    priceColor = '#241DC2'
    couponText = '#111'
    couponBg = `${base}subtract.png`
    btn = { background: 'linear-gradient(92deg, #8A85E8 3.93%, #7C76F3 100%)', color: '#fff' }
  }
  return { contentBg, priceColor, couponText, couponBg, btn }
})

// ============ 数据源 (与主题无关) ============
const plusCardInfo = computed(() => memberStore.plusCardInfo)
const vipCardInfo = computed(() => memberStore.vipCardInfo)

const welcomeGiftBanner = computed(() => {
  if (props.swiperVipType === TYPE.PAID) return `${imgPrefix}wxa4.0/vip/vipGift2.png`
  if (VIP_FAMILY.includes(props.swiperVipType)) return `${imgPrefix}wxa4.0/vip/vipGift3.png`
  return ''
})

const welcomeGiftList = computed(() => {
  if (props.swiperVipType === TYPE.PAID) return plusCardInfo.value?.couponList || []
  if (VIP_FAMILY.includes(props.swiperVipType)) return vipCardInfo.value?.couponList || []
  return []
})
const showWelcomeGift = computed(() => {
  const st = props.swiperVipType
  const ut = props.userVipType
  if (!welcomeGiftList.value.length) return false
  if (st === TYPE.PAID && ut !== TYPE.PAID) return true
  if (VIP_FAMILY.includes(st) && (ut === TYPE.NORMAL || ut === TYPE.PAID)) return true
  return false
})

const monthCouponList = computed(() => memberStore.monthCouponList)
const monthCouponGrouped = computed(() =>
  Array.from({ length: Math.ceil(monthCouponList.value.length / 2) }, (_, i) =>
    monthCouponList.value.slice(i * 2, i * 2 + 2)
  )
)
const giftBagTotalAmountYuan = computed(() => (memberStore.giftBagTotalAmount / 100).toFixed(0))
const isCouponReceived = computed(() => memberStore.isCouponReceived)
const hasMonthCoupons = computed(() => memberStore.hasMonthCoupons)
// 用户会员类型与当前 swiper 卡片类型匹配才展示月券包 (VIP/FRANCHISEE 视为同类)
const isMatchingLevel = computed(() =>
  props.userVipType === props.swiperVipType
  || (VIP_FAMILY.includes(props.userVipType) && VIP_FAMILY.includes(props.swiperVipType))
)
const showMonthCoupons = computed(() => hasMonthCoupons.value && isMatchingLevel.value)
</script>

<style scoped>
.gift-bag {
  margin: 0 32rpx;
  box-sizing: border-box;
}

/* ===== 开卡礼 ===== */
.welcome-gift-container {
  display: flex;
  flex-direction: column;
}
.welcome-gift-image {
  display: block;
  width: 100%;
  height: auto;
  border-radius: 10rpx 10rpx 0 0;
}

.welcome-gift-scroll {
  height: 400rpx;
  white-space: nowrap;
  padding: 24rpx;
  box-sizing: border-box;
  background-color: #fff;
  font-size: 0;
  border-radius: 0 0 10rpx 10rpx;
}

.welcome-gift-item {
  display: inline-block;
  flex-shrink: 0;
  height: 352rpx;
  width: auto;
  margin-right: 16rpx;
}
.welcome-gift-item:last-child { margin-right: 0; }

/* ===== 会员券包 ===== */
.title-box {
  height: 92rpx;
}

.vip-coupon-content {
  display: flex;
  border-radius: 12rpx;
  padding: 24rpx 0;
}

.receive-coupon {
  margin: 0 16rpx 0 32rpx;
}

.summary-label {
  color: #5c6177;
  font-size: 22rpx;
  text-align: center;
}

.summary-price {
  display: flex;
  justify-content: center;
  align-items: start;
}

.price-symbol {
  padding-top: 14rpx;
  font-size: 26rpx;
  font-weight: 600;
}

.price-value {
  font-size: 56rpx;
  font-weight: 700;
}

.receive-btn {
  width: 126rpx;
  height: 48rpx;
  border-radius: 24rpx 24rpx 4px 24rpx;
  text-align: center;
  line-height: 48rpx;
  font-size: 20rpx;
}

.swiper-container {
  flex: 1;
}

.coupon-swiper {
  height: 164rpx;
}

.coupon-swiper-item-group {
  display: flex;
  align-items: center;
  height: 100%;
}

.coupon-pair {
  padding: 16rpx 8rpx;
  display: flex;
  gap: 26rpx;
  width: 100%;
}

.coupon-card {
  width: 196rpx;
  height: 164rpx;
  padding: 10rpx;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

.coupon-card-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
}

.coupon-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  box-sizing: border-box;
}

.coupon-name {
  font-size: 24rpx;
  font-weight: 500;
  line-height: 36rpx;
  text-align: center;
  width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.coupon-face {
  text-align: center;
}

.face-symbol {
  display: inline-block;
  padding-left: 6rpx;
  font-weight: 600;
  font-size: 24rpx
}

.face-value {
  display: inline-block;
  font-size: 48rpx;
}

.coupon-condition {
  height: 36rpx;
  line-height: 36rpx;
  font-size: 20rpx;
  text-align: center;
}
</style>
