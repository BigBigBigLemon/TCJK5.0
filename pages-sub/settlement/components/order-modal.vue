<template>
  <view v-if="show" class="modal-mask" @click="close">
    <view class="modal-box" @click.stop>
      <view v-if="showClose" class="modal-close" @click="close">
        <uni-icons type="closeempty" size="36" color="#111"></uni-icons>
      </view>
      <text class="modal-title">{{ title }}</text>
      <text class="modal-content" v-if="content">{{ content }}</text>
      <view class="modal-items" v-if="items.length">
        <text class="modal-item" v-for="(line, index) in items" :key="index">{{ line }}</text>
      </view>
      <view class="modal-btns">
        <view
          class="modal-btn"
          v-for="(btn, index) in buttons"
          :key="index"
          :class="{ 'modal-btn--primary': !btn.plain }"
          @click="handleAction(btn)"
        >{{ btn.text }}</view>
      </view>
    </view>
  </view>
</template>

<script setup>
/** 居中确认弹窗 (复用旧 CommonPopup / 地址确认 uni-popup 视觉) */
defineProps({
  show: { type: Boolean, default: false },
  title: { type: String, default: '' },
  content: { type: String, default: '' },
  items: { type: Array, default: () => [] },
  buttons: { type: Array, default: () => [{ text: '我知道了' }] },
  showClose: { type: Boolean, default: false },
})
const emit = defineEmits(['update:show'])

const close = () => emit('update:show', false)
const handleAction = (btn) => {
  const ret = btn.onClick?.()
  if (ret !== false) close()
}
</script>

<style scoped>
.modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 999;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
}
.modal-box {
  position: relative;
  width: calc(100% - 128rpx);
  padding: 56rpx;
  background-color: #fff;
  border-radius: 12rpx;
  box-sizing: border-box;
}
.modal-close {
  position: absolute;
  top: 32rpx;
  right: 12rpx;
  padding: 10rpx;
}
.modal-title {
  display: block;
  height: 48rpx;
  margin-bottom: 48rpx;
  text-align: center;
  font-size: 32rpx;
  font-weight: 500;
  line-height: 48rpx;
  color: #111;
}
.modal-content {
  display: block;
  text-align: center;
  line-height: 42rpx;
  font-size: 28rpx;
  color: #757575;
}
.modal-items {
  display: flex;
  flex-direction: column;
}
.modal-item {
  line-height: 48rpx;
  padding: 6rpx 0;
  font-size: 26rpx;
  color: #111;
}
.modal-btns {
  display: flex;
  margin: 64rpx auto 0;
  gap: 22rpx;
}
.modal-btn {
  flex: 1;
  height: 88rpx;
  line-height: 88rpx;
  text-align: center;
  font-size: 28rpx;
  font-weight: 500;
  color: #241dc2;
  background-color: #fff;
  border: 2rpx solid #241dc2;
  border-radius: 88rpx;
}
.modal-btn--primary {
  color: #fff;
  background-color: #241dc2;
}
</style>
