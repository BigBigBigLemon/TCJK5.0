<template>
  <view v-if="state.show" class="dialog-mask" @tap="handleMask">
    <view class="dialog-box" @tap.stop>
      <image v-if="state.icon === 'success'" class="dialog-icon" :src="iconSuccess" mode="aspectFit" />
      <image v-else-if="state.icon === 'fail'" class="dialog-icon" :src="iconFail" mode="aspectFit" />

      <text v-if="state.title" class="dialog-title">{{ state.title }}</text>
      <text v-if="state.content" class="dialog-content">{{ state.content }}</text>

      <view v-if="state.buttons.length" class="dialog-buttons">
        <view
          v-for="(btn, index) in state.buttons"
          :key="index"
          class="dialog-btn"
          :class="{
            'dialog-btn--plain': btn.plain,
            'dialog-btn--solid': !btn.plain
          }"
          @tap="handleAction(btn)"
        >{{ btn.text }}</view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { state, dialog } from '@/utils/dialog'
import iconSuccess from '@/static/images/icons/icon-success.png'
import iconFail from '@/static/images/icons/icon-fail.png'

const handleMask = () => {
  if (state.onMask) dialog.hide()
}

const handleAction = (btn) => {
  const ret = btn.onClick?.()
  if (ret !== false) dialog.hide()
}
</script>

<style lang="scss" scoped>
.dialog-mask {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 9999;
}

.dialog-box {
  width: 600rpx;
  padding: 48rpx 40rpx 32rpx;
  background-color: #ffffff;
  border-radius: 24rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.dialog-icon {
  width: 120rpx;
  height: 120rpx;
  margin-bottom: 24rpx;
}

.dialog-title {
  font-size: 34rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 16rpx;
  text-align: center;
}

.dialog-content {
  font-size: 28rpx;
  color: #666;
  line-height: 1.6;
  text-align: center;
  margin-bottom: 32rpx;
}

.dialog-buttons {
  display: flex;
  width: 100%;
  gap: 24rpx;
}

.dialog-btn {
  flex: 1;
  height: 80rpx;
  line-height: 80rpx;
  text-align: center;
  font-size: 30rpx;
  color: #1890ff;
  background-color: #ffffff;
  border: 2rpx solid #1890ff;
  border-radius: 40rpx;
  transition: opacity 0.15s;
  box-sizing: border-box;
}

.dialog-btn:active {
  opacity: 0.7;
}

.dialog-btn--solid {
  color: #ffffff;
  background-color: #1890ff;
  border-color: #1890ff;
}
</style>
