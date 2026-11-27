<template>
  <view class="agreement-row flex items-start" @click="$emit('toggle')">
    <view class="radio-box flex-shrink-0">
      <custom-radio :model-value="agreed" @update:model-value="$emit('toggle')" />
    </view>
    <view class="agreement-text text-base flex-1">
      <text class="label text-color-tertiary">我已认真阅读、理解并同意</text>
      <text class="link text-color-brand" @click.stop="$emit('open', 'summary.html')">《同城酒库隐私权政策》</text>
      <text class="label text-color-tertiary">和</text>
      <text class="link text-color-brand" @click.stop="$emit('open', 'user.html')">《用户协议》</text>
    </view>
  </view>
</template>

<script setup>

defineProps({
  agreed: { type: Boolean, default: false },
})

defineEmits(['toggle', 'open'])
</script>

<style scoped>
.agreement-row {
  margin-top: 36rpx;
  padding: 0 4rpx;
}

.radio-box {
  margin-right: 16rpx;
}

.agreement-text {
  line-height: 36rpx;
}
.link, .label {
  display: inline-block;
}
</style>
