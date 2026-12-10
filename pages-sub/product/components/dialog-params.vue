<template>
  <half-sheet :show="show" @update:show="emit('update:show', $event)" title="产品参数">
    <view class="dp-list">
      <view v-for="(item, i) in params" :key="i" class="dp-item">
        <image class="dp-item__img" :src="imgPrefix + item.picUrlName" mode="aspectFill" lazy-load />
        <text class="dp-item__label">{{ item.label }}</text>
        <text class="dp-item__value">{{ item.value }}</text>
      </view>
    </view>
  </half-sheet>
</template>

<script setup>
const props = defineProps({
  show: { type: Boolean, default: false },
  params: { type: Array, default: () => [] },
})

const emit = defineEmits(['update:show'])

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
</script>

<style scoped>
.dp-list {
  padding: 0 32rpx;
}

.dp-item {
  display: flex;
  align-items: center;
  border-bottom: 1rpx solid #F5F5F5;
  padding: 32rpx 0;
}

.dp-item:last-child {
  border-bottom: none;
}

.dp-item__img {
  flex-shrink: 0;
  width: 56rpx;
  height: 56rpx;
  margin-right: 48rpx;
}

.dp-item__label {
  flex-shrink: 0;
  line-height: 36rpx;
  font-size: 24rpx;
  color: #757575;
}

.dp-item__value {
  margin-left: 68rpx;
  line-height: 36rpx;
  font-size: 22rpx;
  font-weight: 700;
}
</style>
