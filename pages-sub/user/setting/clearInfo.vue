<template>
  <view class="root">
    <view class="top-box flex-start items-center">
      <image class="top-icon" :src="`${imgPrefix}wxa4.0/other/gth.png`" mode="widthFix" />
      <view class="top-title">将{{ maskedMobile }}账号注销</view>
    </view>

    <view class="content-card">
      <view class="content-title">请自行清除以下信息</view>
      <view class="content-phone">如有疑问请拨打 4008 519 519</view>
      <view class="content-item">该账号的<text class="highlight">电子钱包</text>金额</view>
      <view class="content-item">该账号的<text class="highlight">啤酒卡</text>金额</view>
      <view class="content-item">该账号的<text class="highlight">未完成订单</text>金额</view>
      <view class="content-item">该账号的<text class="highlight">客留订单</text>金额</view>
    </view>

    <view class="radio-box flex-start items-center" @click="agreed = !agreed">
      <custom-radio :model-value="agreed" />
      <view class="radio-text">
        我已认真阅读、理解并同意
        <text class="agreement-link" @click.stop="goAgreement">《用户注销协议》</text>
      </view>
    </view>

    <view class="btn-submit flex-center" @click="nextClick">下一步</view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { hidePhone, toast } from '@/utils'
import CustomRadio from '@/components/custom-radio/custom-radio.vue'

const AGREEMENT_BASE = 'https://tcjk-pro.oss-cn-beijing.aliyuncs.com/agreement/'
const imgPrefix = import.meta.env.VITE_IMG_PREFIX

const userStore = useUserStore()
const maskedMobile = computed(() => hidePhone(userStore.userInfo?.mobile))

const agreed = ref(false)
const reasonCode = ref('')
const remark = ref('')

const goAgreement = () => {
  const url = `/pages-sub/common/webview?url=${encodeURIComponent(AGREEMENT_BASE + 'logout.html')}&title=${encodeURIComponent('用户注销协议')}`
  uni.navigateTo({ url })
}

const nextClick = () => {
  if (!agreed.value) {
    toast('请同意注销协议！')
    return
  }
  uni.navigateTo({
    url: `/pages-sub/user/setting/phoneVerification?code=${reasonCode.value}&remark=${encodeURIComponent(remark.value)}`,
  })
}

onLoad((option) => {
  reasonCode.value = option?.code || ''
  remark.value = option?.remark ? decodeURIComponent(option.remark) : ''
})
</script>

<style scoped>
.root {
  width: 100vw;
  min-height: 100vh;
  padding: 32rpx;
  background: #f5f5f5;
  position: relative;
}

.top-box {
  gap: 8rpx;
}

.top-icon {
  width: 48rpx;
}

.top-title {
  color: #111;
  font-size: 40rpx;
  font-weight: 500;
}

.content-card {
  background: #fff;
  border-radius: 12rpx;
  padding: 32rpx;
  margin-top: 32rpx;
}

.content-title {
  color: #111;
  font-size: 24rpx;
}

.content-phone {
  margin-top: 8rpx;
  color: #757575;
  font-size: 24rpx;
  line-height: 36rpx;
}

.content-item {
  color: #757575;
  font-size: 24rpx;
  line-height: 36rpx;
  margin-top: 36rpx;
}

.highlight {
  color: #241DC2;
  padding: 0 10rpx;
}

.radio-box {
  margin-top: 36rpx;
  gap: 8rpx;
}

.radio-text {
  color: #999;
  font-size: 24rpx;
  line-height: 36rpx;
}

.agreement-link {
  color: #241DC2;
  font-size: 24rpx;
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
}
</style>
