<template>
  <!-- Channel: 商品频道, 多 tab + 瀑布流两列, 接口 Contents.Items 同时含 goods 和 advs -->
  <view class="home-channel" v-if="tabs.length">
    <!-- tab -->
    <scroll-view scroll-x class="home-channel__tabs" scroll-with-animation>
      <view v-for="(tab, i) in tabs" :key="i" class="home-channel__tab" :class="{ active: currentTab === i }"
        @tap="switchTab(i)">
        {{ tab.firstTitle }}
      </view>
    </scroll-view>

    <!-- 两列瀑布流 -->
    <view class="home-channel__grid">
      <view class="home-channel__col">
        <template v-for="(item, idx) in leftItems" :key="'l' + idx">
          <!-- 商品 -->
          <view v-if="item.Type === 'goods'" class="home-channel__card home-channel__card--goods"
            @click="goDetail(item)">
            <image class="home-channel__goods-img"
              :src="item.logo ? 'https://tcjk-dev.oss-cn-beijing.aliyuncs.com/' + item.logo : ''" mode="aspectFill" />
            <text class="home-channel__goods-title">{{ item.name }}</text>
            <text class="home-channel__goods-price">¥{{ (item.normalFinalTPrice / 100).toFixed(2) }}</text>
          </view>
          <!-- 广告 -->
          <view v-else-if="item.Type === 'advs'" class="home-channel__card home-channel__card--adv"
            @click="goAdv(item)">
            <image class="home-channel__adv-img" :src="item.Advcon?.[0]?.Pic" mode="widthFix" />
            <text v-if="item.Name" class="home-channel__adv-name">{{ item.Name }}</text>
          </view>
        </template>
      </view>
      <view class="home-channel__col">
        <template v-for="(item, idx) in rightItems" :key="'r' + idx">
          <view v-if="item.Type === 'goods'" class="home-channel__card home-channel__card--goods"
            @click="goDetail(item)">
            <image class="home-channel__goods-img"
              :src="item.logo ? 'https://tcjk-dev.oss-cn-beijing.aliyuncs.com/' + item.logo : ''" mode="aspectFill" />
            <text class="home-channel__goods-title">{{ item.name }}</text>
            <text class="home-channel__goods-price">¥{{ (item.normalFinalTPrice / 100).toFixed(2) }}</text>
          </view>
          <view v-else-if="item.Type === 'advs'" class="home-channel__card home-channel__card--adv"
            @click="goAdv(item)">
            <image class="home-channel__adv-img" :src="item.Advcon?.[0]?.Pic" mode="widthFix" />
            <text v-if="item.Name" class="home-channel__adv-name">{{ item.Name }}</text>
          </view>
        </template>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps({ data: { type: Object, default: () => ({}) } })

const tabs = computed(() => props.data?.Contents || [])
const currentTab = ref(0)

// 把当前 tab 的 Items 按奇偶分到左右两列做瀑布流
const currentItems = computed(() => tabs.value[currentTab.value]?.Items || [])
const leftItems = computed(() => currentItems.value.filter((_, i) => i % 2 === 0))
const rightItems = computed(() => currentItems.value.filter((_, i) => i % 2 === 1))

const switchTab = (i) => { currentTab.value = i }

const goDetail = (item) => {
  if (!item?.productCode) return
  uni.showToast({ title: '跳转: ' + item.productCode, icon: 'none' })
}
const goAdv = (item) => {
  uni.showToast({ title: '跳转广告: ' + (item.Name || ''), icon: 'none' })
}
</script>

<style scoped>
.home-channel {
  padding: 16rpx 0;
}

.home-channel__tabs {
  white-space: nowrap;
  padding: 0 24rpx 16rpx;
}

.home-channel__tab {
  display: inline-block;
  padding: 10rpx 20rpx;
  margin-right: 12rpx;
  font-size: 26rpx;
  color: #666;
  border: 1rpx solid #ddd;
  border-radius: 24rpx;
}

.home-channel__tab.active {
  color: #fff;
  background: #111;
  border-color: #111;
}

.home-channel__grid {
  display: flex;
  gap: 16rpx;
  padding: 0 16rpx;
}

.home-channel__col {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.home-channel__card {
  border-radius: 12rpx;
  overflow: hidden;
  background: #fff;
}

.home-channel__goods-img {
  width: 100%;
  height: 280rpx;
  background: #f5f5f5;
}

.home-channel__goods-title {
  font-size: 24rpx;
  color: #111;
  padding: 8rpx 12rpx 4rpx;
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.home-channel__goods-price {
  font-size: 26rpx;
  font-weight: 600;
  color: #f60;
  padding: 0 12rpx 12rpx;
  display: block;
}

.home-channel__adv-img {
  width: 100%;
  display: block;
}

.home-channel__adv-name {
  font-size: 22rpx;
  color: #666;
  padding: 4rpx 12rpx 8rpx;
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
