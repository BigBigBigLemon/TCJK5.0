<template>
  <!-- FlipEffect: 翻转卡模块, 按 templateType 选不同配色, 目前先做简化版主图+副图 -->
  <view class="home-flip" @click="handleJump">
    <image class="home-flip__main" :src="data.mainPic" mode="widthFix" />
    <image v-if="data.secPic" class="home-flip__sec" :src="data.secPic" mode="widthFix" />
    <text v-if="data.name" class="home-flip__name">{{ data.name }}</text>
  </view>
</template>

<script setup>
const props = defineProps({ data: { type: Object, default: () => ({}) } })

const handleJump = () => {
  if (!props.data?.productId) return
  uni.showToast({ title: '跳转商品: ' + props.data.productId, icon: 'none' })
  // TODO: 统一跳转到商品详情
}
</script>

<style scoped>
.home-flip {
  padding: 16rpx;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.home-flip__main {
  width: 100%;
  border-radius: 16rpx;
}

.home-flip__sec {
  width: 100%;
  border-radius: 16rpx;
}

.home-flip__name {
  font-size: 24rpx;
  color: #666;
  text-align: center;
}
</style>
