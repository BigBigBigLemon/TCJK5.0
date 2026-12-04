<template>
  <!-- ClassGoods: 精选推荐, 3 列 flex-wrap 网格 + tab 切换 -->
  <view class="class-goods" v-if="tabs.length">
    <!-- tab 横滑 -->
    <scroll-view scroll-x class="cg-tabs" scroll-with-animation :scroll-into-view="'nav' + currentTab"
      :show-scrollbar="false">
      <view v-for="(tab, i) in tabs" :key="i" :id="'nav' + i" class="cg-tab text-center font-w500 transition-colors"
        :class="{ active: currentTab === i }" @tap="switchTab(i)">
        {{ tab.firstTitle }}
        <view class="cg-tab__active-bg"></view>
      </view>
    </scroll-view>

    <!-- swiper -->
    <swiper class="cg-swiper w-full" :current="currentTab" @change="onSwiperChange"
      :style="{ height: swiperHeight + 'px' }">
      <swiper-item v-for="(content, ci) in tabs" :key="ci">
        <view :id="'cg-content-' + ci" class="cg-grid flex flex-wrap flex-start">
          <view v-for="(item, ii) in content.Items" :key="ii" class="cg-item overflow-hidden" @click="goDetail(item)">
            <view class="cg-item__img-box flex-center">
              <image lazy-load :lazy-load-margin="1" class="cg-item__img"
                :src="item.logo ? imgPrefix + item.logo : defaultImg" mode="aspectFill" />
            </view>
            <view class="cg-item__info w-full box-border">
              <text class="cg-item__title text-clamp-2 text-color-primary font-w500" max-lines="2" overflow="ellipsis">{{ item.name }}</text>
              <view class="cg-item__price-row flex  mt-sm">
                <view class="cg-item__price text-color-brand text-xl font-w900">
                  <text class="cg-item__yuan text-color-brand text-xs font-w900">￥</text>{{ priceYuan(item.normalFinalTPrice)
                  }}
                </view>
                <view v-if="item.normalFinalPrice > item.normalFinalTPrice"
                  class="cg-item__price-original text-xs text-color-tertiary">
                  ￥{{ priceYuan(item.normalFinalPrice) }}
                </view>
              </view>
              <view class="cg-item__member-box">
                <member-price :item="item" />
              </view>
            </view>
          </view>
        </view>
      </swiper-item>
    </swiper>
    <view v-if="!hasItems" class="cg-empty text-center text-base text-color-tertiary">暂无数据</view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { getNavInfo } from '@/utils/nav'

const props = defineProps({ data: { type: Object, default: () => ({}) } })

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const defaultImg = imgPrefix + 'wxaNew/tcjk_1.png'

// ====== 网格尺寸常量 (与 .cg-grid / .cg-item / .cg-item__img-box / .cg-item__info 样式对应) ======
const GRID_COLS = 3           // 3 列
const ITEM_IMG_H_RPX = 218    // 图片容器高
const ITEM_INFO_H_RPX = 230   // 信息区高 (固定, 不自动换行)
const ITEM_MB_RPX = 20        // item 底部间距
const GRID_PT_RPX = 20        // grid 顶部 padding
const ITEM_TOTAL_H_RPX = ITEM_IMG_H_RPX + ITEM_INFO_H_RPX + ITEM_MB_RPX  // 单行 (含底间距)

// ====== rpx → px 换算 (swiper height 必须是 px) ======
const { windowWidth } = getNavInfo()
const rpxToPx = (rpx) => rpx * windowWidth / 750

const tabs = computed(() => props.data?.contents || [])
const currentTab = ref(0)

const hasItems = computed(() => tabs.value[currentTab.value]?.Items?.length > 0)

const priceYuan = (fen) => (fen / 100).toFixed(2)

const switchTab = (i) => {
  currentTab.value = i
}

const onSwiperChange = (e) => {
  currentTab.value = e.detail.current
}

/**
 * swiper 高度 
 *   总高 = grid paddingTop + 行数 × 单行高度
 */
const swiperHeight = computed(() => {
  const count = tabs.value[currentTab.value]?.Items?.length || 0
  const rows = Math.ceil(count / GRID_COLS)                         // 0 商品 → 0 行
  const totalRpx = rows ? GRID_PT_RPX + rows * ITEM_TOTAL_H_RPX : 0  // 空态 0 高度, 下面显示"暂无数据"
  return Math.round(rpxToPx(totalRpx))
})

const goDetail = (item) => {
  if (!item?.productCode) return
  uni.showToast({ title: '跳转: ' + item.productCode, icon: 'none' })
  // TODO: navigateTo 商品详情页
}
</script>

<style scoped>
.class-goods {
  margin: 0 24rpx;
}
/* ====== tab 横滑 ====== */
.cg-tabs {
  white-space: nowrap;
  /* padding: 6rpx 0; */
}

.cg-tab {
  display: inline-block;
  width: 140rpx;
  line-height: 42rpx;
  padding: 12rpx;
  color: #666;
  position: relative;
  transition: color 0.3s;
}

.cg-tab.active {
  color: #241DC2;
  font-weight: 700;
}

/* 激活态黄色圆角徽章 (伪元素/动画, 无法原子化) */
.cg-tab__active-bg {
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

.cg-tab.active .cg-tab__active-bg {
  transform: translate(0, -50%);
  opacity: 1;
}

/* ====== grid ====== */
.cg-grid {
  padding-top: 20rpx;
}

/* ====== 商品卡片 ====== */
.cg-item {
  border-radius: 10rpx;
  width: calc((100% - 40rpx) / 3);
  margin-bottom: 20rpx;
  margin-right: 20rpx;
  background: #fff;
}

.cg-item:nth-child(3n) {
  margin-right: 0;
}

.cg-item__img-box {
  height: 218rpx;
  border-radius: 0 0 10rpx 10rpx;
  background: #f5f5f5;
}

.cg-item__img {
  width: 218rpx;
  height: 218rpx;
}

.cg-item__info {
  padding: 24rpx 16rpx;
  height: 230rpx;
}

.cg-item__title {
  font-size: 24rpx;
  line-height: 36rpx;
  min-height: 68rpx;
  max-height: 72rpx;      /* 2 行 × 36rpx, 强制最多 2 行 */
  color: #111;
  font-weight: 500;
  overflow: hidden;
  /* 多行省略号 — webview/skyline/小程序原生 通用方案 */
  display: -webkit-box;
  -webkit-box-orient: vertical;
  line-clamp: 2;
  -webkit-line-clamp: 2;
}

.cg-item__price-row {
  margin-top: 16rpx;
}

.cg-item__price {
  font-size: 32rpx;
  font-weight: 700;
}

.cg-item__yuan {
  font-size: 20rpx;
  font-weight: 700;
}

.cg-item__price-original {
  font-size: 20rpx;
  font-weight: 400;
  text-decoration: line-through;
  margin-left: 4rpx;
}

/* member-price 胶囊 tag 在卡片内的间距 (旧项目 .memberBox) */
.cg-item__member-box {
  margin-top: 8rpx;
}

.cg-empty {
  padding: 150rpx;
}
</style>
