<template>
  <!-- List: 热销排行榜, 多 tab + swiper 双向联动 + 商品排行 -->
  <view class="home-list" v-if="tabs.length">
    <!-- tab 横向滚动 -->
    <scroll-view
      scroll-x
      class="home-list__tabs"
      scroll-with-animation
      :scroll-into-view="'nav' + currentTab"
    >
      <view
        v-for="(tab, i) in tabs"
        :key="i"
        :id="'nav' + i"
        class="home-list__tab"
        :class="{ active: currentTab === i }"
        @tap="switchTab(i)"
      >
        {{ tab.firstTitle }}
      </view>
    </scroll-view>

    <!-- swiper 内容 -->
    <swiper
      class="home-list__swiper"
      :current="currentTab"
      circular
      @change="onSwiperChange"
    >
      <swiper-item v-for="(tab, ti) in tabs" :key="ti" class="home-list__panel">
        <!-- 背景图 (用 <image> 叠, 小程序 CSS background-image 不支持远程) -->
        <image
          v-if="tab.backgroundImg"
          class="home-list__panel-bg"
          :src="tab.backgroundImg"
          mode="scaleToFill"
        />
        <view class="home-list__panel-inner">
          <view v-if="tab.Items?.length" class="home-list__items">
            <view
              v-for="(item, ii) in tab.Items"
              :key="ii"
              class="home-list__row"
              @click="onGoodsTap(item)"
            >
              <image
                class="home-list__img"
                :src="imgPrefix + item.logo"
                mode="widthFix"
              />
              <view class="home-list__info">
                <text class="home-list__rank" :class="'home-list__rank--' + (ii + 1)">
                  {{ ii + 1 }}
                </text>
                <text class="home-list__name">{{ item.name }}</text>
                <view class="home-list__price-row">
                  <text class="home-list__price-symbol">¥</text>
                  <text class="home-list__price-now">{{ ((item.normalFinalTPrice || 0) / 100).toFixed(2) }}</text>
                  <text
                    v-if="hasOriginal(item)"
                    class="home-list__price-origin"
                  >¥{{ ((item.normalFinalPrice || 0) / 100).toFixed(2) }}</text>
                </view>
                <!-- TODO: MemberPrice 会员价组件 -->
                <!-- <MemberPrice :item="item" /> -->
              </view>
            </view>
          </view>
          <view v-else class="home-list__empty">暂无数据</view>
        </view>
      </swiper-item>
    </swiper>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps({ data: { type: Object, default: () => ({}) } })

const imgPrefix = 'https://tcjk-dev.oss-cn-beijing.aliyuncs.com/'

const tabs = computed(() => props.data?.contents || [])
const currentTab = ref(0)

const switchTab = (i) => {
  if (i !== currentTab.value) currentTab.value = i
}

// swiper 滑动 → tab 同步
const onSwiperChange = (e) => {
  currentTab.value = e.detail.current
}

const hasOriginal = (item) => {
  return item.normalFinalPrice > item.normalFinalTPrice
}

const onGoodsTap = (item) => {
  uni.showToast({ title: '跳转: ' + (item?.name || item?.productCode || ''), icon: 'none' })
}
</script>

<style scoped>
.home-list {
  padding: 16rpx 0;
}

/* ===== tab ===== */
.home-list__tabs {
  white-space: nowrap;
  padding: 0 24rpx;
}

.home-list__tab {
  display: inline-block;
  padding: 12rpx 24rpx;
  font-size: 28rpx;
  color: #666;
  position: relative;
  transition: color 0.2s, font-weight 0.2s;
}

.home-list__tab.active {
  color: #111;
  font-weight: 700;
}

.home-list__tab.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 32rpx;
  height: 6rpx;
  border-radius: 3rpx;
  background: #ff9500;
}

/* ===== swiper ===== */
.home-list__swiper {
  width: 100%;
}

.home-list__panel {
  position: relative;
  height: auto;
  overflow: hidden;
}

.home-list__panel-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
}

.home-list__panel-inner {
  position: relative;
  z-index: 1;
  padding: 24rpx;
}

/* ===== 排行列表 ===== */
.home-list__items {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.home-list__row {
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 16rpx;
  background: rgba(255, 255, 255, 0.85);
  border-radius: 16rpx;
}

.home-list__img {
  width: 140rpx;
  height: 140rpx;
  border-radius: 12rpx;
  background: #f5f5f5;
  flex-shrink: 0;
}

.home-list__info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
  min-width: 0;
}

.home-list__rank {
  font-size: 22rpx;
  font-weight: 700;
  color: #999;
}

.home-list__rank--1 { color: #ff4d4f; }
.home-list__rank--2 { color: #fa8c16; }
.home-list__rank--3 { color: #ffc53d; }

.home-list__name {
  font-size: 28rpx;
  font-weight: 500;
  color: #111;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.home-list__price-row {
  display: flex;
  align-items: baseline;
  gap: 6rpx;
}

.home-list__price-symbol {
  font-size: 22rpx;
  color: #f60;
  font-weight: 600;
}

.home-list__price-now {
  font-size: 30rpx;
  color: #f60;
  font-weight: 700;
  line-height: 1;
}

.home-list__price-origin {
  font-size: 22rpx;
  color: #999;
  text-decoration: line-through;
}

.home-list__empty {
  padding: 32rpx;
  text-align: center;
  color: #999;
  font-size: 24rpx;
}
</style>
