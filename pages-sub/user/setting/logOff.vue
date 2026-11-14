<template>
  <view class="root">
    <view class="page-title">请选择注销原因</view>

    <view class="list-card">
      <view v-for="item in reasons" :key="item.code" class="reason-item" @click="selectReason(item.code)">
        <custom-radio :model-value="selectedCode === item.code" />
        <text class="reason-text">{{ item.description }}</text>
      </view>
    </view>

    <view class="textarea-wrap" v-if="selectedCode === '08'">
      <textarea class="textarea" maxlength="50" placeholder="请输入其他原因" v-model="otherReason" />
    </view>

    <view class="btn-submit" @click="nextStep">下一步</view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getLogoffReasons } from '@/api/user'
import { toast } from '@/utils'
import CustomRadio from '@/components/custom-radio/custom-radio.vue'

const reasons = ref([])
const selectedCode = ref('')
const otherReason = ref('')

const loadReasons = async () => {
  try {
    const res = await getLogoffReasons()
    reasons.value = res || []
  } catch (e) {
    console.error('[loadReasons]', e)
    toast('加载失败，请重试')
  }
}

const selectReason = (code) => {
  if (selectedCode.value === code) return
  selectedCode.value = code
  otherReason.value = ''
}

const nextStep = () => {
  if (!selectedCode.value) {
    toast('请选择注销原因')
    return
  }
  const remark = selectedCode.value === '08' ? otherReason.value : ''
  uni.navigateTo({
    url: `/pages-sub/user/setting/clearInfo?mode=logoff&code=${selectedCode.value}&remark=${encodeURIComponent(remark)}`,
  })
}

onLoad(() => {
  loadReasons()
})
</script>

<style scoped>
.root {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 32rpx;
  padding-bottom: calc(32rpx + env(safe-area-inset-bottom));
}

.page-title {
  font-size: 28rpx;
  font-weight: 500;
  color: #111;
  padding: 0 0 24rpx;
}

.list-card {
  background: #fff;
  border-radius: 20rpx;
  padding: 16rpx 32rpx;
}

.reason-item {
  display: flex;
  align-items: center;
  padding: 24rpx 0;
  border-bottom: 2rpx solid #f5f5f5;
}

.reason-item:last-child {
  border-bottom: none;
}

.reason-text {
  margin-left: 16rpx;
  color: #111;
  font-size: 28rpx;
}

.textarea-wrap {
  margin-top: 32rpx;
}

.textarea {
  width: 100%;
  height: 160rpx;
  background: #fff;
  border-radius: 12rpx;
  padding: 24rpx;
  font-size: 28rpx;
  box-sizing: border-box;
}

.btn-submit {
  position: fixed;
  left: 0;
  right: 0;
  bottom: calc(48rpx + env(safe-area-inset-bottom));
  width: 622rpx;
  height: 88rpx;
  margin: 0 auto;
  background: #241DC2;
  border-radius: 44rpx;
  color: #fff;
  font-size: 28rpx;
  font-weight: 500;
  text-align: center;
  line-height: 88rpx;
}
</style>
