<template>
  <!-- List (Ranking): 热销排行榜 -->
  <view class="rankingList">
    <!-- tab 横向滚动 (sticky, 灰色条) -->
    <scroll-view scroll-x class="scroll-view_H z-50" scroll-with-animation>
      <view class="tabs-scroll-box flex gap-12rpx pb-12rpx">
        <view v-for="(tab, i) in tabs" :key="i"
          class="tabs-scroll-item inline-block text-center font-w700 transition-colors"
          :class="{ tabsActive: currentTab === i }" @tap="switchTab(i)">
          {{ tab.firstTitle }}
          <view class="activeBg" />
        </view>
      </view>
    </scroll-view>

    <!-- swiper -->
    <swiper class="rankingSwiper" :current="currentTab" circular :autoplay="false" next-margin="68rpx"
      @change="onSwiperChange">
      <swiper-item v-for="(tab, ti) in tabs" :key="ti">
        <view class="ranking-swiper-cont bg-card inline-block vertical-top">
          <view class="ranking-itemTop flex  relative"
            :style="{ backgroundImage: `url('${tab.backgroundImg}')`, backgroundSize: '100% 100%' }">
            <image v-if="tab.tabLogo" class="ranking-itemTop-img flex-shrink-0" :src="imgPrefix + tab.tabLogo"
              mode="aspectFit" />
            <view v-else class="ranking-itemTop-img" />
          </view>

          <!-- 商品列表 -->
          <scroll-view v-if="tab.Items?.length" scroll-y class="ranking-swiperList">
            <view v-for="(listItem, listIndex) in tab.Items" :key="listIndex" class="ranking-item"
              @click="onGoodsTap(listItem)">
              <view class="ranking-item-imgBox flex-shrink-0">
                <image class="ranking-item-img" :src="imgPrefix + listItem.logo" mode="aspectFill" lazy-load />
              </view>
              <view class="ranking-item-right">
                <text class="ranking-item-title">{{ listItem.name }}</text>
                <view class="ranking-item-priceBox">
                  <text class="ranking-item-price num-font">￥{{ formatMoney(listItem.normalFinalTPrice) }}</text>
                  <text v-if="listItem.normalFinalPrice > listItem.normalFinalTPrice" class="ranking-item-original num-font">
                    ￥{{ formatMoney(listItem.normalFinalPrice) }}
                  </text>
                </view>
                <member-price :item="listItem" />
              </view>
            </view>
          </scroll-view>
          <view v-else class="ranking-empty text-center text-base text-color-tertiary">暂无数据</view>
        </view>
      </swiper-item>
    </swiper>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { formatMoney } from '@/utils'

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
  if (!item?.productCode) return
  uni.navigateTo({ url: `/pages-sub/product/detail?productCode=${item.productCode}` })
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

/* --- swiper ---
   卡片间隔实现: swiper-item 宽度/位移由原生 swiper 接管, 在它上面设 margin 无效
   item 可视宽 = swiper 宽 (750 − 容器 margin 48) − next-margin 88 = 614rpx
   卡片宽 = 614 − 14(间隔) = 600rpx, 想调间隔就改卡片宽度 */
.rankingSwiper {
  height: 930rpx;
}

/* --- 卡片容器: 四角不对称圆角 + 内联属性 --- */
.ranking-swiper-cont {
  width: 600rpx;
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

.ranking-item {
  display: flex;
  margin-bottom: 36rpx;
  gap: 24rpx;
}

.ranking-item-imgBox {
  width: 218rpx;
  height: 218rpx;
  border-radius: 10rpx;
  background-color: #f5f5f5;
  overflow: hidden;
}

.ranking-item-img {
  width: 100%;
  height: 100%;
}

.ranking-item-right {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.ranking-item-title {
  font-size: 28rpx;
  font-weight: 500;
  line-height: 42rpx;
  color: #111;
  overflow: hidden;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  line-clamp: 2;
  -webkit-line-clamp: 2;
  min-height: 68rpx;
}

.ranking-item-priceBox {
  display: flex;
  align-items: baseline;
  margin-top: 12rpx;
}

.ranking-item-price {
  font-size: 32rpx;
  font-weight: 700;
  color: #241DC2;
}

.ranking-item-original {
  margin-left: 6rpx;
  font-size: 20rpx;
  color: #999;
  text-decoration: line-through;
}

.ranking-empty {
  padding: 48rpx;
  color: #999;
  font-size: 24rpx;
}
</style>
