<template>
  <custom-navbar title="隐私管理" />
  <view class="root">
    <view class="section-title">推荐管理</view>
    <view class="list-card">
      <view class="list-item">
        <view class="title">个性化内容推荐</view>
        <switch :checked="personalized" color="#241DC2" @change="onSwitchChange" style="transform:scale(0.7)" />
      </view>
    </view>
    <view class="tip-text">
      关闭后将无法收到个性化内容推荐，建议开启以提升您浏览或购物体验。
      <text class="link">内容推荐算法说明</text>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'

const STORAGE_KEY = 'privacy_personalized_recommend'
const personalized = ref(uni.getStorageSync(STORAGE_KEY) !== false)

const onSwitchChange = (e) => {
  personalized.value = e.detail.value
  uni.setStorageSync(STORAGE_KEY, personalized.value)
}
</script>

<style scoped>
.root {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 32rpx;
}

.section-title {
  color: #757575;
  font-size: 24rpx;
  padding-bottom: 24rpx;
}

.list-card {
  background: #fff;
  border-radius: 20rpx;
  padding: 0 32rpx;
}

.list-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 32rpx 0;
}

.list-item .title {
  color: #111;
  font-size: 28rpx;
  font-weight: 500;
}

.tip-text {
  padding-top: 24rpx;
  color: #757575;
  font-size: 24rpx;
  line-height: 36rpx;
}

.tip-text .link {
  color: #241DC2;
}
</style>
