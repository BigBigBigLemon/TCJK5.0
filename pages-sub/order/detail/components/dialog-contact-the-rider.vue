<template>
  <view class="dialog-mask" @click="$emit('close')">
    <view class="dialog-card" @click.stop>
      <view class="dialog-close" @click="$emit('close')">✕</view>
      <view class="call-icon" />
      <view class="call-tip text-color-tertiary text-base">将使用该号码加密呼出</view>
      <view class="call-secret font-w700 text-color-primary">{{ orderDetail.secretNo }}</view>
      <view class="call-btns flex-start">
        <button class="call-btn call-btn--plain" @click="onOwnNumber">非本机号码修改</button>
        <button class="call-btn call-btn--primary" @click="onMakeCall">立即呼出</button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { toast } from '@/utils'

const props = defineProps({
  orderDetail: { type: Object, default: () => ({}) },
})
const emit = defineEmits(['close'])

const onMakeCall = () => {
  const phone = props.orderDetail.secretNo
  if (!phone) { toast('号码为空'); return }
  uni.makePhoneCall({ phoneNumber: phone })
}

const onOwnNumber = () => {
  // 关闭当前弹层, 让父组件打开 DialogOwnNumber
  emit('close')
}
</script>

<style scoped>
.dialog-mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
}

.dialog-card {
  width: 560rpx;
  background: #fff;
  border-radius: var(--radius-lg);
  padding: var(--spacing-lg);
  box-sizing: border-box;
}

.dialog-close {
  position: absolute;
  top: var(--spacing-md);
  right: var(--spacing-md);
  width: 48rpx;
  height: 48rpx;
  text-align: center;
  line-height: 48rpx;
  font-size: var(--font-lg);
  color: var(--color-text-tertiary);
}

/* 代替旧代码的 ::before 伪元素 (Skyline 不支持 ::before) */
.call-icon {
  width: 128rpx;
  height: 128rpx;
  margin: 0 auto var(--spacing-sm);
  background-image: url('https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/icon-make-call.png');
  background-size: 100% 100%;
  background-repeat: no-repeat;
}

.call-tip {
  text-align: center;
  margin-bottom: var(--spacing-sm);
}

.call-secret {
  text-align: center;
  font-size: var(--font-hero);
  margin-bottom: var(--spacing-lg);
}

.call-btns {
  justify-content: center;
  gap: var(--spacing-sm);
}

.call-btn {
  flex: 1;
  height: 80rpx;
  line-height: 80rpx;
  font-size: var(--font-base);
  border-radius: 40rpx;
  border: none;
  padding: 0;
  padding-top: 0;
  padding-bottom: 0;
}

.call-btn::after {
  border: none;
}

.call-btn--primary {
  background: var(--brand-primary);
  color: #fff;
}

.call-btn--plain {
  background: #fff;
  color: var(--brand-primary);
  border: 1rpx solid var(--brand-primary);
}
</style>
