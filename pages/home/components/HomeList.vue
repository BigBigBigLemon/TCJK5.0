<template>
  <!-- List (Ranking): 热销排行榜 -->
  <view class="rankingList w-full">
    <!-- tab 横向滚动 (sticky, 灰色条) -->
    <scroll-view scroll-x class="scroll-view_H w-full box-border z-50" scroll-with-animation show-scrollbar="false">
      <view class="tabs-scroll-box flex gap-12rpx pb-12rpx">
        <view v-for="(tab, i) in tabs" :key="i"
          class="tabs-scroll-item inline-block text-center font-semibold transition-colors"
          :class="{ tabsActive: currentTab === i }" @tap="switchTab(i)">
          {{ tab.firstTitle }}
          <view class="activeBg" />
        </view>
      </view>
    </scroll-view>

    <!-- swiper -->
    <swiper class="rankingSwiper" :current="currentTab" circular :autoplay="false" next-margin="88rpx"
      @change="onSwiperChange">
      <swiper-item v-for="(tab, ti) in tabs" :key="ti">
        <view class="ranking-swiper-cont box-border bg-card inline-block vertical-top">
          <view class="ranking-itemTop flex  relative"
            :style="{ backgroundImage: `url('${tab.backgroundImg}')`, backgroundSize: '100% 100%' }">
            <image v-if="tab.tabLogo" class="ranking-itemTop-img flex-shrink-0" :src="imgPrefix + tab.tabLogo"
              mode="aspectFit" />
            <view v-else class="ranking-itemTop-img" />
          </view>

          <!-- 商品列表 -->
          <scroll-view v-if="tab.Items?.length" scroll-y class="ranking-swiperList box-border"
            show-scrollbar="false">
            <view v-for="(listItem, listIndex) in tab.Items" :key="listIndex"
              class="ranking-item flex mb-36rpx" @click="onGoodsTap(listItem)">
              <view class="ranking-item-imgBox relative flex-center flex-shrink-0">
                <image class="ranking-item-img" :src="imgPrefix + listItem.logo" mode="widthFix" lazy-load />
              </view>
              <view class="ranking-item-right flex flex-col flex-1">
                <text class="ranking-item-title text-clamp-2 text-primary font-medium">{{ listItem.name }}</text>
                <view class="ranking-item-priceBox flex  mt-sm">
                  <view class="ranking-item-price flex items-baseline text-xl font-bold">
                    <text class="text-sm font-bold">¥</text>{{ ((listItem.normalFinalTPrice || 0) / 100).toFixed(2) }}
                  </view>
                  <view v-if="listItem.normalFinalPrice > listItem.normalFinalTPrice"
                    class="ranking-item-original text-xs text-tertiary">
                    <text>¥</text>{{ ((listItem.normalFinalPrice || 0) / 100).toFixed(2) }}
                  </view>
                </view>
                <view class="ranking-item-member flex min-h-32rpx">
                  <!-- TODO: MemberPrice 会员价 -->
                </view>
              </view>
            </view>
          </scroll-view>
          <view v-else class="ranking-empty text-center text-base text-tertiary">暂无数据</view>
        </view>
      </swiper-item>
    </swiper>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps({ data: { type: Object, default: () => ({}) } })

const imgPrefix = import.meta.env.VITE_IMG_PREFIX

const tabs = computed(() => props.data?.contents || [])
const currentTab = ref(0)

const switchTab = (i) => {
  if (i !== currentTab.value) currentTab.value = i
}

const onSwiperChange = (e) => {
  currentTab.value = e.detail.current
}

const onGoodsTap = (item) => {
  uni.showToast({ title: '跳转: ' + (item?.name || ''), icon: 'none' })
}
</script>

<style scoped>
/* ================================================================
   HomeList — 仅保留无法原子化的自定义值 / 伪选择器 / 动画
   ================================================================ */
.rankingList {
  margin: 0 24rpx;
}
/* --- tab 滚动区 --- */
.scroll-view_H {
  white-space: nowrap;
}

.tabs-scroll-box {
  padding-bottom: 12rpx;
  gap: 12rpx;
}

.tabs-scroll-item {
  line-height: 42rpx;
  padding: 12rpx 32rpx;
  color: #333;
  position: relative;
  transition: color 0.25s, font-weight 0.25s;
}

/* 激活态 + 伪类装饰 (无法原子化) */
.tabsActive {
  color: #241DC2;
  position: relative;
}

.tabsActive .activeBg {
  width: 44rpx;
  height: 24rpx;
  background: #FFD01C;
  border-radius: 4rpx 16rpx 4rpx 4rpx;
  position: absolute;
  top: 60%;
  left: 85%;
  transform: translate(-50%, -50%);
  z-index: -1;
}

/* --- swiper --- */
.rankingSwiper { height: 930rpx; }

/* --- 卡片容器: 四角不对称圆角 + 内联属性 --- */
.ranking-swiper-cont {
  width: 580rpx;
  border-radius: 10rpx 60rpx 10rpx 10rpx;
  overflow: hidden;
  background: #fff;
  vertical-align: top;
}

/* --- 顶部装饰区 --- */
.ranking-itemTop {
  height: 140rpx;
  padding-left: 22rpx;
}

.ranking-itemTop-img {
  width: 64rpx;
  height: 64rpx;
}

/* --- 商品列表 --- */
.ranking-swiperList {
  padding: 32rpx 16rpx;
}

.ranking-item { margin-bottom: 36rpx; }

.ranking-item-imgBox {
  width: 218rpx;
  height: 218rpx;
  border-radius: 10rpx;
}

.ranking-item-img {
  width: 218rpx;
  height: 218rpx;
  border-radius: 10rpx;
}

.ranking-item-right {
  margin-left: 24rpx;
  min-width: 0;
}

/* --- 商品标题: line-clamp + min-height --- */
.ranking-item-title {
  line-height: 42rpx;
  min-height: 68rpx;
  color: #111;
  font-size: 28rpx;
  font-weight: 500;
  display: -webkit-box;
  line-clamp: 2;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ranking-item-priceBox { margin-top: 16rpx; }

.ranking-item-price {
  color: #241DC2;
  font-size: 32rpx;
  font-weight: 700;
  line-height: 1;
}

.ranking-item-price-yen {
  color: #241DC2;
  font-size: 20rpx;
}

.ranking-item-original {
  font-size: 20rpx;
  text-decoration-line: line-through;
  padding-left: 6rpx;
}

.ranking-item-original-yen { color: #999; }

.ranking-item-member {
  margin-top: 8rpx;
  min-height: 32rpx;
}

.ranking-empty {
  padding: 48rpx;
  color: #999;
  font-size: 24rpx;
}
</style>
