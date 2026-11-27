<template>
  <view v-if="state.show" class="dialog-mask fixed inset-0 flex-center z-max" @tap="handleMask">
    <view class="dialog-box bg-white radius-xl">
      <image v-if="state.icon === 'success'" class="dialog-icon mb-md" :src="iconSuccess" mode="aspectFit" />
      <image v-else-if="state.icon === 'fail'" class="dialog-icon mb-md" :src="iconFail" mode="aspectFit" />

      <text v-if="state.title" class="dialog-title font-w700 text-color-regular mb-sm text-center">{{ state.title }}</text>
      <text v-if="state.content" class="dialog-content text-lg text-color-secondary text-center mb-lg">{{ state.content }}</text>

      <view v-if="state.buttons.length" class="dialog-buttons flex w-full gap-md">
        <view
          v-for="(btn, index) in state.buttons"
          :key="index"
          class="dialog-btn flex-1 text-center bg-white box-border"
          :class="{
            'dialog-btn--plain': btn.plain,
            'dialog-btn--solid': !btn.plain,
            'text-color-inverse': !btn.plain,
            'dialog-btn--pressed': pressedIdx === index
          }"
          @touchstart="pressedIdx = index"
          @touchend="pressedIdx = -1"
          @touchcancel="pressedIdx = -1"
          @tap="handleAction(btn)"
        >{{ btn.text }}</view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { state, dialog } from '@/utils/dialog'
import iconSuccess from '@/static/images/icons/icon-success.png'
import iconFail from '@/static/images/icons/icon-fail.png'

// Skyline 不支持 :active 伪类, 用 JS touch 事件替代
const pressedIdx = ref(-1)

const handleMask = () => {
  if (state.onMask) dialog.hide()
}

const handleAction = (btn) => {
  const ret = btn.onClick?.()
  if (ret !== false) dialog.hide()
}
</script>

<style scoped>
.dialog-mask {
  background-color: rgba(0, 0, 0, 0.5);
}

.dialog-box {
  width: 600rpx;
  padding: 48rpx 40rpx 32rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.dialog-icon {
  width: 120rpx;
  height: 120rpx;
}

.dialog-title {
  font-size: 34rpx;
}

.dialog-content {
  line-height: 1.6;
}

.dialog-btn {
  height: 80rpx;
  line-height: 80rpx;
  font-size: 30rpx;
  color: #1890ff;
  border: 2rpx solid #1890ff;
  border-radius: 40rpx;
  transition: opacity 0.15s;
}

/* Skyline 不支持 :active, 用 JS class 替代 */
.dialog-btn--pressed {
  opacity: 0.7;
}

.dialog-btn--solid {
  background-color: #1890ff;
  border-color: #1890ff;
}
</style>
