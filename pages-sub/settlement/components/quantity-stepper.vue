<template>
  <view class="stepper flex-center">
    <view class="stepper-btn" :class="{ 'stepper-btn--disabled': value <= min }" @click="handle(-1)">-</view>
    <text class="stepper-value">{{ value }}</text>
    <view class="stepper-btn" :class="{ 'stepper-btn--disabled': value >= max }" @click="handle(1)">+</view>
  </view>
</template>

<script setup>
/** 数量加减器 (赠品与加价购共用) */
const props = defineProps({
  value: { type: Number, default: 0 },
  min: { type: Number, default: 0 },
  max: { type: Number, default: 99 },
})
const emit = defineEmits(['change'])

const handle = (delta) => {
  const next = Math.min(props.max, Math.max(props.min, props.value + delta))
  if (next !== props.value) emit('change', next)
}
</script>

<style scoped>
.stepper {
  gap: 0;
  border: 1rpx solid #e5e5e5;
  border-radius: 6rpx;
  overflow: hidden;
}
.stepper-btn {
  width: 56rpx;
  height: 56rpx;
  text-align: center;
  line-height: 54rpx;
  font-size: 32rpx;
  color: #333;
  background-color: #f5f5f5;
}
.stepper-btn--disabled {
  color: #ccc;
}
.stepper-value {
  min-width: 72rpx;
  height: 56rpx;
  line-height: 56rpx;
  text-align: center;
  font-size: 28rpx;
  color: #111;
  background-color: #fff;
}
</style>
