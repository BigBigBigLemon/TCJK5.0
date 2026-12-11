<template>
  <!-- MultiImageElastic: 弹性多图 banner, 通常 1-2 张图并排 -->
  <view class="home-elastic flex overflow-hidden" >
    <image v-for="(ad, i) in advertisements" :key="i" class="home-elastic__img flex-1 h-full" :src="ad.logo" mode="widthFix"
      @click="handleJump(ad)" />
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { navigate } from '@/utils/navigator'

const props = defineProps({ data: { type: Object, default: () => ({}) } })
const emit = defineEmits(['open-login'])

const advertisements = computed(() => props.data?.advertisements || [])

// 统一跳转入口 — 复用 navigator.js 统一处理 http→webview / hash→本地页 / needLogin
const handleJump = (ad) => {
  const url = ad?.url || ad?.ActionVal
  if (!url) return
  if (!navigate(url)) emit('open-login')
}
</script>

<style scoped>
.home-elastic {
  margin: 0 24rpx;
}
</style>
