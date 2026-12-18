<template>
  <view class="card">
    <image class="card-outer-bg" :src="cardBg" mode="aspectFill" />
    <swiper class="card-swiper" :current="current" previous-margin="76rpx" next-margin="76rpx" @change="onSwiperChange">
      <swiper-item v-for="(item, idx) in equityListWithBg" :key="idx">
        <view class="card-swiper-item" :class="{ 'card-swiper-item-active': idx === current }">
          <image class="card-bg-img" :src="item.itemBg" mode="aspectFill" />
          <view class="tag" :style="{ color: item.tagInfo.textColor, background: item.tagInfo.bg }">
            <image v-if="item.tagInfo.showLock && item.tagInfo.lockIcon" class="lock-icon"
              :src="`${imgPrefix}${item.tagInfo.lockIcon}`" mode="widthFix"></image>
            <text class="text">{{ item.tagInfo.label }}</text>
          </view>
          <image class="vip-logo" :src="item.logoSrc" mode="heightFix" />
          <!-- 省钱描述 -->
          <view class="saving-desc" v-if="item.discountTitleVo">
            <view class="flex-start text-sm text-color-tertiary">
              <image class="coin" :src="coinSrc" mode="aspectFill" />
              <text>已为您省下</text>
            </view>
            <view class="discount-row" :style="{ color: item.bottomThemeColor }">
              <text class="discount-symbol font-w700">¥</text>
              <text class="discount-amount font-w900 num-font">{{ item.discountTitleVo.discountMoney }}</text>
              <view class="discount-btn font-w700" :style="{ borderColor: item.bottomThemeColor }" @click="onDiscountDetail(item)">查看每单节省明细</view>
            </view>
          </view>
        </view>
        <view class="swiper-bottom flex-between" :class="{ 'card-swiper-item-active': idx === current }"
          :style="{ background: item.bottomColor, color: item.bottomTextColor }">
          <view class="text-left" v-if="item.validityDesc">
            {{ item.discountTitleJson.discountTitle }}
          </view>
          <view v-if="!item.hideCta" class="text-right flex gap-xs font-w700" :style="{ color: item.bottomThemeColor }"
            @click="onCtaClick">
            {{ item.ctaText }} <uni-icons type="right" :color="item.bottomThemeColor" size="14" />
          </view>
        </view>
      </swiper-item>
    </swiper>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { TYPE, VIP_FAMILY } from '../constants'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX

const props = defineProps({
  current: { type: Number, required: true },
  equityList: { type: Array, default: () => [] },
  vipType: { type: String, default: 'NORMAL_MEMBER' }
})

const emit = defineEmits(['update:current', 'card-cta-click'])

// 只有 active 卡片的 swiper-bottom 有高度 (opacity:1, height:64rpx),
// 所以在 active 项上绑定 click 即可, 点到的就是当前展示卡
const onCtaClick = () => {
  const activeCard = props.equityList[props.current]
  emit('card-cta-click', activeCard?.type)
}

// "查看每单节省明细" → 省钱明细页
const onDiscountDetail = (item) => {
  const memberExpire = item?.discountTitleVo?.memberExpire || false
  uni.navigateTo({
    url: `/pages-sub/vip/savingDetails?memberType=${props.vipType}&memberExpire=${memberExpire}`,
  })
}

const VIP_CARD_CONFIG = {
  [TYPE.NORMAL]: { outerBg: 'wxa4.0/vip/vipBg.png', itemBg: 'wxa4.0/vip/vip.png', coin: 'wxa4.0/other/coin.png', bottomColor: '#241DC2', bottomTextColor: '#fff', bottomThemeColor: '#265EF9', logo: 'wxa4.0/other/tclog.png' },
  [TYPE.PAID]: { outerBg: 'wxa4.0/vip/plusBg.png', itemBg: 'wxa4.0/vip/vipPlus.png', coin: 'wxa4.0/other/coin.png', bottomColor: '#FFD01C', bottomTextColor: '#000', bottomThemeColor: '#241DC2', logo: 'wxa4.0/other/pluslog.png' },
  [TYPE.VIP]: { outerBg: 'wxa4.0/vip/svipBg.png', itemBg: 'wxa4.0/vip/svip.png', coin: 'wxa4.0/other/vip_coin.png', bottomColor: '#333', bottomTextColor: '#FFD293', bottomThemeColor: '#FFD293', logo: 'wxa4.0/other/viplog.png' },
  [TYPE.FRANCHISEE]: { outerBg: 'wxa4.0/vip/svipBg.png', itemBg: 'wxa4.0/vip/svip.png', coin: 'wxa4.0/other/vip_coin.png', bottomColor: '#333', bottomTextColor: '#FFD293', bottomThemeColor: '#FFD293', logo: 'wxa4.0/other/viplog.png' },
  [TYPE.SVIP]: { outerBg: 'wxa4.0/vip/svipBg.png', itemBg: 'wxa4.0/vip/ssvip.png', coin: 'wxa4.0/other/svip_coin.png', bottomColor: '#020C1D', bottomTextColor: '#C4CFF6', bottomThemeColor: '#C4CFF6', logo: 'wxa4.0/other/sviplog.png' },
}
const DEFAULT_CARD = VIP_CARD_CONFIG[TYPE.NORMAL]
const getCardConfig = (type) => VIP_CARD_CONFIG[type] || DEFAULT_CARD

const TAG_STYLE_CONFIG = {
  [TYPE.NORMAL]: { textColor: '#265EF9', bg: '#EFF4FE', lockIcon: null },
  [TYPE.PAID]: { textColor: '#265EF9', bg: '#EFF4FE', lockIcon: 'wxa4.0/other/lock3.png' },
  [TYPE.VIP]: { textColor: '#493420', bg: '#E0CAB4', lockIcon: 'wxa4.0/other/lock2.png' },
  [TYPE.FRANCHISEE]: { textColor: '#493420', bg: '#E0CAB4', lockIcon: 'wxa4.0/other/lock2.png' },
  [TYPE.SVIP]: { textColor: '#050A11', bg: 'linear-gradient(113.94deg, #E2E0FC 23.48%, #C4CFF6 56.16%, #FBF2E0 81.59%)', lockIcon: null },
}
const DEFAULT_TAG = TAG_STYLE_CONFIG[TYPE.NORMAL]
const getTagStyle = (type) => TAG_STYLE_CONFIG[type] || DEFAULT_TAG

const cardBg = computed(() => {
  const cfg = getCardConfig(props.equityList[props.current]?.type)
  return `${imgPrefix}${cfg.outerBg}`
})
const coinSrc = computed(() => {
  const cfg = getCardConfig(props.equityList[props.current]?.type)
  return `${imgPrefix}${cfg.coin}`
})
// 当前等级判断（tag 标签和底部 CTA 文字共用）
const isCurrentLevel = (item) =>
  props.vipType === item?.type || (VIP_FAMILY.includes(props.vipType) && VIP_FAMILY.includes(item?.type))

const getTagInfo = (item) => {
  const style = getTagStyle(item?.type)
  let label, showLock
  if (item?.discountTitleVo?.memberExpire === true) { label = '已过期'; showLock = true }
  else if (isCurrentLevel(item)) { label = '当前等级'; showLock = false }
  else { label = '待开通'; showLock = true }
  return { label, showLock: showLock && !!style.lockIcon, lockIcon: style.lockIcon, textColor: style.textColor, bg: style.bg }
}

const equityListWithBg = computed(() => {
  return props.equityList.map(item => {
    const cfg = getCardConfig(item?.type)
    const current = isCurrentLevel(item)
    // CTA 文字展示条件: 卡片自身 type 不是 NORMAL 和 SVIP (这两种卡本身无开通/续费入口)
    const hideCta = item?.type === TYPE.NORMAL || item?.type === TYPE.SVIP
    return {
      ...item,
      itemBg: `${imgPrefix}${cfg.itemBg}`,
      bottomColor: cfg.bottomColor,
      bottomTextColor: cfg.bottomTextColor,
      bottomThemeColor: cfg.bottomThemeColor,
      logoSrc: `${imgPrefix}${cfg.logo}`,
      tagInfo: getTagInfo(item),
      ctaText: current ? '立即续费' : '立即开通',
      hideCta,
    }
  })
})

const onSwiperChange = (e) => { emit('update:current', e.detail.current) }

</script>

<style scoped>
.card {
  height: 566rpx;
  position: relative;
  margin-bottom: 80rpx;
}

/* 外层背景图用 image 组件, 平台级缓存 */
.card-outer-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
}

.card-swiper {
  position: relative;
  height: 430rpx;
  top: 200rpx;
  z-index: 1;
}

/* swiper-item 默认垂直排列两个 child: card-swiper-item + swiper-bottom */
.swiper-item {
  display: flex;
  flex-direction: column;
}

/* 卡片主体 —— position: relative + transform 创建 stacking context */
.card-swiper-item {
  position: relative;
  transform: scale(0.9);
  transition: transform 0.1s ease;
  height: 368rpx;
  padding: 40rpx 57rpx;
  box-sizing: border-box;
  border-radius: 20%;
  overflow: hidden;
}

/* 卡片背景 image —— 铺到底层 (positioned 父元素内 z-index 生效) */
.card-bg-img {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
}

/* 卡片前景层 —— tag / logo 默认 z-index:auto 已高于背景, 加显式 isolation 确保 */
.card-swiper-item .tag,
.card-swiper-item .vip-logo {
  position: relative;
  z-index: 1;
}

.card-swiper-item-active {
  transform: scale(1);
  border-radius: 0;
}

.tag {
  display: flex;
  width: fit-content;
  align-items: center;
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

.card-swiper-item .vip-logo {
  height: 48rpx;
  margin-top: 24rpx;
}

.swiper-bottom {
  position: relative;
  z-index: 2;
  opacity: 0;
  height: 0;
  transition: opacity 0.1s ease-in-out;
  padding: 0 40rpx 0 56rpx;
  border-radius: 0 0 12rpx 12rpx;
}

.swiper-bottom.card-swiper-item-active {
  opacity: 1;
  height: 64rpx;
}

.swiper-bottom .text-left {
  flex: 1;
  font-size: 20rpx;
  line-height: 40rpx;
}

.swiper-bottom .text-right {
  flex: 1;
  justify-content: flex-end;
  font-size: 20rpx;
  line-height: 40rpx;
}

/* 省钱描述 */
.saving-desc {
  margin-top: 52rpx;
  font-size: 26rpx;
}
.coin {
  width: 24rpx;
  height: 24rpx;
  margin-right: 8rpx;
}

/* Skyline: text 组件不支持 margin/padding 盒模型, 用 view 容器 + flex gap */
.discount-row {
  display: flex;
  align-items: center;
}

.discount-symbol {
  font-size: 24rpx;
  transform: translateY(9rpx);
}

.discount-amount {
  font-size: 46rpx;
  margin-left: 10rpx;
}

.discount-btn {
  border: 1rpx solid #241DC2;
  border-radius: 32rpx 32rpx 6rpx 32rpx;
  padding: 8rpx 16rpx;
  font-size: 22rpx;
  /* color: #241DC2; */
  margin-left: auto;
}
</style>
