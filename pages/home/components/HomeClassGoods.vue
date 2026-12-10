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
        <view :id="'cg-content-' + ci" class="cg-grid flex flex-wrap">
          <goods-card v-for="(item, ii) in content.Items" class="cg-item" :key="ii" :item="item" :showTags="false"
            :fixed-img-height="false" @click="goDetail" />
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

// ====== 网格尺寸常量 (与 goods-card variant="grid" 对应) ======
const GRID_COLS = 3
const ITEM_IMG_H_RPX = 218        // goods-card__img-box 固定高
const ITEM_INFO_H_RPX = 210       // goods-card__info + tags + price + member-price + discount (可选)
const ITEM_MB_RPX = 20            // item 底部间距
const GRID_PT_RPX = 20            // grid 顶部 padding
const ITEM_PADDING_BOTTOM_RPX = 16 // goods-card--grid 自带 padding-bottom
const ITEM_TOTAL_H_RPX = ITEM_IMG_H_RPX + ITEM_INFO_H_RPX + ITEM_MB_RPX + ITEM_PADDING_BOTTOM_RPX

// ====== rpx → px 换算 (swiper height 必须是 px) ======
const { windowWidth } = getNavInfo()
const rpxToPx = (rpx) => rpx * windowWidth / 750

const tabs = computed(() => props.data?.contents || [])
const currentTab = ref(0)

const hasItems = computed(() => tabs.value[currentTab.value]?.Items?.length > 0)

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

/* ====== 商品卡片网格容器 (goods-card 组件负责卡片内部) ====== */
.cg-item {
  width: calc((100% - 25rpx) / 3);
  margin-bottom: 12rpx;
  margin-right: 12rpx;
}

.cg-item:nth-child(3n) {
  margin-right: 0;
}

.cg-empty {
  padding: 150rpx;
}
</style>
