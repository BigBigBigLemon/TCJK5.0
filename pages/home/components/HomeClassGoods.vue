<template>
  <!-- ClassGoods: 精选推荐, 3 列 flex-wrap 网格 + tab 切换 -->
  <view class="class-goods" v-if="tabs.length">
    <!-- tab 横滑 -->
    <scroll-view scroll-x class="cg-tabs" scroll-with-animation :scroll-into-view="'nav' + currentTab"
      :show-scrollbar="false">
      <view v-for="(tab, i) in tabs" :key="i" :id="'nav' + i" class="cg-tab text-center font-medium transition-colors"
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
              <view class="cg-item__title text-clamp-2 text-primary font-medium">{{ item.name }}</view>
              <view class="cg-item__price-row flex  mt-sm">
                <view class="cg-item__price text-brand text-xl font-bold">
                  <text class="cg-item__yuan text-brand text-xs font-bold">￥</text>{{ priceYuan(item.normalFinalTPrice)
                  }}
                </view>
                <view v-if="item.normalFinalPrice > item.normalFinalTPrice"
                  class="cg-item__price-original text-xs text-tertiary">
                  ￥{{ priceYuan(item.normalFinalPrice) }}
                </view>
              </view>
              <view class="cg-item__member flex mt-xs">
                <text v-if="item.vipPrice !== undefined">会员价 ￥{{ priceYuan(item.vipPrice) }}</text>
              </view>
            </view>
          </view>
        </view>
      </swiper-item>
    </swiper>
    <view v-if="!hasItems" class="cg-empty text-center text-base text-tertiary">暂无数据</view>
  </view>
</template>

<script setup>
import { computed, getCurrentInstance, nextTick, ref, watch } from 'vue'

const props = defineProps({ data: { type: Object, default: () => ({}) } })

const instance = getCurrentInstance()
const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const defaultImg = imgPrefix + 'wxaNew/tcjk_1.png'

const tabs = computed(() => props.data?.contents || [])
const currentTab = ref(0)
const swiperHeight = ref(150)

const hasItems = computed(() => tabs.value[currentTab.value]?.Items?.length > 0)

const priceYuan = (fen) => (fen / 100).toFixed(2)

const switchTab = (i) => {
  currentTab.value = i
}

const onSwiperChange = (e) => {
  currentTab.value = e.detail.current
}

// ====== 动态测量 swiper 高度 ======
// 每个 tab 的商品数不同 → 网格高度不同, 需要测出来再赋给 swiper
const setSwiperHeight = () => {
  const elId = '#cg-content-' + currentTab.value
  uni.createSelectorQuery().in(instance)
    .select(elId).boundingClientRect((rect) => {
      if (rect?.height) swiperHeight.value = rect.height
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
  padding: 6rpx 0;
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
}

.cg-item__title {
  font-size: 24rpx;
  line-height: 36rpx;
  min-height: 68rpx;
  color: #111;
  font-weight: 500;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  line-clamp: 2;
  -webkit-line-clamp: 2;
  overflow: hidden;
  text-overflow: ellipsis;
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

.cg-item__member {
  margin-top: 8rpx;
}

.cg-empty {
  padding: 150rpx;
}
</style>
