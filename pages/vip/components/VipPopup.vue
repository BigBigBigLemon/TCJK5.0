<template>
  <half-sheet :show="sheetShow" @update:show="handleClose">
    <!-- header: 标题 + 关闭按钮 -->
    <template v-if="title || $slots.header">
      <view class="vip-popup__header flex items-center box-border">
        <slot name="header">
          <text class="vip-popup__title text-lg font-semibold">{{ title }}</text>
        </slot>
        <view class="vip-popup__close flex-center" @tap="handleClose">
          <text class="vip-popup__close-icon">✕</text>
        </view>
      </view>
    </template>

    <!-- body wrapper: 统一左右 36rpx padding -->
    <view class="vip-popup__body box-border">
      <slot />
    </view>
  </half-sheet>
</template>

<script setup>
import { ref, watch } from 'vue'
import halfSheet from '@/components/half-sheet/half-sheet.vue'

const props = defineProps({
  show: { type: Boolean, default: false },
  title: { type: String, default: '' },
})
const emit = defineEmits(['update:show', 'close'])

const sheetShow = ref(props.show)
watch(() => props.show, (val) => { sheetShow.value = val })

const handleClose = () => {
  emit('update:show', false)
  emit('close')
}
</script>

<style scoped>
.vip-popup__header {
  height: 96rpx;
  padding: 0 32rpx;
  border-bottom: 1rpx solid #f0f0f0;
  position: relative;
}

.vip-popup__title {
  flex: 1;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #222;
  font-size: 32rpx;
}

.vip-popup__body {
  padding: 0 36rpx;
}

.vip-popup__close {
  position: absolute;
  right: 0;
  top: 0;
  width: 96rpx;
  height: 96rpx;
}

.vip-popup__close-icon {
  font-size: 36rpx;
  color: #999;
  line-height: 1;
}
</style>
