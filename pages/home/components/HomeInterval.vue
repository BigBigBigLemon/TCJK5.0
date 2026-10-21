<template>
  <view class="home-interval" :style="{ height: height }"></view>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({ data: { type: Object, default: () => ({}) } })


const height = computed(() => {
  const ratio = Number(props.data?.ratio)
  if (!ratio) return '0rpx'
  return `${(750 / ratio).toFixed(2)}rpx`
})
</script>

<style scoped>
.home-interval {
  width: 100%;
}
</style>
