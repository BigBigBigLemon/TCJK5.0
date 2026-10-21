<template>
  <!-- TodayPush: 今日主推, 背景图 + tab 商品卡片, 目前接口 Items 为空先做骨架 -->
  <view class="home-today-push" :style="{ backgroundImage: bgStyle }">
    <text class="home-today-push__name" v-if="items.length">{{ data.name }}</text>
    <view class="home-today-push__empty" v-else>
      {{ data.name }} (暂无数据)
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({ data: { type: Object, default: () => ({}) } })

const items = computed(() => props.data?.Items || [])

const bgStyle = computed(() => {
  const url = props.data?.navigationImgUrl
  return url ? `url(${url})` : ''
})
</script>

<style scoped>
.home-today-push {
  padding: 24rpx 32rpx;
  background-size: 100% 100%;
  min-height: 200rpx;
  display: flex;
  align-items: center;
}

.home-today-push__name {
  font-size: 28rpx;
  font-weight: 600;
  color: #111;
}

.home-today-push__empty {
  padding: 32rpx;
  text-align: center;
  color: #999;
  font-size: 24rpx;
  background: #f5f5f5;
  border-radius: 16rpx;
}
</style>
