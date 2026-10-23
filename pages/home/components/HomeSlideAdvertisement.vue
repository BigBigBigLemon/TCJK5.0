<template>
  <!-- SlideAdvertisement: swiper 多图滑动 banner -->
  <view class="home-slide">
    <swiper class="home-slide__swiper" :style="{ height: height }" autoplay interval="3000" circular
      @change="current = $event.detail.current">
      <swiper-item v-for="(ad, i) in advertisements" :key="i">
        <image class="home-slide__img" :src="ad.logo" mode="scaleToFill" @click="handleJump(ad)" />
      </swiper-item>
    </swiper>
    <view v-if="advertisements.length > 1" class="indicator">
      {{ current + 1 }}/{{ advertisements.length }}
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps({ data: { type: Object, default: () => ({}) } })

const advertisements = computed(() => props.data?.advertisements || [])
const current = ref(0)

// 4.0 原写法: Math.floor(686 / item.ratio)
const height = computed(() => {
  const ratio = Number(props.data?.ratio)
  if (!ratio) return '200rpx'
  return `${Math.floor(686 / ratio)}rpx`
})

// 同 MultiImageElastic, 先占位
const handleJump = (ad) => {
  if (!ad?.url) return
  uni.showToast({ title: '跳转开发中: ' + (ad.moduleName || ad.actionType || ''), icon: 'none' })
}
</script>

<style scoped>
.home-slide {
  position: relative;
}

.home-slide__swiper {
  width: 100%;
  border-radius: 16rpx;
  overflow: hidden;
}

.home-slide__img {
  width: 100%;
  height: 100%;
  display: block;
}

.indicator {
  position: absolute;
  bottom: 20rpx;
  right: 36rpx;
  min-width: 80rpx;
  padding: 0 16rpx;
  height: 36rpx;
  border-radius:50rpx;
  background: rgba(255, 255, 255, 0.5);
  border: 1rpx solid rgba(204, 204, 204, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;
  letter-spacing: 2px;
}
</style>
