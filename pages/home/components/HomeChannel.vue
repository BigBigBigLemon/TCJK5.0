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
              <goods-card v-if="item.Type === 'goods'" :item="item" :fixed-img-height="false" @click="goDetail" />
              <swiper v-else-if="item.Type === 'advs'" class="cg-channel__adv-swiper"
                :circular="item.Advcon?.length > 1" @change="measureHeights">
                <swiper-item v-for="(adv, ai) in item.Advcon" :key="ai" class="cg-channel__adv-item"
                  @click="goAdv(item)">
                  <image class="cg-channel__adv-img" :src="adv.Pic" mode="aspectFill" lazy-load />
                </swiper-item>
              </swiper>
            </template>
          </view>
          <!-- 右列 -->
          <view class="cg-channel__col flex-1 flex-col">
            <template v-for="(item, idx) in masonryMap[ci]?.right" :key="'r' + idx">
              <goods-card v-if="item.Type === 'goods'" :item="item" :fixed-img-height="false" @click="goDetail" />
              <swiper v-else-if="item.Type === 'advs'" class="cg-channel__adv-swiper"
                :circular="item.Advcon?.length > 1" @change="measureHeights">
                <swiper-item v-for="(adv, ai) in item.Advcon" :key="ai" class="cg-channel__adv-item"
                  @click="goAdv(item)">
                  <image class="cg-channel__adv-img" :src="adv.Pic" mode="aspectFill" lazy-load />
                </swiper-item>
              </swiper>
            </template>
          </view>
        </view>
      </swiper-item>
    </swiper>
  </view>
</template>

<script setup>
import { computed, ref, watch, nextTick, onMounted } from 'vue'
import { getCurrentInstance } from 'vue'

const props = defineProps({ data: { type: Object, default: () => ({}) } })

const tabs = computed(() => props.data?.Contents || [])
const currentTab = ref(0)

// ====== 瀑布流分矮列 ======
// 卡片估算高度只用于"分到哪一列", 不影响最终 swiper 高度 (最终靠 DOM 测量)
// 广告 swiper 列宽 335rpx, 宽高比 83:112 → 高 452rpx, 取整 450
const EST_H_RPX = 400   // goods-card 典型高度 (仅供分列参考)
const ADV_H_RPX = 450   // 广告 swiper 估算高度
const CARD_GAP_RPX = 16

const splitMasonry = (items = []) => {
  const left = [], right = []
  for (let i = 0; i < items.length; i++) {
    ;(i % 2 === 0 ? left : right).push(items[i])
  }
  // gap 补正: n 张卡片有 (n-1) 个 gap, 空列不计
  const hL = left.reduce((s, it) => s + (it.Type === 'advs' ? ADV_H_RPX : EST_H_RPX), 0)
  const hR = right.reduce((s, it) => s + (it.Type === 'advs' ? ADV_H_RPX : EST_H_RPX), 0)
  const hLgap = left.length ? hL + (left.length - 1) * CARD_GAP_RPX : 0
  const hRgap = right.length ? hR + (right.length - 1) * CARD_GAP_RPX : 0
  return { left, right, height: Math.max(hLgap, hRgap) }
}

const masonryMap = computed(() => {
  const map = {}
  tabs.value.forEach((tab, idx) => {
    map[idx] = splitMasonry(tab.Items || [])
  })
  return map
})

// ====== 真实 DOM 测量 swiper 高度 ======
const instance = getCurrentInstance()
const measuredHeights = ref({})  // tabIndex → height in px
let debounceTimer = null

const doMeasure = () => {
  if (!tabs.value.length) return
  const query = uni.createSelectorQuery().in(instance.proxy)
  tabs.value.forEach((_, idx) => {
    query.select(`#cg-channel-${idx}`).boundingClientRect()
  })
  query.exec((res) => {
    const heights = {}
    res.forEach((rect, idx) => {
      if (rect?.height) heights[idx] = Math.round(rect.height)
    })
    measuredHeights.value = heights
  })
}

/** 100ms debounce — 短时间内多次触发 (多图同时 load / 切 tab) 合并成一次 */
const measureHeights = () => {
  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    nextTick(doMeasure)
  }, 100)
}

// 数据变化时 (新 tab / 新 item) 立即测 + 两次兜底重试
watch(tabs, () => {
  doMeasure()
  setTimeout(doMeasure, 300)
  setTimeout(doMeasure, 800)
}, { deep: true })
onMounted(() => {
  doMeasure()
  setTimeout(doMeasure, 300)
  setTimeout(doMeasure, 800)
})

// ====== tab 切换 → 触发重测 (新 tab 的 lazy-load 图片此时才开始加载) ======
const switchTab = (i) => {
  currentTab.value = i
  measureHeights()
}

const onSwiperChange = (e) => {
  currentTab.value = e.detail.current
  measureHeights()
}

/**
 * swiper 高度 — 真实 DOM 测量, 零估算误差
 * goods-card 高度受会员状态、可选标签影响, 公式估算偏差可达 300+ px
 * 改用 createSelectorQuery 渲染后测量
 * 注意: measuredHeights 是 px (createSelectorQuery 返回), 底部 padding 也用 px 保持单位一致
 */
const BOTTOM_PADDING_PX = 24  // ≈ 100rpx on 375px 屏宽

const swiperHeight = computed(() => {
  const h = measuredHeights.value[currentTab.value] || 0
  return h + BOTTOM_PADDING_PX
})

const goDetail = (item) => {
  if (!item?.productCode) return
  uni.navigateTo({ url: `/pages-sub/product/detail?productCode=${item.productCode}` })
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
  margin-bottom: 24rpx;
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

/* --- 商品卡样式已迁移到 goods-card 组件 --- */

/* --- 广告 swiper: 列宽 335rpx (固定), 宽高比 83:112 → 高 452rpx
 * rpx 单位自带等比缩放, CSS 直接写死覆盖 swiper 原生默认 150px 高度 */
.cg-channel__adv-swiper {
  width: 100%;
  height: 452rpx;
  border-radius: 16rpx;
  overflow: hidden;
  background: #f5f5f5;
}

.cg-channel__adv-item {
  width: 100%;
  height: 100%;
}

.cg-channel__adv-img {
  width: 100%;
  height: 100%;
  border-radius: 16rpx;
  background: #f5f5f5;
}
</style>
