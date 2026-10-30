<template>
  <view class="home-title-bar flex-col">
    <text class="home-title-bar__main text-xl font-bold text-primary">{{ data.mainTitle }}</text>
    <text v-if="data.subTitle" class="home-title-bar__sub text-base text-tertiary">{{ data.subTitle }}</text>
  </view>
</template>

<script setup>
defineProps({ data: { type: Object, default: () => ({}) } })
</script>

<style scoped>
.home-title-bar {
  gap: 8rpx;
}
</style>
