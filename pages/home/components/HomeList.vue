<template>
  <!-- List: 热销排行榜, 多 tab + 背景图 + 商品排行 -->
  <view class="home-list" v-if="tabs.length">
    <!-- tab 横向滚动 -->
    <scroll-view scroll-x class="home-list__tabs" scroll-with-animation :scroll-into-view="'nav' + currentTab">
      <view v-for="(tab, i) in tabs" :key="i" :id="'nav' + i" class="home-list__tab"
        :class="{ active: currentTab === i }" @tap="switchTab(i)">
        {{ tab.firstTitle }}
        <view v-if="currentTab === i" class="home-list__tab-line"></view>
      </view>
    </scroll-view>

    <!-- swiper -->
    <swiper class="home-list__swiper" :current="currentTab" circular>
      <swiper-item v-for="(tab, ti) in tabs" :key="ti">
        <view class="home-list__panel"
          :style="{ backgroundImage: tab.backgroundImg ? `url(${tab.backgroundImg})` : '' }">
          <view v-if="tab.Items.length" class="home-list__items">
            <view v-for="(item, ii) in tab.Items" :key="ii" class="home-list__row" @click="goDetail(item)">
              <image class="home-list__img"
                :src="item.logo ? 'https://tcjk-dev.oss-cn-beijing.aliyuncs.com/' + item.logo : ''" mode="widthFix" />
              <view class="home-list__info">
                <text class="home-list__rank">{{ ii + 1 }}</text>
                <text class="home-list__name">{{ item.name }}</text>
                <view class="home-list__price-row">
                  <text class="home-list__price">¥{{ (item.normalFinalTPrice / 100).toFixed(2) }}</text>
                  <text v-if="item.normalFinalPrice > item.normalFinalTPrice" class="home-list__price-original">¥{{
                    (item.normalFinalPrice / 100).toFixed(2) }}</text>
                </view>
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

const tabs = computed(() => props.data?.contents || [])
const currentTab = ref(0)

const switchTab = (i) => { currentTab.value = i }

const goDetail = (item) => {
  if (!item?.productCode) return
  uni.showToast({ title: '跳转: ' + item.productCode, icon: 'none' })
}
</script>

<style scoped>
.home-list {
  padding: 16rpx 0;
}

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
}

.home-list__tab.active {
  color: #111;
  font-weight: 600;
}

.home-list__tab-line {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 32rpx;
  height: 4rpx;
  background: #111;
  border-radius: 2rpx;
}

.home-list__panel {
  padding: 24rpx;
  background-size: 100% auto;
  min-height: 200rpx;
}

.home-list__row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 16rpx 0;
}

.home-list__img {
  width: 120rpx;
  height: 120rpx;
  border-radius: 12rpx;
  background: #f5f5f5;
  flex-shrink: 0;
}

.home-list__info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.home-list__rank {
  font-size: 24rpx;
  font-weight: 700;
  color: #f60;
}

.home-list__name {
  font-size: 26rpx;
  color: #111;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.home-list__price {
  font-size: 24rpx;
  font-weight: 600;
  color: #f60;
}

.home-list__price-original {
  font-size: 20rpx;
  color: #999;
  text-decoration: line-through;
  margin-left: 8rpx;
}

.home-list__empty {
  padding: 32rpx;
  text-align: center;
  color: #999;
  font-size: 24rpx;
}
</style>
