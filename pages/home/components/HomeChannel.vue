<template>
  <!-- Channel: 商品频道, 多 tab + 两列瀑布流 -->
  <view class="cg-channel" v-if="tabs.length">
    <!-- tab 横滑 -->
    <scroll-view scroll-x class="cg-channel__tabs w-full box-border" scroll-with-animation
      :scroll-into-view="'nav' + currentTab" :show-scrollbar="false">
      <view v-for="(tab, i) in tabs" :key="i" :id="'nav' + i"
        class="cg-channel__tab text-center font-w500 transition-colors" :class="{ active: currentTab === i }"
        @tap="switchTab(i)">
        {{ tab.firstTitle }}
        <view class="cg-channel__active-bg"></view>
      </view>
    </scroll-view>

    <swiper class="cg-channel__swiper w-full" :current="currentTab" @change="onSwiperChange"
      :style="{ height: swiperHeight + 'px' }">
      <swiper-item v-for="(_, ci) in tabs" :key="ci">
        <view :id="'cg-channel-' + ci" class="cg-channel__grid flex">
          <!-- 左列 -->
          <view class="cg-channel__col flex-1 flex-col">
            <template v-for="(item, idx) in masonryMap[ci]?.left" :key="'l' + idx">
              <view v-if="item.Type === 'goods'" class="cg-channel__card overflow-hidden" @click="goDetail(item)">
                <image class="cg-channel__card-img" :src="item.logo ? imgPrefix + item.logo : ''" mode="widthFix"
                  lazy-load />
                <text class="cg-channel__card-title text-clamp-2 text-color-primary" max-lines="2"
                  overflow="ellipsis">{{ item.name }}</text>
                <view class="cg-channel__price-row flex items-baseline">
                  <view class="cg-channel__card-price text-color-brand text-xl font-w900 num-font">
                    <text class="cg-channel__card-yuan text-xs font-w900 num-font">￥</text>{{
                      formatMoney(item.normalFinalTPrice) }}
                  </view>
                  <view v-if="item.normalFinalPrice > item.normalFinalTPrice"
                    class="cg-channel__card-original text-xs text-color-tertiary num-font">
                    <text>￥{{ formatMoney(item.normalFinalPrice) }}</text>
                  </view>
                </view>
                <member-price :item="item" />
              </view>
              <view v-else-if="item.Type === 'advs'" class="cg-channel__card cg-channel__card--adv"
                @click="goAdv(item)">
                <image v-if="item.Advcon?.[0]?.Pic" class="cg-channel__adv-img" :src="item.Advcon[0].Pic"
                  mode="widthFix" lazy-load />
              </view>
            </template>
          </view>
          <!-- 右列 -->
          <view class="cg-channel__col flex-1 flex-col">
            <template v-for="(item, idx) in masonryMap[ci]?.right" :key="'r' + idx">
              <view v-if="item.Type === 'goods'" class="cg-channel__card overflow-hidden" @click="goDetail(item)">
                <image class="cg-channel__card-img" :src="item.logo ? imgPrefix + item.logo : ''" mode="widthFix"
                  lazy-load />
                <text class="cg-channel__card-title text-clamp-2 text-color-primary" max-lines="2"
                  overflow="ellipsis">{{ item.name }}</text>
                <view class="cg-channel__price-row flex items-baseline">
                  <view class="cg-channel__card-price text-color-brand text-xl font-w900 num-font">
                    <text class="cg-channel__card-yuan text-xs font-w900">￥</text>{{
                      formatMoney(item.normalFinalTPrice) }}
                  </view>
                  <view v-if="item.normalFinalPrice > item.normalFinalTPrice"
                    class="cg-channel__card-original text-xs text-color-tertiary num-font">
                    <text>￥{{ formatMoney(item.normalFinalPrice) }}</text>
                  </view>
                </view>
                <member-price :item="item" />
              </view>
              <view v-else-if="item.Type === 'advs'" class="cg-channel__card cg-channel__card--adv"
                @click="goAdv(item)">
                <image v-if="item.Advcon?.[0]?.Pic" class="cg-channel__adv-img" :src="item.Advcon[0].Pic"
                  mode="widthFix" lazy-load />
              </view>
            </template>
          </view>
        </view>
      </swiper-item>
    </swiper>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { getNavInfo } from '@/utils/nav'
import { formatMoney } from '@/utils'

const props = defineProps({ data: { type: Object, default: () => ({}) } })

const tabs = computed(() => props.data?.Contents || [])
const currentTab = ref(0)

const imgPrefix = import.meta.env.VITE_IMG_PREFIX

// ====== rpx → px 换算 (swiper height 必须是 px) ======
const { windowWidth } = getNavInfo()
const rpxToPx = (rpx) => rpx * windowWidth / 750

// ====== 瀑布流尺寸常量 (与 .cg-channel__card / .cg-channel__col / .cg-channel__grid 样式对应) ======
const EST_ITEM_H_RPX = 480   // 原 440 + member-price 胶囊 tag 40rpx (32 高 + 8 margin-top)
const EST_ADV_H_RPX = 300    // 广告卡估算高
const CARD_GAP_RPX = 16      // 列内卡片间距 (gap: 16rpx)
const HEIGHT_BUFFER_RPX = 40 // 估算 buffer (mode=widthFix 动态图高 + 小数 + 边框, 原 selectorQuery 用的 +20px ≈ 40rpx)

/** 瀑布流分矮列 + 返回总高度 */
const splitMasonry = (items = []) => {
  const left = [], right = []
  let hL = 0, hR = 0
  for (const item of items) {
    const h = item.Type === 'advs' ? EST_ADV_H_RPX : EST_ITEM_H_RPX
    if (hL <= hR) { left.push(item); hL += h }
    else { right.push(item); hR += h }
  }
  // gap 补正: n 张卡片有 (n-1) 个 gap, 空列不计
  const hLgap = left.length ? hL + (left.length - 1) * CARD_GAP_RPX : 0
  const hRgap = right.length ? hR + (right.length - 1) * CARD_GAP_RPX : 0
  // + HEIGHT_BUFFER_RPX 兜底估算误差 (mode=widthFix 动态图高、边框、小数等)
  return { left, right, height: Math.max(hLgap, hRgap) + HEIGHT_BUFFER_RPX }
}

/** 所有 tab 的瀑布流结果 map (idx → { left, right, height }) */
const masonryMap = computed(() => {
  const map = {}
  tabs.value.forEach((tab, idx) => {
    map[idx] = splitMasonry(tab.Items || [])
  })
  return map
})

const switchTab = (i) => {
  currentTab.value = i
}

const onSwiperChange = (e) => {
  currentTab.value = e.detail.current
}

/**
 * swiper 高度 — 公式计算, 零测量零异步
 *   两列瀑布流: 取左右列累计高度较大者, 加卡片间 gap 补正
 *   复用 splitMasonry 内部的 EST_* 常量, 避免两处不同步
 */
const swiperHeight = computed(() => {
  const heightRpx = masonryMap.value[currentTab.value]?.height || 0
  return Math.round(rpxToPx(heightRpx))
})

const goDetail = (item) => {
  if (!item?.productCode) return
  uni.showToast({ title: '跳转: ' + item.productCode, icon: 'none' })
}

const goAdv = () => {
  uni.showToast({ title: '跳转广告', icon: 'none' })
}
</script>

<style scoped>
.cg-channel {
  padding: 0 32rpx;
}

.cg-channel__tabs {
  white-space: nowrap;
}

.cg-channel__tab {
  display: inline-block;
  width: 140rpx;
  line-height: 42rpx;
  padding: 12rpx;
  margin-left: 16rpx;
  color: #666;
  position: relative;
  transition: color 0.3s;
}

.cg-channel__tab:first-child {
  margin-left: 0;
}

.cg-channel__tab.active {
  color: #241DC2;
  font-weight: 700;
}

.cg-channel__active-bg {
  width: 44rpx;
  height: 24rpx;
  background: #FFD01C;
  border-radius: 4rpx 16rpx 4rpx 4rpx;
  position: absolute;
  top: 50%;
  right: 10rpx;
  z-index: -1;
  opacity: 0;
  transform: translate(-100rpx, -50%);
  transition: transform 0.3s ease-out;
}

.cg-channel__tab.active .cg-channel__active-bg {
  transform: translate(0, -50%);
  opacity: 1;
}

.cg-channel__grid {
  gap: 16rpx;
}

.cg-channel__col {
  gap: 16rpx;
}

.cg-channel__card {
  border-radius: 16rpx;
  overflow: hidden;
}

.cg-channel__card-img {
  width: 100%;
  min-height: 300rpx;
  border-radius: 16rpx 16rpx 0 0;
  background: #f5f5f5;
}

.cg-channel__card-title {
  font-size: 24rpx;
  line-height: 32rpx;
  overflow: hidden;
  margin-top: 8rpx;
  padding: 0 8rpx;
  word-break: break-all;
}

.cg-channel__card-original {
  padding: 0 8rpx;
  font-size: 20rpx;
  text-decoration: line-through;
}

.cg-channel__price-row {
  padding: 0 8rpx;
  margin-top: 4rpx;
}

.cg-channel__card-price {
  font-size: 32rpx;
  font-weight: 700;
}

.cg-channel__card-yuan {
  font-size: 20rpx;
  font-weight: 700;
  margin-right: 6rpx;
}

.cg-channel__adv-img {
  width: 100%;
  border-radius: 16rpx;
  background: #f5f5f5;
}
</style>
