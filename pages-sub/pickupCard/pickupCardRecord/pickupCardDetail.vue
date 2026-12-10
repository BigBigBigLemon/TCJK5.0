<template>
  <view class="flex-root">
    <custom-navbar title="提货卡详情" />
    <scroll-view scroll-y type="list" class="page-scroll" v-if="detail.pickupCardOrderCode">

      <!-- 订单状态 -->
      <view class="status-card">
        <text class="status-text">{{ detail.orderStatusStr }}</text>
        <text class="order-code">订单号：{{ detail.pickupCardOrderCode }}</text>
      </view>

      <!-- 提货码 (WAIT_CARD 状态显示) -->
      <view class="barcode-card" v-if="detail.orderStatus === 'WAIT_CARD'">
        <!-- TODO: 旧项目 tki-barcode 在 Skyline 下可能不兼容, 后续测试 -->
        <view class="barcode-wrap">
          <tki-barcode :opations="{}" cid="code128" :loadMake="true" :onval="true" format="code128"
            :val="detail.generateToken" :width="2.2" />
        </view>
        <text class="barcode-text">提货码：{{ detail.generateToken }}</text>
        <text class="barcode-tip">凭提货码提货（有效期 12 个月）</text>
      </view>

      <!-- 提卡门店 -->
      <view class="info-card">
        <text class="card-title">提卡门店</text>
        <text class="depot-name">{{ detail.shortName }}</text>
        <text class="depot-tele" v-if="detail.phone">电话：{{ detail.phone }}</text>
      </view>

      <!-- 卡信息 -->
      <view class="info-card">
        <text class="card-title">商品提货卡信息</text>
        <view class="info-row"><text class="label">卡类型</text><text>{{ detail.cardTypeStr }}</text></view>
        <view class="info-row" v-if="detail.pickupCardCode"><text class="label">卡编号</text><text>{{ detail.pickupCardCode }}</text></view>
      </view>

      <!-- 兑换商品 -->
      <view class="info-card">
        <text class="card-title">兑换商品信息</text>
        <view class="goods-item" v-for="(item, idx) in detail.orderDetail?.orderItems" :key="idx">
          <image class="goods-img"
            :src="imgPrefix + (item.logo || 'wxa4.0/other/goods-default.png')" mode="aspectFill" />
          <view class="goods-body">
            <text class="goods-name">{{ item.productName }}</text>
            <text class="goods-spec">x{{ item.quantity }} {{ item.unitName || '瓶' }}</text>
          </view>
          <text class="goods-price">¥{{ formatMoney(item.price) }}</text>
        </view>
        <view class="amount-row">
          <text>订单金额</text>
          <text class="amount-value">¥{{ formatMoney(detail.payableAmount) }}</text>
        </view>
      </view>
    </scroll-view>

    <view v-else-if="!loading" class="empty-center">
      <empty-data first-line="订单不存在" />
    </view>

    <!-- 底部操作 -->
    <view class="bottom-bar" v-if="detail.pickupCardOrderCode">
      <view class="bar-btn ghost" v-if="showCancelBtn" @click="cancelOrder">取消订单</view>
      <view class="bar-btn primary" v-if="showReturnBtn" @click="applyReturn">申请退卡</view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getPickupCardOrderDetail, cancelPickupOrder } from '@/api/pickup'
import { formatMoney } from '@/utils'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const detail = ref({})
const loading = ref(true)

const pickupCardOrderCode = ref('')

const showCancelBtn = computed(() => ['WAIT_PAY', 'WAIT_CARD'].includes(detail.value.orderStatus))
const showReturnBtn = computed(() => detail.value.orderStatus === 'PAY_SUCCESS')

const loadDetail = async () => {
  loading.value = true
  try {
    const data = await getPickupCardOrderDetail({ pickupCardOrderCode: pickupCardOrderCode.value })
    if (data) detail.value = data
  } catch (err) {
    console.error('[pickupCard/detail]', err)
  } finally {
    loading.value = false
  }
}

const cancelOrder = async () => {
  const res = await new Promise((resolve) =>
    uni.showModal({ title: '提示', content: '确定取消此订单？', success: resolve })
  )
  if (!res.confirm) return
  try {
    await cancelPickupOrder({ pickupCardOrderCode: pickupCardOrderCode.value })
    uni.showToast({ title: '已取消', icon: 'success' })
    uni.navigateBack()
  } catch (_) {}
}

const applyReturn = () => {
  uni.navigateTo({
    url: `/pages-sub/pickupCard/pickupCardRecord/returnApply?pickupCardOrderCode=${pickupCardOrderCode.value}`,
  })
}

onLoad((options) => {
  pickupCardOrderCode.value = options.pickupCardOrderCode || ''
  if (pickupCardOrderCode.value) loadDetail()
})
</script>

<style scoped>
.status-card {
  background: linear-gradient(135deg, #241DC2, #4A3DFF);
  padding: 40rpx 32rpx;
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.status-text {
  font-size: 40rpx;
  font-weight: 700;
  color: #fff;
}

.order-code {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.8);
}

.barcode-card {
  background: #fff;
  margin: 20rpx 24rpx;
  border-radius: 12rpx;
  padding: 32rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;
}

.barcode-wrap {
  width: 100%;
  height: 120rpx;
  display: flex;
  justify-content: center;
  align-items: center;
}

.barcode-text {
  font-size: 28rpx;
  font-weight: 600;
  color: #111;
}

.barcode-tip {
  font-size: 22rpx;
  color: #999;
}

.info-card {
  background: #fff;
  margin: 0 24rpx 20rpx;
  border-radius: 12rpx;
  padding: 24rpx 32rpx;
}

.card-title {
  display: block;
  font-size: 28rpx;
  font-weight: 600;
  color: #111;
  margin-bottom: 16rpx;
}

.depot-name { font-size: 26rpx; color: #111; }
.depot-tele { font-size: 24rpx; color: #666; margin-top: 8rpx; }

.info-row {
  display: flex;
  justify-content: space-between;
  font-size: 26rpx;
  color: #333;
  padding: 8rpx 0;
}

.info-row .label { color: #999; }

.goods-item {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 16rpx 0;
}

.goods-img {
  width: 96rpx;
  height: 96rpx;
  border-radius: 8rpx;
  flex-shrink: 0;
}

.goods-body {
  flex: 1;
}

.goods-name {
  font-size: 26rpx;
  color: #111;
  display: block;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.goods-spec {
  font-size: 22rpx;
  color: #999;
}

.goods-price {
  font-size: 26rpx;
  color: #ff581b;
  font-weight: 500;
}

.amount-row {
  display: flex;
  justify-content: space-between;
  padding-top: 16rpx;
  border-top: 1rpx solid #f5f5f5;
  margin-top: 16rpx;
  font-size: 26rpx;
  color: #333;
}

.amount-value {
  font-size: 32rpx;
  font-weight: 700;
  color: #ff581b;
}

/* ===== 底部操作 ===== */
.bottom-bar {
  display: flex;
  padding: 16rpx 24rpx;
  padding-bottom: calc(max(env(safe-area-inset-bottom), 32rpx));
  gap: 20rpx;
  background: #fff;
  border-top: 1rpx solid #eee;
}

.bar-btn {
  flex: 1;
  height: 80rpx;
  border-radius: 40rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  font-weight: 500;
}

.bar-btn.ghost {
  color: #241DC2;
  border: 1rpx solid #241DC2;
  background: #fff;
}

.bar-btn.primary {
  color: #fff;
  background: #241DC2;
}
</style>
