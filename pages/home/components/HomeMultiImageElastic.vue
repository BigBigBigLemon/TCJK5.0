<template>
  <!-- MultiImageElastic: 弹性多图 banner, 通常 1-2 张图并排 -->
  <view class="home-elastic" :style="{ height: height }">
    <image v-for="(ad, i) in advertisements" :key="i" class="home-elastic__img" :src="ad.logo" mode="widthFix"
      @click="handleJump(ad)" />
  </view>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({ data: { type: Object, default: () => ({}) } })

const advertisements = computed(() => props.data?.advertisements || [])

// 4.0 原写法: Math.floor(750 / item.ratio) 得 rpx 高度
const height = computed(() => {
  const ratio = Number(props.data?.ratio)
  if (!ratio) return '200rpx'
  return `${Math.floor(750 / ratio)}rpx`
})

// 统一跳转入口 - 先占位, 后续从 4.0 的 jumpHandel 迁过来
const handleJump = (ad) => {
  if (!ad?.url) return
  uni.showToast({ title: '跳转开发中: ' + (ad.moduleName || ad.actionType || ''), icon: 'none' })
  // TODO: 接入 advsJump, 按 ActionType 分发跳转
  // ProductDetail / ProductList / Kill / Booking / CouponRedemptionCenter / Website
}
</script>

<style scoped>
.home-elastic {
  display: flex;
  gap: 16rpx;
  padding: 0 16rpx;
  overflow: hidden;
}

.home-elastic__img {
  flex: 1;
  height: 100%;
  border-radius: 12rpx;
}
</style>
