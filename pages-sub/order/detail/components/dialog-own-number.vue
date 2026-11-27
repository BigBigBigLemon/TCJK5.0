<template>
  <view class="dialog-mask" @click="$emit('close')">
    <view class="dialog-card" @click.stop>
      <view class="dialog-close" @click="$emit('close')">✕</view>
      <view class="own-title text-color-primary font-w700">输入本机号码</view>
      <input class="own-input" v-model="phoneNoB" placeholder="输入本机号" placeholder-style="color:#ccc" />
      <view class="own-btns flex-start">
        <button class="own-btn own-btn--plain" @click="$emit('close')">取消</button>
        <button class="own-btn own-btn--primary" @click="onMakeCall">立即呼叫</button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { updateSubscriptionPhoneNoB } from '@/api/order'
import { toast } from '@/utils'

const props = defineProps({
  orderDetail: { type: Object, default: () => ({}) },
})
const emit = defineEmits(['close'])

const phoneNoB = ref('')

const onMakeCall = async () => {
  if (!phoneNoB.value) { toast('请输入本机号'); return }
  try {
    const res = await updateSubscriptionPhoneNoB({
      orderCode: props.orderDetail.orderCode,
      phoneNoB: phoneNoB.value,
      secretNo: props.orderDetail.secretNo,
      subsId: props.orderDetail.subsId,
    })
    emit('close')
    uni.makePhoneCall({ phoneNumber: res.secretNo || res })
  } catch (e) {
    console.warn('[DialogOwnNumber] updateSubscriptionPhoneNoB failed:', e?.errMsg || e)
  }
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

.own-title {
  text-align: center;
  font-size: var(--font-lg);
  margin-bottom: var(--spacing-lg);
}

.own-input {
  height: 88rpx;
  padding: 0 var(--spacing-md);
  font-size: var(--font-base);
  background-color: var(--color-bg);
  border-radius: var(--radius-sm);
  margin-bottom: var(--spacing-lg);
}

.own-btns {
  justify-content: center;
  gap: var(--spacing-sm);
}

.own-btn {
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

.own-btn::after {
  border: none;
}

.own-btn--primary {
  background: var(--brand-primary);
  color: #fff;
}

.own-btn--plain {
  background: #fff;
  color: var(--brand-primary);
  border: 1rpx solid var(--brand-primary);
}
</style>
