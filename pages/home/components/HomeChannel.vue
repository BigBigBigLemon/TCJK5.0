<template>
  <!-- Channel: 商品频道, 多 tab + 两列瀑布流 -->
  <view class="cg-channel" v-if="tabs.length">
    <!-- tab 横滑 -->
    <scroll-view scroll-x class="cg-channel__tabs w-full box-border" scroll-with-animation :scroll-into-view="'nav' + currentTab"
      :show-scrollbar="false">
      <view v-for="(tab, i) in tabs" :key="i" :id="'nav' + i"
        class="cg-channel__tab inline-block text-center font-medium transition-colors"
        :class="{ active: currentTab === i }" @tap="switchTab(i)">
        {{ tab.firstTitle }}
        <view class="cg-channel__active-bg"></view>
      </view>
    </scroll-view>

    <swiper class="cg-channel__swiper w-full" :current="currentTab" @change="onSwiperChange"
      :style="{ height: swiperHeight + 'px' }">
      <swiper-item v-for="(content, ci) in tabs" :key="ci">
        <view :id="'cg-channel-' + ci" class="cg-channel__grid flex">
          <view class="cg-channel__col flex-1 flex-col">
            <template v-for="(item, idx) in getColItems(content.Items, 0)" :key="'l' + idx">
              <view v-if="item.Type === 'goods'" class="cg-channel__card overflow-hidden" @click="goDetail(item)">
                <image class="cg-channel__card-img"
                  :src="item.logo ? imgPrefix + item.logo : ''" mode="widthFix" lazy-load
                  :lazy-load-margin="1" />
                <view class="cg-channel__card-title text-clamp-2 text-primary">{{ item.name }}</view>
                <view v-if="item.normalFinalPrice > item.normalFinalTPrice" class="cg-channel__card-original text-xs text-tertiary">
                  <text>￥{{ priceYuan(item.normalFinalPrice) }}</text>
                </view>
                <view class="cg-channel__card-price text-brand text-xl font-bold">
                  <text class="cg-channel__card-yuan text-xs font-bold">￥</text>{{ priceYuan(item.normalFinalTPrice) }}
                </view>
              </view>
              <view v-else-if="item.Type === 'advs'" class="cg-channel__card cg-channel__card--adv"
                @click="goAdv(item)">
                <image v-if="item.Advcon?.[0]?.Pic" class="cg-channel__adv-img"
                  :src="item.Advcon[0].Pic" mode="widthFix" lazy-load :lazy-load-margin="1" />
              </view>
            </template>
          </view>
          <view class="cg-channel__col flex-1 flex-col">
            <template v-for="(item, idx) in getColItems(content.Items, 1)" :key="'r' + idx">
              <view v-if="item.Type === 'goods'" class="cg-channel__card overflow-hidden" @click="goDetail(item)">
                <image class="cg-channel__card-img"
                  :src="item.logo ? imgPrefix + item.logo : ''" mode="widthFix" lazy-load
                  :lazy-load-margin="1" />
                <view class="cg-channel__card-title text-clamp-2 text-primary">{{ item.name }}</view>
                <view v-if="item.normalFinalPrice > item.normalFinalTPrice" class="cg-channel__card-original text-xs text-tertiary">
                  <text>￥{{ priceYuan(item.normalFinalPrice) }}</text>
                </view>
                <view class="cg-channel__card-price text-brand text-xl font-bold">
                  <text class="cg-channel__card-yuan text-xs font-bold">￥</text>{{ priceYuan(item.normalFinalTPrice) }}
                </view>
              </view>
              <view v-else-if="item.Type === 'advs'" class="cg-channel__card cg-channel__card--adv"
                @click="goAdv(item)">
                <image v-if="item.Advcon?.[0]?.Pic" class="cg-channel__adv-img"
                  :src="item.Advcon[0].Pic" mode="widthFix" lazy-load :lazy-load-margin="1" />
              </view>
            </template>
          </view>
        </view>
      </swiper-item>
    </swiper>
  </view>
</template>

<script setup>
import { computed, getCurrentInstance, nextTick, ref, watch } from 'vue'

const props = defineProps({ data: { type: Object, default: () => ({}) } })

const instance = getCurrentInstance()
const imgPrefix = import.meta.env.VITE_IMG_PREFIX

const tabs = computed(() => props.data?.Contents || [])
const currentTab = ref(0)
const swiperHeight = ref(200)

const priceYuan = (fen) => (fen / 100).toFixed(2)

// 按奇偶索引分左右列: col=0 偶数列, col=1 奇数列
const getColItems = (items, col) => {
  if (!items?.length) return []
  return items.filter((_, i) => i % 2 === col)
}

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

const goAdv = (item) => {
  uni.showToast({ title: '跳转广告', icon: 'none' })
}
</script>

<style scoped>
/* ====== tab 横滑 ====== */
.cg-channel__tabs { white-space: nowrap; padding: 6rpx 0; }

.cg-channel__tab {
  width: 140rpx;
  line-height: 42rpx;
  padding: 12rpx;
  margin-left: 16rpx;
  color: #666;
  position: relative;
  transition: color 0.3s;
}
.cg-channel__tab:first-child { margin-left: 0; }
.cg-channel__tab.active { color: #241DC2; font-weight: 700; }

/* 激活态徽章 (动画无法原子化) */
.cg-channel__active-bg {
  width: 44rpx; height: 24rpx;
  background: #FFD01C;
  border-radius: 4rpx 16rpx 4rpx 4rpx;
  position: absolute;
  top: 50%; right: 10rpx;
  z-index: -1;
  opacity: 0;
  transform: translate(-194rpx, -50%);
  transition: transform 0.3s ease-out, opacity 0.3s ease-out;
}
.cg-channel__tab.active .cg-channel__active-bg {
  transform: translate(0, -50%);
  opacity: 1;
}

/* ====== grid ====== */
.cg-channel__grid { gap: 16rpx; }
.cg-channel__col { gap: 16rpx; }

/* ====== 商品卡片 ====== */
.cg-channel__card {
  border-radius: 16rpx;
  overflow: hidden;
}

.cg-channel__card-img {
  min-height: 300rpx;
  border-radius: 16rpx 16rpx 0 0;
  background: #f5f5f5;
}

.cg-channel__card-title {
  font-size: 24rpx;
  line-height: 32rpx;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-top: 8rpx;
  padding: 0 8rpx;
  word-break: break-all;
}

.cg-channel__card-original {
  padding: 0 8rpx;
  margin-top: 4rpx;
  font-size: 20rpx;
  text-decoration: line-through;
}

.cg-channel__card-price {
  padding: 0 8rpx;
  margin-top: 4rpx;
  font-size: 32rpx;
  font-weight: 700;
}

.cg-channel__card-yuan {
  font-size: 20rpx;
  font-weight: 700;
}

/* ====== 广告卡片 ====== */
.cg-channel__adv-img {
  border-radius: 16rpx;
  background: #f5f5f5;
}
</style>
