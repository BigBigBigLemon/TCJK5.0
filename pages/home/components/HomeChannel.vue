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
      <swiper-item v-for="(content, ci) in tabs" :key="ci">
        <view :id="'cg-channel-' + ci" class="cg-channel__grid flex">
          <!-- 左列 -->
          <view class="cg-channel__col flex-1 flex-col">
            <template v-for="(item, idx) in splitMasonry(content.Items).left" :key="'l' + idx">
              <view v-if="item.Type === 'goods'" class="cg-channel__card overflow-hidden"
                @click="goDetail(item)">
                <image class="cg-channel__card-img" :src="item.logo ? imgPrefix + item.logo : ''"
                  mode="widthFix" lazy-load />
                <view class="cg-channel__card-title text-clamp-2 text-primary">{{ item.name }}</view>
                <view v-if="item.normalFinalPrice > item.normalFinalTPrice"
                  class="cg-channel__card-original text-xs text-tertiary">
                  <text>￥{{ priceYuan(item.normalFinalPrice) }}</text>
                </view>
                <view class="cg-channel__card-price text-brand text-xl font-bold">
                  <text class="cg-channel__card-yuan text-xs font-bold">￥</text>{{
                  priceYuan(item.normalFinalTPrice) }}
                </view>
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
            <template v-for="(item, idx) in splitMasonry(content.Items).right" :key="'r' + idx">
              <view v-if="item.Type === 'goods'" class="cg-channel__card overflow-hidden"
                @click="goDetail(item)">
                <image class="cg-channel__card-img" :src="item.logo ? imgPrefix + item.logo : ''"
                  mode="widthFix" lazy-load />
                <view class="cg-channel__card-title text-clamp-2 text-primary">{{ item.name }}</view>
                <view v-if="item.normalFinalPrice > item.normalFinalTPrice"
                  class="cg-channel__card-original text-xs text-tertiary">
                  <text>￥{{ priceYuan(item.normalFinalPrice) }}</text>
                </view>
                <view class="cg-channel__card-price text-brand text-xl font-bold">
                  <text class="cg-channel__card-yuan text-xs font-bold">￥</text>{{
                  priceYuan(item.normalFinalTPrice) }}
                </view>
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
import { computed, getCurrentInstance, nextTick, ref, watch } from 'vue'

const props = defineProps({ data: { type: Object, default: () => ({}) } })

const instance = getCurrentInstance()
const tabs = computed(() => props.data?.Contents || [])
const currentTab = ref(0)
const swiperHeight = ref(200)

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const priceYuan = (fen) => (fen / 100).toFixed(2)

// ====== 瀑布流: 预估卡片高度 + 贪心分矮列 ======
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
      if (rect?.height) swiperHeight.value = rect.height + 20
    }).exec()
}

watch(currentTab, () => nextTick(setSwiperHeight))
watch(tabs, (val) => { if (val?.length) nextTick(setSwiperHeight) }, { immediate: true })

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
.cg-channel__tabs { white-space: nowrap; padding: 6rpx 0; }
.cg-channel__tab {
  display: inline-block; width: 140rpx; line-height: 42rpx; padding: 12rpx; margin-left: 16rpx;
  color: #666; position: relative; transition: color 0.3s;
}
.cg-channel__tab:first-child { margin-left: 0; }
.cg-channel__tab.active { color: #241DC2; font-weight: 700; }
.cg-channel__active-bg {
  width: 44rpx; height: 24rpx; background: #FFD01C; border-radius: 4rpx 16rpx 4rpx 4rpx;
  position: absolute; top: 50%; right: 10rpx; z-index: -1; opacity: 0;
  transform: translate(-100rpx, -50%); transition: transform 0.3s ease-out;
}
.cg-channel__tab.active .cg-channel__active-bg { transform: translate(0, -50%); opacity: 1; }
.cg-channel__grid { gap: 16rpx; }
.cg-channel__col { gap: 16rpx; }
.cg-channel__card { border-radius: 16rpx; overflow: hidden; }
.cg-channel__card-img { width: 100%; min-height: 300rpx; border-radius: 16rpx 16rpx 0 0; background: #f5f5f5; }
.cg-channel__card-title {
  font-size: 24rpx; line-height: 32rpx; display: -webkit-box; line-clamp: 2; -webkit-line-clamp: 2;
  -webkit-box-orient: vertical; overflow: hidden; text-overflow: ellipsis; margin-top: 8rpx; padding: 0 8rpx;
  word-break: break-all;
}
.cg-channel__card-original { padding: 0 8rpx; margin-top: 4rpx; font-size: 20rpx; text-decoration: line-through; }
.cg-channel__card-price { padding: 0 8rpx; margin-top: 4rpx; font-size: 32rpx; font-weight: 700; }
.cg-channel__card-yuan { font-size: 20rpx; font-weight: 700; }
.cg-channel__adv-img { width: 100%; border-radius: 16rpx; background: #f5f5f5; }
</style>
