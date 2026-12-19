<template>
  <view class="home-title-bar flex-col">
    <text class="home-title-bar__main text-xl font-w900 text-color-primary">{{ data.mainTitle }}</text>
    <text v-if="data.subTitle" class="home-title-bar__sub text-base text-color-tertiary">{{ data.subTitle }}</text>
  </view>
</template>

<script setup>
defineProps({ data: { type: Object, default: () => ({}) } })
</script>

<style scoped>
.home-title-bar {
  margin: 12rpx 24rpx;
  gap: 2rpx;
}
</style>
