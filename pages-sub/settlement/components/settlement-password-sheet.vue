<template>
  <half-sheet
    v-model:show="visible"
    :title="''"
    :show-close="false"
    :mask-closable="false"
    max-height="60vh"
    @close="emit('close')"
  >
    <view class="st-popup-close" @click="visible = false">
      <uni-icons type="closeempty" size="36" color="#111"></uni-icons>
    </view>
    <text class="st-popup-title">{{ title }}</text>
    <text class="pwd-tip" v-if="mode === 'wallet'">虚拟资产验证身份后，本单电子钱包支付无需再验证</text>

    <view class="code-boxes">
      <view
        class="code-box"
        v-for="index in 6"
        :key="index"
        :class="{ 'code-box--active': index - 1 === code.length }"
      >
        <text class="code-char">{{ code[index - 1] ? (mode === 'wallet' ? '●' : code[index - 1]) : '' }}</text>
      </view>
      <input
        class="code-input"
        type="number"
        maxlength="6"
        :value="code"
        :focus="inputFocus"
        @input="handleInput"
        @confirm="handleConfirm"
      />
    </view>

    <view class="pwd-resend" v-if="mode === 'beer'">
      <text class="time-btn" :class="{ 'time-btn--active': countdown === 0 }" @click="handleResend">
        {{ countdown > 0 ? `${countdown}s后` : '' }}重新获取验证码
      </text>
      <text class="voice-tip">没有收到短信验证？请尝试<text class="voice-link">语音验证码</text></text>
    </view>
  </half-sheet>
</template>

<script setup>
import { ref, computed, watch, onUnmounted } from 'vue'

/** 6 位支付密码 / 啤酒卡短信验证码弹层 (复用旧 DialogWalletPay / DialogBeerCardPay 视觉) */
const props = defineProps({
  show: { type: Boolean, default: false },
  mode: { type: String, default: 'wallet' }, // wallet | beer
  title: { type: String, default: '支付验证' },
})
const emit = defineEmits(['update:show', 'confirm', 'resend', 'close'])

const visible = computed({
  get: () => props.show,
  set: (val) => emit('update:show', val),
})
const code = ref('')
const countdown = ref(0)
const inputFocus = ref(false)
let timer = null

const clearTimer = () => {
  if (timer) clearInterval(timer)
  timer = null
}

const startCountdown = () => {
  clearTimer()
  countdown.value = 60
  timer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) clearTimer()
  }, 1000)
}

watch(() => props.show, (val) => {
  if (val) {
    code.value = ''
    inputFocus.value = true
    if (props.mode === 'beer') startCountdown()
  } else {
    clearTimer()
    inputFocus.value = false
  }
})

onUnmounted(clearTimer)

const handleInput = (e) => {
  code.value = String(e.detail.value || '').slice(0, 6)
  if (code.value.length === 6) handleConfirm()
}

const handleResend = () => {
  if (countdown.value > 0) return
  emit('resend')
  startCountdown()
}

const handleConfirm = () => {
  if (code.value.length !== 6) return
  emit('confirm', code.value)
}
</script>

<style scoped>
.pwd-tip {
  display: block;
  text-align: center;
  line-height: 32rpx;
  font-size: 24rpx;
  color: #999;
  margin-bottom: 32rpx;
}
.code-boxes {
  position: relative;
  display: flex;
  justify-content: center;
  gap: 16rpx;
  padding: 0 33rpx 33rpx;
}
.code-box {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 90rpx;
  height: 96rpx;
  border-radius: 8rpx;
  background-color: #f5f5f5;
  border: 2rpx solid transparent;
}
.code-box--active {
  border-color: #241dc2;
}
.code-char {
  font-size: 40rpx;
  font-weight: 600;
  color: #241dc2;
}
.code-input {
  position: absolute;
  top: 0;
  left: 33rpx;
  width: calc(100% - 66rpx);
  height: 96rpx;
  opacity: 0;
}
.pwd-resend {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-bottom: 40rpx;
}
.time-btn {
  display: inline-block;
  line-height: 30rpx;
  padding: 10rpx;
  margin-bottom: 10rpx;
  border: 1rpx solid #ccc;
  border-radius: 30rpx;
  color: #ccc;
  font-size: 24rpx;
  font-weight: 500;
}
.time-btn--active {
  border: 1rpx solid #241dc2;
  color: #241dc2;
}
.voice-tip {
  color: #999;
  font-size: 24rpx;
  font-weight: 400;
  line-height: 36rpx;
  padding-top: 24rpx;
  text-align: center;
}
.voice-link {
  color: #241dc2;
  padding-left: 8rpx;
}
</style>
