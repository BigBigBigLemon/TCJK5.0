<template>
  <view class="home-title-bar">
    <text class="home-title-bar__main">{{ data.mainTitle }}</text>
    <text v-if="data.subTitle" class="home-title-bar__sub">{{ data.subTitle }}</text>
  </view>
</template>

<script setup>
defineProps({ data: { type: Object, default: () => ({}) } })
</script>

<style scoped>
.home-title-bar {
  padding: 24rpx 32rpx 16rpx;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.home-title-bar__main {
  font-size: 32rpx;
  font-weight: 700;
  color: #111;
}

.home-title-bar__sub {
  font-size: 24rpx;
  color: #999;
}
</style>
