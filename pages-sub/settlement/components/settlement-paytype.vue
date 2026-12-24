<template>
  <!-- 慢必赔提示语 (旧 .mbp-tips) -->
  <view class="mbp-tips" v-if="store.settlementData?.slowWillCompensate?.info">
    <text class="mbp-tips-label">慢必赔</text>
    <text class="mbp-tips-text">{{ store.settlementData.slowWillCompensate.info }}</text>
  </view>

  <!-- 卡包支付 (旧 .card-pay) -->
  <view class="card-pay">
    <text class="card-pay-label">卡包支付</text>

    <!-- 电子钱包 -->
    <view class="pay-type" @click="store.changePayTypeAction('WALLET')">
      <view class="pay-type-left">
        <image class="card-pay-img" :src="imgPrefix + 'wxa4.0/other/electron-wallet.png'" mode="aspectFill"></image>
        <view class="card-type-info">
          <text class="card-type">电子钱包</text>
          <view class="surplus">
            <text class="amount" :class="walletBalance > 0 ? 'st-ff581b' : 'st-placeholder'">¥{{ formatMoney(walletBalance) }}</text>
            <text class="surplus-action" v-if="!hasTurnedOnWallet" @click.stop="navigate('/pages-sub/user/wallet/register')">点击开通</text>
            <text class="surplus-action" v-else-if="walletBalance < payableTotalAmount" @click.stop="navigate('/pages-sub/user/wallet/wallet')">点击充值</text>
          </view>
        </view>
      </view>
      <view class="pay-type-right">
        <view class="pay-type-tips">
          <text class="pay-tip" v-if="store.vipType === 'vip' && discountTitle">{{ discountTitle }}</text>
          <text class="pay-tip" v-if="walletBalance > 0 && walletBalance < payableTotalAmount">余额不足，可组合支付</text>
        </view>
        <view class="st-checkbox"
          :class="store.payType === 'WALLET' ? 'st-checkbox--checked' : (hasTurnedOnWallet ? '' : 'st-checkbox--disabled')"></view>
      </view>
    </view>

    <!-- 啤酒卡 -->
    <view class="pay-type" @click="store.changePayTypeAction('BEER_CARD')">
      <view class="pay-type-left">
        <image class="card-pay-img" :src="imgPrefix + 'wxa4.0/other/beer-card.png'" mode="aspectFill"></image>
        <view class="card-type-info">
          <text class="card-type">啤酒卡</text>
          <view class="surplus">
            <text class="amount" :class="beerStatus === 'Y' ? 'st-ff581b' : 'st-placeholder'">¥{{ formatMoney(beerBalance) }}</text>
            <text class="surplus-action" v-if="beerStatus === 'N' || beerStatus === 'I'" @click.stop="navigate('/pages-sub/user/beerCard/beerCard')">
              {{ beerStatus === 'N' ? '点击开通' : '点击充值' }}
            </text>
          </view>
        </view>
      </view>
      <view class="pay-type-right">
        <view class="pay-type-tips">
          <text class="pay-tip" v-if="beerStatus === 'Y'">啤酒卡充值有好礼</text>
          <text class="pay-tip" v-if="beerStatus === 'I'">啤酒卡余额不足</text>
          <text class="pay-tip" v-if="beerStatus === 'U'">只有全部商品是啤酒时才可用</text>
          <text class="pay-tip" v-if="beerStatus === 'N'">啤酒卡未开通</text>
        </view>
        <view class="st-checkbox"
          :class="store.payType === 'BEER_CARD' ? 'st-checkbox--checked' : (beerStatus === 'Y' ? '' : 'st-checkbox--disabled')"></view>
      </view>
    </view>
  </view>

  <!-- 备注 (旧 .commonlist) -->
  <view class="commonlist">
    <view class="commonlist-child">
      <text class="list-label">备注</text>
      <view class="rightbox">
        <input class="right-input" :value="store.form.userRemark" placeholder="添加备注" placeholder-style="color:#ccc"
          @input="store.form.userRemark = $event.detail.value" />
      </view>
    </view>
  </view>

  <!-- 发票 (旧 .commonlist) -->
  <view class="commonlist">
    <view class="commonlist-child" @click="handleInvoice">
      <text class="list-label">发票</text>
      <view class="rightbox">
        <text class="invoice-title">{{ invoiceText }}</text>
        <view v-if="invoiceFlag" class="st-arrow-right"></view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { useSettlementStore, useUserStore } from '@/store'
import { formatMoney, navigate } from '@/utils'

/** 卡包支付、慢必赔提示、备注与发票 */
const store = useSettlementStore()
const userStore = useUserStore()
const emit = defineEmits(['openInvoice'])
const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const hasTurnedOnWallet = computed(() => !!userStore.userInfo?.hasTurnedOnWallet)
const payableTotalAmount = computed(() => store.settlementData?.payableTotalAmount || 0)
const walletBalance = computed(() => store.settlementData?.balanceRespVo?.balance || userStore.userInfo?.walletBalance || 0)
const discountTitle = computed(() => store.settlementData?.discountTitleJson?.discountTitle || '')
const beerStatus = computed(() => store.beercardBalance?.status || '')
const beerBalance = computed(() => store.beercardBalance?.balance || 0)
const invoiceFlag = computed(() => !!store.settlementData?.invoiceFlag)
const invoiceText = computed(() => store.settlementData?.orderInvoiceInfoStr || '该门店不可在线上开票，请联系门店')

const handleInvoice = () => {
  if (invoiceFlag.value) emit('openInvoice')
}
</script>

<style scoped>
.mbp-tips {
  padding: 32rpx;
  margin-top: 32rpx;
  background-color: #fff;
  border-radius: 12rpx;
  overflow: hidden;
}
.mbp-tips-label {
  font-size: 26rpx;
  color: #111;
  font-weight: 600;
}
.mbp-tips-text {
  color: #999;
  font-size: 24rpx;
  margin-top: 16rpx;
  line-height: 36rpx;
}
.card-pay {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 32rpx;
  margin-top: 32rpx;
  background-color: #fff;
  border-radius: 12rpx;
}
.card-pay-label {
  font-size: 26rpx;
  color: #111;
  font-weight: 600;
}
.card-pay-img {
  width: 72rpx;
  height: 72rpx;
  margin-right: 8rpx;
}
.pay-type {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 16rpx;
  height: 90rpx;
}
.pay-type-left {
  display: flex;
  align-items: center;
  height: 90rpx;
}
.pay-type-right {
  display: flex;
  align-items: center;
  height: 90rpx;
}
.pay-type-tips {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  margin-right: 10rpx;
}
.pay-tip {
  font-size: 22rpx;
  color: #999;
  line-height: 34rpx;
  margin-bottom: 8rpx;
}
.card-type-info {
  display: flex;
  flex-direction: column;
}
.card-type {
  font-size: 26rpx;
  color: #111;
  font-weight: 600;
  margin-bottom: 8rpx;
}
.surplus {
  display: flex;
  align-items: center;
  margin-top: 4rpx;
}
.surplus .amount {
  font-size: 28rpx;
  font-weight: 400;
}
.surplus-action {
  font-size: 24rpx;
  margin: 0 8rpx;
  color: #241dc2;
}
.commonlist {
  position: relative;
  padding: 16rpx 32rpx;
  margin-top: 32rpx;
  background-color: #fff;
  border-radius: 12rpx;
  overflow: hidden;
}
.commonlist-child {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 68rpx;
}
.list-label {
  flex-shrink: 0;
  font-size: 24rpx;
  font-weight: 500;
  color: #111;
}
.rightbox {
  flex: 1;
  display: flex;
  align-items: center;
  position: relative;
  margin-left: 32rpx;
  overflow: hidden;
}
.right-input {
  flex: 1;
  line-height: 68rpx;
  text-align: right;
  font-size: 24rpx;
  color: #111;
}
.invoice-title {
  flex: 1;
  line-height: 68rpx;
  text-align: right;
  font-size: 24rpx;
  color: #111;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
