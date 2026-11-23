<template>
  <half-sheet v-model:show="visible" hide-tab-bar :z-index="999">
    <!-- 头部标题栏 -->
    <view class="vipcode-header">
      <text class="vipcode-header-title">电子钱包信息</text>
      <uni-icons class="vipcode-header-close" type="closeempty" size="20" color="#999" @click="close" />
    </view>
    <!-- 提示信息 -->
    <view class="tips">温馨提示：线上不开放充值，请到线下门店充值</view>

    <!-- 钱包卡片 -->
    <view class="wallet-card" :style="{ backgroundImage: `url(${imgPrefix}wxa4.0/my/walletBg.png)` }">
      <view class="wallet-card__top">
        <view>
          <view class="wallet-card__label">总资产(元)</view>
          <view class="wallet-card__total num-font">{{ (walletData.total || 0) / 100 }}</view>
        </view>
        <view class="wallet-card__detail" @click="navigate('/pages-sub/user/wallet/detail')">
          <text>查看明细</text>
          <image :src="`${imgPrefix}wxa4.0/other/right1.png`" mode="widthFix" />
        </view>
      </view>
      <view class="wallet-card__nums">
        <view>
          <view class="wallet-card__label wallet-card__label--sm">可用(元)</view>
          <view class="wallet-card__num num-font">{{ decimal(walletData.balance) }}</view>
        </view>
        <view class="wallet-card__freeze" @click="navigate('/pages_user/wallet/freezeDet')">
          <view class="wallet-card__label wallet-card__label--sm">冻结中(元)</view>
          <view class="wallet-card__num num-font">{{ decimal(walletData.frozen) }}</view>
        </view>
      </view>
    </view>

    <!-- 操作入口 -->
    <view class="actions">
      <view v-for="item in actionList" :key="item.label" class="action-item" @click="navigate(item.path)">
        <view class="action-item__icon">
          <image class="icon-img" :src="item.icon" mode="widthFix" />
          <text>{{ item.label }}</text>
        </view>
        <image class="action-item__arrow" :src="`${imgPrefix}wxa4.0/other/right4.png`" mode="widthFix" />
      </view>
    </view>

    <view class="btn-area">
      <view class="use-btn" @click="handleUse">立即使用</view>
    </view>
  </half-sheet>
</template>

<script setup>
import { ref, watch } from 'vue'
import { getWalletBalance } from '@/api'
import { navigate } from '@/utils/navigator'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX

const props = defineProps({ show: { type: Boolean, default: false } })
const emit = defineEmits(['update:show'])

const visible = ref(false)
const walletData = ref({})

// 两个 action-item 配置化, v-for 渲染
const actionList = [
  { label: '查看附近门店', icon: '/static/images/other/icon-store.png', path: '/pages_takeout/store/list?from=daodian' },
  { label: '修改密码', icon: '/static/images/other/icon-password.png', path: '/pages-sub/user/wallet/register' },
]

// 分转元, 保留两位
const decimal = (val) => ((val || 0) / 100).toFixed(2)

const fetchBalance = async () => {
  try { walletData.value = await getWalletBalance() } catch (_) { }
}

const handleUse = () => {
  uni.switchTab({ url: '/pages/wine/index' })
  visible.value = false
}

// 关闭弹窗
const close = () => {
  visible.value = false
  emit('update:show', false)
}



// ===== v-model sync =====
watch(() => props.show, (v) => {
  if (v && !visible.value) { visible.value = true; fetchBalance() }
  else if (!v && visible.value) visible.value = false
})
watch(visible, (v) => emit('update:show', v))
</script>

<style scoped>
/* ===== 头部 ===== */
.vipcode-header {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32rpx 32rpx 24rpx;
}

.vipcode-header-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #111;
}

.vipcode-header-close {
  position: absolute;
  right: 32rpx;
  top: 50%;
  transform: translateY(-50%);
}

.tips {
  font-size: 24rpx;
  text-align: center;
  color: #241DC2;
  background-color: #eff4fe;
  padding: 16rpx 0;
}

.wallet-card {
  height: 280rpx;
  background-size: 100% 100%;
  border-radius: 16rpx;
  padding: 32rpx;
  margin: 24rpx 30rpx;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.wallet-card__top {
  display: flex;
  justify-content: space-between;
}

.wallet-card__label {
  color: #fff;
  font-size: 28rpx;
  line-height: 42rpx;
}

.wallet-card__label--sm {
  font-size: 24rpx;
  line-height: 32rpx;
  opacity: 0.7;
}

.wallet-card__total {
  color: #fff;
  font-size: 64rpx;
  font-weight: 600;
  margin-top: 12rpx;
}

.wallet-card__detail {
  display: flex;
  align-items: flex-start;
  color: #fff;
  font-size: 24rpx;
}

.wallet-card__detail image {
  width: 32rpx;
}

.wallet-card__nums {
  display: flex;
}

.wallet-card__num {
  margin-top: 8rpx;
  color: #fff;
  font-size: 28rpx;
  font-weight: 600;
}

.wallet-card__freeze {
  margin-left: 252rpx;
}

.actions {
  display: flex;
  flex-direction: column;
  padding: 0 30rpx;
}

.action-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 28rpx;
  padding: 44rpx 0;
  border-top: 1rpx solid #ccc;
}

.action-item__icon {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.icon-img {
  width: 48rpx;
  height: 48rpx;
}

.action-item__arrow {
  width: 38rpx;
  height: 38rpx;
}

.btn-area {
  padding: 24rpx 64rpx 0;
  box-shadow: 0 -5rpx 20rpx 0 rgba(31, 40, 51, 0.05);
}

.use-btn {
  width: 100%;
  height: 88rpx;
  font-size: 28rpx;
  font-weight: 500;
  border-radius: 88rpx;
  text-align: center;
  line-height: 88rpx;
  color: #fff;
  background-color: #241DC2;
}
</style>
