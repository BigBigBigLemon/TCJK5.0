<template>
  <view class="agreement-row flex items-start" @click="$emit('toggle')">
    <view class="radio-box flex-shrink-0">
      <image class="radio-img" :src="agreed ? checkedImg : uncheckedImg" mode="aspectFit" />
    </view>
    <view class="agreement-text text-base flex-1">
      <text class="label text-tertiary">我已认真阅读、理解并同意</text>
      <text class="link text-brand" @click.stop="$emit('open', 'privacy')">《同城酒库隐私权政策》</text>
      <text class="label text-tertiary">和</text>
      <text class="link text-brand" @click.stop="$emit('open', 'user')">《用户协议》</text>
    </view>
  </view>
</template>

<script setup>
const props = defineProps({
  agreed: { type: Boolean, default: false }
})

defineEmits(['toggle', 'open'])

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const checkedImg = `${imgPrefix}wxa4.0/other/checkbox-checked.png`
const uncheckedImg = `${imgPrefix}wxa4.0/other/checkbox.png`
</script>

<style scoped>
.agreement-row {
  margin-top: 36rpx;
  padding: 0 4rpx;
}

.radio-box {
  margin-right: 16rpx;
}

.radio-img {
  width: 32rpx;
  height: 32rpx;
}

.agreement-text {
  line-height: 36rpx;
}
</style>
