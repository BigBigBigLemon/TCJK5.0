<template>
  <view class="bottom-btn" :class="{ 'bottom-btn--show': visible, 'bottom-btn--inline': inline }"
    :style="{ backgroundImage: btnBgImage, color: btnTextColor }"
    @click="inline ? emit('confirm') : emit('open-popup')">
    <!-- 定位权限已开启 -->
    <view v-if="locationPermission" class="locationPermission flex-col-center">
      <view class="location-top text-xl font-bold">
        <text class="open-text" v-if="!isPlusUpgrade">立即开通</text>
        <text class="text-base font-bold">￥</text>
        <text class="price nf600">{{ vipPrice }}</text>
        <text> /年</text>
        <text class="open-text" v-if="isPlusUpgrade">立即升级</text>
      </view>
      <view class="location-bottom" v-if="vipPriceUnderline">
        <text>原价￥{{ vipPriceUnderline }} /年</text>
      </view>
    </view>
    <!-- 定位权限未开启 -->
    <view v-else class="noLocation flex-col-center">
      <view class="no-location-top text-xl font-bold">请开启定位</view>
      <view class="no-location-bottom">定位服务未授权/未开启</view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { useMemberStore } from '@/store/member'

const props = defineProps({
  visible: { type: Boolean, default: false },
  swiperVipType: { type: String, required: true },
  isPlusUpgrade: { type: Boolean, default: false },
  locationPermission: { type: Boolean, default: false },
  inline: { type: Boolean, default: false },
})

const memberStore = useMemberStore()

const vipPrice = computed(() => {
  if (props.isPlusUpgrade) return memberStore.plusUpgradePrice / 100
  switch (props.swiperVipType) {
    case 'PAID_MEMBER': return memberStore.plusCardPrice / 100
    case 'VIP_MEMBER':
    case 'FRANCHISEE_MEMBER': return memberStore.vipCardPrice / 100
    default: return 0
  }
})

const vipPriceUnderline = computed(() => {
  if (props.isPlusUpgrade) return memberStore.plusUpgradePriceUnderline / 100
  switch (props.swiperVipType) {
    case 'PAID_MEMBER': return memberStore.plusCardPriceUnderline / 100
    case 'VIP_MEMBER':
    case 'FRANCHISEE_MEMBER': return memberStore.vipCardPriceUnderline / 100
    default: return 0
  }
})

const btnBgImage = computed(() => {
  if (props.isPlusUpgrade) return 'url(/static/images/other/btn-vip.png)'
  switch (props.swiperVipType) {
    case 'PAID_MEMBER': return 'url(/static/images/other/btn-plus.png)'
    case 'VIP_MEMBER':
    case 'FRANCHISEE_MEMBER': return 'url(/static/images/other/btn-vip.png)'
    default: return 'url(/static/images/other/btn-plus.png)'
  }
})

const btnTextColor = computed(() => {
  if (props.isPlusUpgrade) return '#FFD293'
  switch (props.swiperVipType) {
    case 'PAID_MEMBER': return '#111'
    case 'VIP_MEMBER':
    case 'FRANCHISEE_MEMBER': return '#FFD293'
    default: return '#111'
  }
})


const emit = defineEmits(['open-popup', 'confirm'])
</script>

<style scoped>
.bottom-btn {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 702rpx;
  height: 120rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background-size: cover;
  filter: drop-shadow(0 4px 8px rgba(0, 0, 0, .3));
  z-index: 9;
  /* 默认隐藏态 */
  opacity: 0;
  transform: translateX(-50%) translateY(60rpx);
  pointer-events: none;
  transition: opacity 0.3s ease-out, transform 0.3s ease-out, background-image 0.3s ease-out;
}

.bottom-btn--show {
  /* 显示态 */
  opacity: 1;
  transform: translateX(-50%) translateY(0);
  pointer-events: auto;
}

/* 内联模式: 不 fixed, 放文档流 */
.bottom-btn--inline {
  position: relative;
  margin-top: 24rpx;
  filter: none;
}

.location-bottom {
  font-size: 18rpx;
  opacity: 0.7;
  text-decoration-line: line-through;
}

.no-location-bottom {
  font-size: 18rpx;
  opacity: 0.7;
}
.open-text {
  margin: 0 14rpx;
}
.price {
  font-size: 42rpx;
  font-weight: 600;
}
</style>
