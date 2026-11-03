<template>
  <view class="card" :style="{ backgroundImage: `url(${cardBg})` }">
    <swiper class="card-swiper" :current="current" previous-margin="76rpx" next-margin="76rpx" @change="onSwiperChange">
      <swiper-item v-for="(item, idx) in equityListWithBg" :key="idx">
        <view class="card-swiper-item" :class="{ 'card-swiper-item-active': idx === current }"
          :style="{ backgroundImage: `url(${item.itemBg})` }">
          <view class="tag flex-start" :style="{ color: item.tagInfo.textColor, background: item.tagInfo.bg }">
            <image v-if="item.tagInfo.showLock && item.tagInfo.lockIcon" class="lock-icon"
              :src="`${imgPrefix}${item.tagInfo.lockIcon}`" mode="widthFix"></image>
            <text class="text">{{ item.tagInfo.label }}</text>
          </view>
          <image class="vip-logo" :src="item.logoSrc" mode="heightFix" />
        </view>
        <view class="swiper-bottom flex-between" :class="{ 'card-swiper-item-active': idx === current }"
          :style="{ background: item.bottomColor, color: item.bottomTextColor }">
          <view class="text-left">
            {{ item.validityDesc || '' }}
          </view>
          <view class="text-right flex items-center gap-xs">
            立即开通 <uni-icons type="right" :color="item.bottomTextColor" size="14" />
          </view>
        </view>
      </swiper-item>
    </swiper>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { useUserStore } from '@/store/user'

const props = defineProps({
  current: { type: Number, required: true },
  imgPrefix: { type: String, required: true },
  equityList: { type: Array, default: () => [] },
  vipType: { type: String, default: 'NORMAL_MEMBER' }
})

const emit = defineEmits(['update:current'])
const userStore = useUserStore()

const VIP_CARD_CONFIG = {
  NORMAL_MEMBER: { outerBg: 'wxa4.0/vip/vipBg.png', itemBg: 'wxa4.0/vip/vip.png', bottomColor: '#241DC2', bottomTextColor: '#fff', logo: 'wxa4.0/other/tclog.png' },
  PAID_MEMBER: { outerBg: 'wxa4.0/vip/plusBg.png', itemBg: 'wxa4.0/vip/vipPlus.png', bottomColor: '#FFD01C', bottomTextColor: '#000', logo: 'wxa4.0/other/pluslog.png' },
  VIP_MEMBER: { outerBg: 'wxa4.0/vip/svipBg.png', itemBg: 'wxa4.0/vip/svip.png', bottomColor: '#333', bottomTextColor: '#FFD293', logo: 'wxa4.0/other/viplog.png' },
  FRANCHISEE_MEMBER: { outerBg: 'wxa4.0/vip/svipBg.png', itemBg: 'wxa4.0/vip/svip.png', bottomColor: '#333', bottomTextColor: '#FFD293', logo: 'wxa4.0/other/viplog.png' },
  SVIP_MEMBER: { outerBg: 'wxa4.0/vip/svipBg.png', itemBg: 'wxa4.0/vip/ssvip.png', bottomColor: '#020C1D', bottomTextColor: '#C4CFF6', logo: 'wxa4.0/other/sviplog.png' },
}
const DEFAULT_CARD = VIP_CARD_CONFIG.NORMAL_MEMBER
const getCardConfig = (type) => VIP_CARD_CONFIG[type] || DEFAULT_CARD

const TAG_STYLE_CONFIG = {
  NORMAL_MEMBER: { textColor: '#265EF9', bg: '#EFF4FE', lockIcon: null },
  PAID_MEMBER: { textColor: '#265EF9', bg: '#EFF4FE', lockIcon: 'wxa4.0/other/lock3.png' },
  VIP_MEMBER: { textColor: '#493420', bg: '#E0CAB4', lockIcon: 'wxa4.0/other/lock2.png' },
  FRANCHISEE_MEMBER: { textColor: '#493420', bg: '#E0CAB4', lockIcon: 'wxa4.0/other/lock2.png' },
  SVIP_MEMBER: { textColor: '#050A11', bg: 'linear-gradient(113.94deg, #E2E0FC 23.48%, #C4CFF6 56.16%, #FBF2E0 81.59%)', lockIcon: null },
}
const DEFAULT_TAG = TAG_STYLE_CONFIG.NORMAL_MEMBER
const getTagStyle = (type) => TAG_STYLE_CONFIG[type] || DEFAULT_TAG

const cardBg = computed(() => {
  const cfg = getCardConfig(props.equityList[props.current]?.type)
  return `${props.imgPrefix}${cfg.outerBg}`
})
const getTagInfo = (item) => {
  const style = getTagStyle(item?.type)
  let label, showLock
  if (item?.discountTitleVo?.memberExpire === true) { label = '已过期'; showLock = true }
  else if (props.vipType == item?.type) { label = '当前等级'; showLock = false }
  else { label = '待开通'; showLock = true }
  return { label, showLock: showLock && !!style.lockIcon, lockIcon: style.lockIcon, textColor: style.textColor, bg: style.bg }
}

const equityListWithBg = computed(() => {
  return props.equityList.map(item => {
    const cfg = getCardConfig(item?.type)
    return { ...item, itemBg: `${props.imgPrefix}${cfg.itemBg}`, bottomColor: cfg.bottomColor, bottomTextColor: cfg.bottomTextColor, logoSrc: `${props.imgPrefix}${cfg.logo}`, tagInfo: getTagInfo(item) }
  })
})

const onSwiperChange = (e) => { emit('update:current', e.detail.current) }

</script>

<style scoped>
.card {
  height: 566rpx;
  position: relative;
  transition: background-image 0.3s ease-in-out;
}

.card-swiper {
  position: relative;
  height: 430rpx;
  top: 200rpx;
}

.card-swiper-item {
  transition: all 0.05s ease;
  transform: scale(0.9);
  height: 368rpx;
  padding: 40rpx 57rpx;
  box-sizing: border-box;
  border-radius: 20%;
  background-size: 100% 100%;
  background-repeat: no-repeat;
}

.card-swiper-item-active {
  transform: scale(1);
  border-radius: 0;
}

.swiper-bottom.card-swiper-item-active {
  height: 64rpx;
  opacity: 1;
}

.card-swiper-item .vip-logo {
  height: 48rpx;
  margin-top: 24rpx;
}

.tag {
  width: fit-content;
  padding: 4rpx 16rpx;
  border-radius: 4rpx 16rpx 4rpx 16rpx;
}

.tag .text {
  font-size: 20rpx;
}

.lock-icon {
  width: 24rpx;
  height: 24rpx;
  margin-right: 8rpx;
}

.swiper-bottom {
  opacity: 0;
  height: 0rpx;
  transition: height 0.1s ease-in-out;
  padding: 0 40rpx 0 56rpx;
  border-radius: 0 0 12rpx 12rpx;
}
.swiper-bottom .text-left {
  font-size: 20rpx;
  line-height: 40rpx;
}
.swiper-bottom .text-right {
  font-size: 20rpx;
  line-height: 40rpx;
}

</style>
