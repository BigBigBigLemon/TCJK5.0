<template>
  <view class="bottom-btn" :class="{ 'bottom-btn--show': visible, 'bottom-btn--inline': inline }"
    @click="handleClick">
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
import { useLocateStore } from '@/store/locate'
import { TYPE, VIP_FAMILY } from '../constants'

const props = defineProps({
  visible: { type: Boolean, default: false },
  swiperVipType: { type: String, default: '' },
  isPlusUpgrade: { type: Boolean, default: false },
  locationPermission: { type: Boolean, default: false },
  inline: { type: Boolean, default: false },
})

const memberStore = useMemberStore()
const locate = useLocateStore()

// 统一判断当前业务模式, 避免两处重复 switch
// 返回: 'upgrade' | 'plus' | 'vip' | ''
const _btnMode = () => {
  if (props.isPlusUpgrade) return 'upgrade'
  if (props.swiperVipType === TYPE.PAID) return 'plus'
  if (VIP_FAMILY.includes(props.swiperVipType)) return 'vip'
  return ''
}

const vipPrice = computed(() => {
  const m = _btnMode()
  const src = m === 'upgrade' ? memberStore.plusUpgradePrice
            : m === 'plus' ? memberStore.plusCardPrice
            : memberStore.vipCardPrice
  return (src || 0) / 100
})

const vipPriceUnderline = computed(() => {
  const m = _btnMode()
  const src = m === 'upgrade' ? memberStore.plusUpgradePriceUnderline
            : m === 'plus' ? memberStore.plusCardPriceUnderline
            : memberStore.vipCardPriceUnderline
  return (src || 0) / 100
})

const openSettings = () => {
  // #ifdef MP-WEIXIN
  wx.openSetting({
    success: res => {
      locate.locationPermission = res.authSetting?.['scope.userLocation'] || false
      if (locate.locationPermission) { locate.getLocation(); uni.$emit('locationUpdated', true) }
    },
  })
  // #endif
}

const handleClick = () => {
  if (!props.locationPermission) {
    openSettings()
    return
  }
  if (props.inline) emit('confirm')
  else emit('open-popup')
}

const emit = defineEmits(['open-popup', 'confirm'])
</script>

<style scoped>
.bottom-btn {
  position: fixed;
  bottom: 24rpx;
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
