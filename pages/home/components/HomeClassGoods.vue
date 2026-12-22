<template>
  <!-- ClassGoods: 精选推荐, 3 列 flex-wrap 网格 + tab 切换 -->
  <view class="class-goods" v-if="tabs.length">
    <!-- tab 横滑 -->
    <scroll-view scroll-x class="cg-tabs" scroll-with-animation :scroll-into-view="'nav' + currentTab">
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
import { computed, ref, nextTick, onMounted, getCurrentInstance, watch } from 'vue'

const props = defineProps({ data: { type: Object, default: () => ({}) } })

const tabs = computed(() => props.data?.contents || [])
const currentTab = ref(0)

const hasItems = computed(() => tabs.value[currentTab.value]?.Items?.length > 0)

const switchTab = (i) => {
  currentTab.value = i
}

const onSwiperChange = (e) => {
  currentTab.value = e.detail.current
}

// ====== 真实 DOM 测量 swiper 高度 ======
// goods-card 高度受会员价、优惠标签影响, 公式估算有偏差, 改为渲染后逐 tab 测量
const instance = getCurrentInstance()
const measuredHeights = ref({})   // tabIndex → height (px)

const doMeasure = () => {
  if (!tabs.value.length) return
  const query = uni.createSelectorQuery().in(instance.proxy)
  tabs.value.forEach((_, idx) => query.select('#cg-content-' + idx).boundingClientRect())
  query.exec((res) => {
    const heights = {}
    res.forEach((rect, idx) => {
      if (rect?.height) heights[idx] = Math.round(rect.height)
    })
    measuredHeights.value = heights
  })
}

// 数据变化 (含图片/字体晚到) 时测一次 + 两次兜底重试
watch(tabs, () => {
  nextTick(doMeasure)
  setTimeout(doMeasure, 300)
  setTimeout(doMeasure, 800)
}, { deep: true })

onMounted(() => {
  doMeasure()
  setTimeout(doMeasure, 300)
  setTimeout(doMeasure, 800)
})

/** 当前 tab 的测量高度, 空 tab 高度为 0 (下方显示"暂无数据") */
const swiperHeight = computed(() =>
  hasItems.value ? (measuredHeights.value[currentTab.value] || 0) : 0
)

const goDetail = (item) => {
  if (!item?.productCode) return
  uni.navigateTo({ url: `/pages-sub/product/detail?productCode=${item.productCode}` })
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
  gap: 12rpx;
}

/* ====== 商品卡片网格容器 (goods-card 组件负责卡片内部) ====== */
.cg-item {
  width: calc((100% - 24rpx) / 3);
}

.cg-empty {
  padding: 150rpx;
}
</style>
