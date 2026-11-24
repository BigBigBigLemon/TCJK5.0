<template>
  <view class="bottom-btn" :class="{ 'bottom-btn--show': visible, 'bottom-btn--inline': inline, 'bottom-btn--plus': isPlusBtn }"
    @click="handleClick">
    <!-- 定位权限已开启 -->
    <view v-if="locationPermission" class="locationPermission flex-col-center">
      <view class="location-top text-xl font-w900 flex-start">
        <text class="open-text" v-if="isRenew">立即续费</text>
        <text class="open-text" v-else-if="isPlusUpgrade">立即升级</text>
        <text class="open-text" v-else>立即开通</text>
        <text class="text-base font-w900">￥</text>
        <text class="price num-font">{{ vipPrice }}</text>
        <text> /年</text>
      </view>
      <view class="location-bottom" v-if="vipPriceUnderline">
        <text>原价￥{{ vipPriceUnderline }} /年</text>
      </view>
    </view>
    <!-- 定位权限未开启 -->
    <view v-else class="noLocation flex-col-center">
      <view class="no-location-top text-xl font-w900">请开启定位</view>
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
  isRenew: { type: Boolean, default: false },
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

// PLUS 开通/续费场景 → 黑字 + btn-plus.png; 其余 VIP/SVIP/升级VIP → 金字 + btn-vip.png
// 排除 PAID 用户升级 VIP (isPlusUpgrade=true 且非续费) 的场景
const isPlusBtn = computed(() => {
  if (props.swiperVipType !== TYPE.PAID) return false
  // PAID 用户点 BottomBtn 升级 VIP → 金色
  if (props.isPlusUpgrade && !props.isRenew) return false
  return true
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
  /*
    Skyline 兼容:
    - 居中用 left + right + margin:0 auto, 完全不依赖 transform 居中
    - filter: drop-shadow Skyline 不支持, 去掉
    - transform 只写一次, transition 只写一次
  */
  position: fixed;
  bottom: 24rpx;
  left: 32rpx;
  right: 32rpx;
  width: 680rpx;
  height: 120rpx;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  background-size: cover;
  z-index: 9;
  /* 默认隐藏态 */
  opacity: 0;
  transform: translateY(60rpx);
  pointer-events: none;
  transition: opacity 0.5s ease-out, transform 0.5s ease-out, background-image 0.5s ease-out;
  /* 默认 VIP/SVIP 主题: 金字 + btn-vip.png */
  background-image: url(/static/images/other/btn-vip.png);
  background-size: 100% 100%;
  color: #FFD293;
}

/* PLUS 开通/续费场景: 黑字 + btn-plus.png */
.bottom-btn--plus {
  background-image: url(/static/images/other/btn-plus.png);
  color: #111;
}

.bottom-btn--show {
  opacity: 1;
  transform: translateY(0);
  pointer-events: auto;
}

/* 内联模式: 不 fixed, 放文档流 */
.bottom-btn--inline {
  position: relative;
  left: auto;
  right: auto;
  width: 702rpx;
  margin-top: 24rpx;
}

.location-bottom {
  font-size: 18rpx;
  opacity: 0.7;
  text-decoration: line-through;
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
