<template>
  <view class="container">
    <custom-navbar title="会员开通记录" />
    <!-- 会员记录列表 -->
    <view class="record-list" v-if="recordList.length">
      <view class="record-item"
        :class="{ 'effect-record': item.effect === '1', 'experience-record': item.effect !== '1' }"
        v-for="(item, index) in recordList" :key="index" @click="clickRecordItem(item)">
        <!-- 生效状态 -->
        <view v-if="item.effect === '1'" class="effect-sign">生效中</view>

        <!-- 会员类型标题 -->
        <view class="record-header">
          <view class="member-type">{{ item.memberNewTypeStr }}</view>
          <view class="amount" v-if="item.amount">
            实付 <text class="symbol">¥</text><text class="amount-value">{{ formatMoney(item.amount) }}</text>
          </view>
        </view>

        <!-- 会员信息 -->
        <view class="record-info">
          <view>有效期：{{ item.startDate }} 至 {{ item.endDate }}</view>
          <view v-if="item.chargeOrderCode">订单号：{{ item.chargeOrderCode }}</view>
          <view v-if="item.discountPrice">应付款：<text class="discountPrice">¥{{ formatMoney(item.discountPrice) }}</text>
          </view>
        </view>

        <!-- 支付信息 -->
        <view class="pay-time" v-if="item.chargeOrderCode">
          {{ item.startDate }}支付成功
        </view>
      </view>
    </view>
    <view class="empty-center" v-else>
      <empty-data img-url="wxa4.0/noData4.png" first-line="暂无开通记录" />
    </view>
    <!-- 底部提示 -->
    <view class="bottom-tip" v-if="recordList.length && recordList.length >= total">
      <text class="bottom-text"> - 已经到底了 - </text>
    </view>


  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad, onReachBottom } from '@dcloudio/uni-app'
import { findMemberALLChangeRecord } from '@/api/vip'
import { formatMoney } from '@/utils'

// ========== 状态 ==========
const recordList = ref([])
const currentPage = ref(0)
const pageSize = 10
const total = ref(0)
const loading = ref(false)

// ========== 方法 ==========

const getRecord = async (isLoadMore = false) => {
  if (loading.value) return
  loading.value = true
  try {
    const ret = await findMemberALLChangeRecord({ page: currentPage.value, size: pageSize })
    const items = ret?.items || []
    if (isLoadMore) {
      recordList.value = [...recordList.value, ...items]
    } else {
      recordList.value = items
    }
    total.value = ret?.total || 0
  } catch (e) {
    console.warn('[record getRecord]', e?.errMsg || e)
    if (!isLoadMore) recordList.value = []
  } finally {
    loading.value = false
  }
}

const loadMore = () => {
  if (recordList.value.length >= total.value || loading.value) return
  currentPage.value++
  getRecord(true)
}

/** 点击卡片 → 省钱明细（旧项目是 memberExpire=true 跳转方式，新项目走同样路由参数） */
const clickRecordItem = (item) => {
  uni.navigateTo({
    url: `/pages-sub/vip/savingDetails?memberExpire=true&memberType=${item.afterType}`,
  })
}

// ========== 生命周期 ==========
onLoad(() => { getRecord(false) })
onReachBottom(() => { loadMore() })
</script>

<style scoped>
.container {
  width: 100%;
  min-height: 100vh;
  background-color: #FFF;
}

/* 列表 */
.record-list {
  padding: 20rpx 0;
}

.record-item {
  border-radius: 16rpx;
  margin: 32rpx;
  padding: 30rpx;
  position: relative;
}

.record-item.effect-record {
  background-color: #EFF4FE;
  padding-top: 56rpx;
}

.effect-record .member-type {
  color: #000;
}

.record-item.experience-record {
  background-color: #F5F5F5;
}

.effect-sign {
  position: absolute;
  top: 0;
  left: 0;
  background-color: #241DC2;
  border-radius: 16rpx 0 12rpx 0;
  font-size: 24rpx;
  color: #fff;
  padding: 4rpx 12rpx;
}

.record-header {
  display: flex;
  justify-content: space-between;
}

.member-type {
  color: #6C6C6C;
  font-size: 34rpx;
  font-weight: 600;
}

.amount {
  color: #6C6C6C;
  font-size: 26rpx;
  font-weight: 500;
}

.amount .symbol {
  font-size: 24rpx;
  font-weight: 600;
  padding: 0 10rpx;
}

.amount .amount-value {
  font-size: 40rpx;
  font-weight: 600;
}

.record-info {
  margin-top: 16rpx;
}

.record-info>view {
  color: #999;
  font-size: 28rpx;
  padding: 8rpx 0;
}

.discountPrice {
  color: #111;
  font-weight: 600;
}

.pay-time {
  color: #999;
  font-size: 28rpx;
  margin-top: 30rpx;
}

/* 底部 */
.bottom-tip {
  text-align: center;
  padding: 40rpx 0 80rpx 0;
}

.bottom-text {
  color: #999;
  font-size: 28rpx;
}
</style>
