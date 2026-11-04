<template>
  <view class="gift-bag">
    <!-- 开卡礼 -->
    <view class="welcome-gift-container" v-if="hasWelcomeGift">
      <image class="welcome-gift-image" :src="welcomeGiftBanner" mode="widthFix"></image>
      <scroll-view class="welcome-gift-scroll" scroll-x :show-scrollbar="false">
        <image class="welcome-gift-item" v-for="item in welcomeGiftList" :key="item.couponId" :src="item.pic"
          mode="heightFix" />
      </scroll-view>
    </view>

    <!-- 会员月券包 -->
    <view class="vip-coupon-container" v-if="hasMonthCoupons">
      <!-- 标题栏 -->
      <view class="title-box flex-between items-center">
        <text class="title text-primary font-bold">会员券包</text>
        <text class="desc text-tertiary text-sm">¥{{ giftBagTotalAmountYuan }}通用券！红白洋啤都能省！</text>
      </view>
      <view class="vip-coupon-content">
        <view class="receive-coupon">
          <view class="summary-label">券包总价</view>
          <view class="summary-price">
            <text class="price-symbol">￥</text>
            <text class="price-value nf600">{{ giftBagTotalAmountYuan }}</text>
          </view>
          <view class="receive-btn" :class="{ received: isCouponReceived }" @click="$emit('receive')">
            {{ isCouponReceived ? '已领取' : '一键领取' }}
          </view>
        </view>
        <view class="swiper-container">
          <swiper class="coupon-swiper" acceleration next-margin="80rpx">
            <swiper-item v-for="(group, gi) in monthCouponGrouped" :key="gi" class="coupon-swiper-item-group">
              <view class="coupon-pair">
                <view v-for="item in group" :key="item.eventId" class="coupon-card"
                  :style="{ backgroundImage: `url(${imgPrefix}wxa4.0/vip/subtract.png)` }">
                  <view class="coupon-info">
                    <text class="coupon-name">{{ item.typeName }}</text>
                    <view class="coupon-face">
                      <!-- 通用券 (非 DISCOUNT) -->
                      <template v-if="item.promotionTypeCode !== 'DISCOUNT'">
                        <text class="face-symbol">￥</text>
                        <text class="face-value nf600">{{ item.faceValue / 100 }}</text>
                      </template>
                      <!-- 折扣券 (DISCOUNT) -->
                      <template v-else>
                        <text class="face-value nf600">{{ item.faceValue * 10 }}</text>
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

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const memberStore = useMemberStore()

// 开卡礼: 根据 swiperVipType 选数据源
const plusCardInfo = computed(() => memberStore.plusCardInfo)
const vipCardInfo = computed(() => memberStore.vipCardInfo)

// 头部banner: 按会员类型切图
const welcomeGiftBanner = computed(() => {
  switch (props.swiperVipType) {
    case 'PAID_MEMBER': return `${imgPrefix}wxa4.0/vip/vipGift2.png`
    case 'VIP_MEMBER':
    case 'FRANCHISEE_MEMBER': return `${imgPrefix}wxa4.0/vip/vipGift3.png`
    default: return ''
  }
})

// 券列表: 按会员类型切数据源
const welcomeGiftList = computed(() => {
  switch (props.swiperVipType) {
    case 'PAID_MEMBER': return plusCardInfo.value?.couponList || []
    case 'VIP_MEMBER':
    case 'FRANCHISEE_MEMBER': return vipCardInfo.value?.couponList || []
    default: return []
  }
})
const hasWelcomeGift = computed(() => welcomeGiftList.value.length > 0)

// 会员月券包: 从 memberStore 取
const monthCouponList = computed(() => memberStore.monthCouponList)
// 每两项一组, 每个 swiper-item 展示两张券
const monthCouponGrouped = computed(() => {
  const list = monthCouponList.value
  // const groups = []
  // for (let i = 0; i < list.length; i += 2) {
  //   groups.push(list.slice(i, i + 2))
  // }
  return Array.from({ length: Math.ceil(list.length / 2) }, (_, i) =>
    list.slice(i * 2, i * 2 + 2)
  )
})
const giftBagTotalAmount = computed(() => memberStore.giftBagTotalAmount)
const giftBagTotalAmountYuan = computed(() => (giftBagTotalAmount.value / 100).toFixed(0))
const isCouponReceived = computed(() => memberStore.isCouponReceived)
const hasMonthCoupons = computed(() => memberStore.hasMonthCoupons)

const props = defineProps({
  imgPrefix: { type: String, required: true },
  swiperVipType: { type: String, default: 'NORMAL_MEMBER' },
})

defineEmits(['receive'])
</script>

<style scoped>
.gift-bag {
  margin: 0 32rpx;
  box-sizing: border-box;
}

/* ===== 开卡礼 ===== */
.welcome-gift-image {
  display: block;
  width: 100%;
  height: auto;
  border-radius: 10rpx 10rpx 0 0;
}

.welcome-gift-scroll {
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
}

/* ===== 会员券包 ===== */
.title-box {
  height: 92rpx;
}

.vip-coupon-content {
  display: flex;
  background: linear-gradient(179deg, #E9F0FF 0.93%, #FBFBFB 99.92%);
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
  color: #241DC2;
  font-size: 26rpx;
  font-weight: 600;
}

.price-value {
  color: #241DC2;
  font-size: 56rpx;
  font-weight: 700;
}

.receive-btn {
  width: 126rpx;
  height: 48rpx;
  border-radius: 24rpx 24rpx 4px 24rpx;
  background: #241DC2;
  text-align: center;
  line-height: 48rpx;
  color: #FFD01D;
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
  gap: 16rpx;
  width: 100%;
}

.coupon-card {
  width: 196rpx;
  height: 164rpx;
  background-size: auto 100%;
  background-repeat: no-repeat;
  padding: 10rpx;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
}

.coupon-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  box-sizing: border-box;
}

.coupon-name {
  color: #111;
  font-size: 24rpx;
  font-weight: 500;
  line-height: 36rpx;
  text-align: center;
  display: -webkit-box;
  line-clamp: 1;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

.coupon-face {
  text-align: center;
}

.face-symbol {
  padding-left: 6rpx;
  font-weight: 600;
  font-size: 24rpx
}

.face-value {
  color: #111;
  font-size: 48rpx;
}

.coupon-condition {
  color: #111;
  height: 36rpx;
  line-height: 36rpx;
  font-size: 20rpx;
  text-align: center;
}
</style>
