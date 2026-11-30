<template>
  <view class="root">
    <custom-navbar title="退差申请" />
    <view class="top-cont">
      <view class="user">
        <image :src="userInfo?.avt2 || ''" mode="aspectFill" />
        <view class="user-name">{{ userInfo?.nickName || '' }}</view>
      </view>
      <view class="price-box">
        <view class="price-num-b">
          <view class="price-num">{{ formatMoney(allData.sumDiscounts) }}</view>
          <view class="price-name">共计省钱(元)</view>
        </view>
        <view class="price-num-b">
          <view class="price-num price-num--dark">{{ formatMoney(allData.moneySum) }}</view>
          <view class="price-name">会员卡费(元)
            <image class="member-icon" :src="memberIconUrl" mode="aspectFill" />
          </view>
        </view>
        <view class="price-num-b">
          <view class="price-num price-num--accent">{{ formatMoney(allData.difference) }}</view>
          <view class="price-name">差额(元)</view>
        </view>
      </view>
    </view>

    <view class="content">
      <view class="title">尊敬的顾客您好！</view>
      <view class="text">在成为同城酒库 {{ refundMemberType }} 的这一年中</view>
      <view class="text">为您共省钱<text>{{ formatMoney(allData.sumDiscounts) }}</text>元</view>
      <view class="text">您当时购买 {{ refundMemberType }} 卡费为<text>{{ formatMoney(allData.moneySum) }}</text>元</view>
      <view class="text">很抱歉未能为您省到更多的钱</view>
      <view class="text">本次省钱差额为<text>{{ formatMoney(allData.difference) }}</text>元</view>
      <view class="text">在您确认申请退差后，我们会将<text>{{ formatMoney(allData.difference) }}</text>元</view>
      <view class="text">充值到您的电子钱包中</view>
    </view>

    <button class="submit-btn" :disabled="loading" @click="refundChange">
      {{ loading ? '提交中...' : '确认退差' }}
    </button>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { expireVipRefund, expirePlusRefund } from '@/api/vip'
import { formatMoney, toast } from '@/utils'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const userStore = useUserStore()

const userInfo = userStore.userInfo

// ========== 状态 ==========
const allData = ref({})
const refundMemberType = ref('')
const memberIconUrl = ref('')
const loading = ref(false)

// ========== 方法 ==========

const refundChange = async () => {
  if (loading.value) return
  loading.value = true
  try {
    const requestFn = refundMemberType.value === 'VIP会员' ? expireVipRefund : expirePlusRefund
    await requestFn()
    toast('退差申请已提交', 'success')
    setTimeout(() => uni.navigateBack(), 1500)
  } catch (_) {
    // request 层已 toast
  } finally {
    loading.value = false
  }
}

// ========== 生命周期 ==========
onLoad((option) => {
  allData.value = option || {}
  if (option.memberType === 'FRANCHISEE_MEMBER') {
    refundMemberType.value = 'VIP会员'
    memberIconUrl.value = `${imgPrefix}wxa4.0/other/vipIcon.png`
  } else {
    refundMemberType.value = 'PLUS会员'
    memberIconUrl.value = `${imgPrefix}wxa4.0/other/plusIcon2.png`
  }
})
</script>

<style scoped>
.root {
  background: #F5F5F5;
  min-height: 100vh;
  padding: 32rpx;
}

/* 顶部 */
.top-cont {
  background: #fff;
  padding: 32rpx;
  border-radius: 16rpx;
}
.user {
  display: flex;
  align-items: center;
  padding-bottom: 32rpx;
  border-bottom: 1rpx solid #f5f5f5;
}
.user image {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
}
.user-name {
  color: #111;
  font-size: 28rpx;
  font-weight: 700;
  margin-left: 16rpx;
}

.price-box {
  display: flex;
  justify-content: space-between;
  padding-top: 32rpx;
}
.price-num-b {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.price-num {
  color: #FF573E;
  font-size: 48rpx;
  font-weight: 600;
}
.price-num--dark { color: #111; }
.price-num--accent { color: #241DC2; }
.price-name {
  color: #999;
  font-size: 24rpx;
  line-height: 40rpx;
  padding-top: 8rpx;
  display: flex;
  align-items: center;
}
.member-icon {
  width: 72rpx;
  height: 32rpx;
  margin-left: 8rpx;
}

/* 正文 */
.content {
  padding: 48rpx 0;
  background: #fff;
  border-radius: 16rpx;
  margin-top: 32rpx;
}
.content .title {
  color: #000;
  font-size: 40rpx;
  font-weight: 700;
  text-align: center;
  padding-bottom: 32rpx;
}
.content .text {
  color: #000;
  font-size: 28rpx;
  line-height: 40rpx;
  margin-top: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}
.content .text text {
  color: #111;
  font-size: 48rpx;
  font-weight: 600;
  padding: 0 8rpx;
}

/* 按钮 */
.submit-btn {
  width: 622rpx;
  height: 88rpx;
  background: #241DC2;
  border-radius: 44rpx;
  color: #fff;
  font-size: 28rpx;
  font-weight: 500;
  margin: 48rpx auto 0;
  padding: 0;
  border: none;
}
.submit-btn::after { border: none; }
.submit-btn[disabled] { opacity: 0.6; }
</style>
