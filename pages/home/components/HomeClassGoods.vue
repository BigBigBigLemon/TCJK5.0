<template>
  <!-- ClassGoods: 精选推荐货架, 多 tab + swiper 商品列表 -->
  <view class="home-class-goods" v-if="tabs.length">
    <!-- tab 横向滚动 -->
    <scroll-view scroll-x class="home-class-goods__tabs" scroll-with-animation :scroll-into-view="'nav' + currentTab">
      <view v-for="(tab, i) in tabs" :key="i" :id="'nav' + i" class="home-class-goods__tab"
        :class="{ active: currentTab === i }" @tap="switchTab(i)">
        {{ tab.firstTitle }}
        <view v-if="currentTab === i" class="home-class-goods__tab-line"></view>
      </view>
    </scroll-view>

    <!-- swiper 商品 -->
    <swiper v-if="currentItems.length" class="home-class-goods__swiper" :current="currentTab"
      :style="{ height: swiperHeight }">
      <swiper-item v-for="(tab, ti) in tabs" :key="ti">
        <scroll-view scroll-x class="home-class-goods__scroll">
          <view v-for="(item, ii) in tab.Items" :key="ii" class="home-class-goods__item" @click="goDetail(item)">
            <image class="home-class-goods__img"
              :src="item.logo ? imgPrefix + item.logo : ''" mode="aspectFill" />
            <text class="home-class-goods__title">{{ item.name }}</text>
            <view class="home-class-goods__price-row">
              <text class="home-class-goods__price">¥{{ (item.normalFinalTPrice / 100).toFixed(2) }}</text>
              <text v-if="item.normalFinalPrice > item.normalFinalTPrice" class="home-class-goods__price-original">¥{{
                (item.normalFinalPrice / 100).toFixed(2) }}</text>
            </view>
          </view>
        </scroll-view>
      </swiper-item>
    </swiper>
    <view v-else class="home-class-goods__empty">暂无数据</view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps({ data: { type: Object, default: () => ({}) } })

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const tabs = computed(() => props.data?.contents || [])
const currentTab = ref(0)
const swiperHeight = ref('280rpx')

const currentItems = computed(() => tabs.value[currentTab.value]?.Items || [])

const switchTab = (i) => {
  currentTab.value = i
}

const goDetail = (item) => {
  if (!item?.productCode) return
  uni.showToast({ title: '跳转: ' + item.productCode, icon: 'none' })
  // TODO: navigateTo 商品详情页
}
</script>

<style scoped>
.home-class-goods {
  padding: 16rpx 0;
}

.home-class-goods__tabs {
  white-space: nowrap;
  padding: 0 24rpx;
}

.home-class-goods__tab {
  display: inline-block;
  padding: 12rpx 24rpx;
  font-size: 28rpx;
  color: #666;
  position: relative;
}

.home-class-goods__tab.active {
  color: #111;
  font-weight: 600;
}

.home-class-goods__tab-line {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 32rpx;
  height: 4rpx;
  background: #111;
  border-radius: 2rpx;
}

.home-class-goods__swiper {
  width: 100%;
}

.home-class-goods__scroll {
  white-space: nowrap;
  padding: 16rpx 24rpx;
}

.home-class-goods__item {
  display: inline-block;
  width: 200rpx;
  margin-right: 16rpx;
  vertical-align: top;
}

.home-class-goods__img {
  width: 200rpx;
  height: 200rpx;
  border-radius: 12rpx;
  background: #f5f5f5;
}

.home-class-goods__title {
  display: block;
  font-size: 24rpx;
  color: #111;
  margin-top: 8rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.home-class-goods__price-row {
  margin-top: 4rpx;
}

.home-class-goods__price {
  font-size: 26rpx;
  font-weight: 600;
  color: #f60;
}

.home-class-goods__price-original {
  font-size: 22rpx;
  color: #999;
  text-decoration: line-through;
  margin-left: 8rpx;
}

.home-class-goods__empty {
  padding: 32rpx;
  text-align: center;
  color: #999;
  font-size: 24rpx;
}
</style>
