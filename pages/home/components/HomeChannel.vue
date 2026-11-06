<template>
  <!-- Channel: 商品频道, 多 tab + 两列瀑布流 -->
  <view class="cg-channel" v-if="tabs.length">
    <!-- tab 横滑 -->
    <scroll-view scroll-x class="cg-channel__tabs w-full box-border" scroll-with-animation
      :scroll-into-view="'nav' + currentTab" :show-scrollbar="false">
      <view v-for="(tab, i) in tabs" :key="i" :id="'nav' + i"
        class="cg-channel__tab text-center font-medium transition-colors" :class="{ active: currentTab === i }"
        @tap="switchTab(i)">
        {{ tab.firstTitle }}
        <view class="cg-channel__active-bg"></view>
      </view>
    </scroll-view>

    <swiper class="cg-channel__swiper w-full" :current="currentTab" @change="onSwiperChange"
      :style="{ height: swiperHeight + 'px' }">
      <swiper-item v-for="(content, ci) in tabContents" :key="ci">
        <view :id="'cg-channel-' + ci" class="cg-channel__grid flex">
          <view class="cg-channel__col flex-1 flex-col">
            <HomeChannelCard v-for="(item, idx) in content.split.left" :key="'l' + idx" :item="item"
              @detail="goDetail" @adv="goAdv" />
          </view>
          <view class="cg-channel__col flex-1 flex-col">
            <HomeChannelCard v-for="(item, idx) in content.split.right" :key="'r' + idx" :item="item"
              @detail="goDetail" @adv="goAdv" />
          </view>
        </view>
      </swiper-item>
    </swiper>
  </view>
</template>

<script setup>
import { computed, getCurrentInstance, nextTick, ref, watch } from 'vue'
import HomeChannelCard from './HomeChannelCard.vue'

const props = defineProps({ data: { type: Object, default: () => ({}) } })

const instance = getCurrentInstance()
const tabs = computed(() => props.data?.Contents || [])
const currentTab = ref(0)
const swiperHeight = ref(200)

// ====== 瀑布流: 预估卡片高度 + 贪心分矮列 ======
// 屏幕宽 750rpx, 两列 gap 16rpx, 每列宽 ≈ 350rpx
// 商品卡预估: 图片 min-height 300rpx + 标题两行 64rpx + 原价 20rpx + 价格 32rpx + margin ≈ 420rpx
// 广告卡预估: 图片 min-height 300rpx + 顶部圆角 ≈ 300rpx
const EST_ITEM_H = 420
const EST_ADV_H = 300

const splitMasonry = (items = []) => {
  const left = [], right = []
  let hL = 0, hR = 0
  for (const item of items) {
    const h = item.Type === 'advs' ? EST_ADV_H : EST_ITEM_H
    if (hL <= hR) { left.push(item); hL += h }
    else          { right.push(item); hR += h }
  }
  return { left, right }
}

// 每个 tab 的 split 结果预计算一次，模板直接消费 .left / .right
const tabContents = computed(() =>
  tabs.value.map(t => ({ ...t, split: splitMasonry(t.Items) }))
)

const switchTab = (i) => {
  currentTab.value = i
}

const onSwiperChange = (e) => {
  currentTab.value = e.detail.current
}

// ====== 动态测量 swiper 高度 ======
const setSwiperHeight = () => {
  const elId = '#cg-channel-' + currentTab.value
  uni.createSelectorQuery().in(instance)
    .select(elId).boundingClientRect((rect) => {
      // +20px buffer: widthFix 图片加载后高度会超过 min-height, 预留空间避免底部遮挡
      if (rect?.height) swiperHeight.value = rect.height + 20
    }).exec()
}

// tab 切换后测量
watch(currentTab, () => {
  nextTick(setSwiperHeight)
})

// 初始加载后测量
watch(tabs, (val) => {
  if (val?.length) nextTick(setSwiperHeight)
}, { immediate: true })

const goDetail = (item) => {
  if (!item?.productCode) return
  uni.showToast({ title: '跳转: ' + item.productCode, icon: 'none' })
}

const goAdv = () => {
  uni.showToast({ title: '跳转广告', icon: 'none' })
}
</script>

<style scoped>
/* ====== tab 横滑 ====== */
.cg-channel__tabs {
  white-space: nowrap;
  padding: 6rpx 0;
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

/* 激活态徽章 (与 HomeClassGoods 统一) */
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

/* ====== grid (flex 两列, JS 瀑布流分列) ====== */
.cg-channel__grid {
  gap: 16rpx;
}

.cg-channel__col {
  gap: 16rpx;
}
</style>
