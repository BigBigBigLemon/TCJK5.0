<template>
  <view class="flex-root">
    <custom-navbar title="确认订单" />
    <scroll-view scroll-y type="list" class="page-scroll">

      <!-- 门店信息 + 自取时间 -->
      <view class="store-box">
        <view class="store-top">
          <text class="store-name">{{ storeData.name || '请选择自提门店' }}</text>
          <text class="store-arrow">›</text>
        </view>
        <!-- TODO: DeliverTime 自取时间组件待补 -->
        <view class="pickup-time" v-if="firstSettlementData.storeOrder?.depotRespVo">
          <text class="time-label">自取时间</text>
          <text class="time-value">{{ firstSettlementData.storeOrder.depotRespVo.businessHoursTip || '待选择' }}</text>
        </view>
      </view>

      <!-- 商品列表 -->
      <view class="order-box" v-if="firstSettlementData.storeOrder?.items?.length">
        <view class="order-header">
          <text class="order-title">{{ storeData.name || '同城酒库' }}</text>
        </view>
        <view class="order-items" :class="{ collapsed: !expanded }">
          <view class="order-item" v-for="item in firstSettlementData.storeOrder.items" :key="item.id">
            <image class="item-img" :src="imgPrefix + (item.logo || 'wxaNew/tcjk_1.png')" mode="aspectFill" />
            <view class="item-body">
              <text class="item-name">{{ item.productName }}</text>
              <text class="item-qty">x{{ item.quantity }}</text>
              <view class="item-price-row">
                <text class="item-price">¥{{ formatMoney(item.price) }}</text>
                <text class="item-origin" v-if="item.price !== item.normalFinalPrice">
                  ¥{{ formatMoney(item.normalFinalPrice) }}
                </text>
              </view>
            </view>
          </view>
        </view>
        <!-- 展开/收起 -->
        <view class="expand-toggle" v-if="firstSettlementData.storeOrder.items.length > 1" @click="expanded = !expanded">
          <text>{{ expanded ? '收起' : `展开全部（${firstSettlementData.storeOrder.items.length}件）` }}</text>
          <text class="expand-arrow" :class="{ rotated: expanded }">›</text>
        </view>
        <!-- 优惠明细 + 合计 -->
        <view class="bill-row" @click="showDiscount = true">
          <text class="bill-discount">共优惠 ¥{{ formatMoney(firstSettlementData.discountMoneyTotal) }}</text>
          <text class="bill-total">合计 <text class="bill-price">¥{{ formatMoney(firstSettlementData.payableTotalAmount) }}</text></text>
        </view>
      </view>

      <!-- 权益 (normal member) -->
      <view class="vip-promo" v-if="vipType === 'NORMAL_MEMBER' && firstSettlementData.storeOrder?.memberTypeDeliveryVo">
        <text class="promo-text">{{ firstSettlementData.storeOrder.memberTypeDeliveryVo.priorityDeliveryTitle }}</text>
        <text class="promo-action" @click="jumpToVip">立即开通</text>
      </view>

      <!-- 促销活动 (TODO: DialogActivity → dialog-public) -->
      <view class="common-row" @click="showActivity = true">
        <text class="row-label">促销活动</text>
        <text class="row-value" v-if="firstSettlementData.storeOrder?.optionalPromotions?.length">
          {{ firstSettlementData.storeOrder?.promotion?.name || `${firstSettlementData.storeOrder.optionalPromotions.length}个可用` }}
        </text>
        <text class="row-value muted" v-else>暂无可用</text>
      </view>

      <!-- 优惠券 (TODO: DialogCoupon → dialog-public) -->
      <view class="common-row" @click="showCoupon = true">
        <text class="row-label">优惠券</text>
        <text class="row-value primary" v-if="firstSettlementData.storeOrder?.coupon?.couponId">
          - ¥{{ formatMoney(firstSettlementData.storeOrder.coupon.faceValue) }}
        </text>
        <text class="row-value primary" v-else-if="firstSettlementData.storeOrder?.coupons?.length">
          {{ firstSettlementData.storeOrder.coupons.length }}张可用
        </text>
        <text class="row-value muted" v-else>暂无可用</text>
      </view>

      <!-- 备注 -->
      <view class="remark-row">
        <text class="row-label">订单备注</text>
        <input class="remark-input" v-model="formCreateOrder.remark" placeholder="选填，对门店的特殊要求" />
      </view>

      <!-- Loading 空态 -->
      <view v-if="loading && !firstSettlementData.storeOrder" class="empty-center">
        <text>加载中...</text>
      </view>
    </scroll-view>

    <!-- 底部支付栏 -->
    <view class="pay-bar">
      <view class="pay-left" @click="showDiscount = true">
        <text>合计 <text class="pay-total">¥{{ formatMoney(firstSettlementData.payableTotalAmount) }}</text></text>
        <text class="pay-discount">共优惠 ¥{{ formatMoney(firstSettlementData.discountMoneyTotal) }}</text>
      </view>
      <button class="pay-btn" :disabled="paying" @click="submitPay">
        {{ paying ? '支付中...' : '立即支付' }}
      </button>
    </view>

    <!-- 优惠明细弹窗 -->
    <dialog-public :show="showDiscount" title="优惠明细" @close="showDiscount = false">
      <view class="discount-detail" v-if="firstSettlementData">
        <view class="detail-row"><text>商品原价</text><text>¥{{ formatMoney(firstSettlementData.goodsTotalAmount) }}</text></view>
        <view class="detail-row"><text>优惠金额</text><text class="primary">-¥{{ formatMoney(firstSettlementData.discountMoneyTotal) }}</text></view>
        <view class="detail-row total"><text>应付金额</text><text class="primary">¥{{ formatMoney(firstSettlementData.payableTotalAmount) }}</text></view>
      </view>
    </dialog-public>

    <!-- TODO Dialog 占位弹窗 (后续逐个替换为 dialog-public + 具体内容) -->
    <dialog-public :show="showActivity" title="选择促销活动" @close="showActivity = false">
      <view class="todo-placeholder">TODO: DialogActivity → dialog-public</view>
    </dialog-public>
    <dialog-public :show="showCoupon" title="选择优惠券" @close="showCoupon = false">
      <view class="todo-placeholder">TODO: DialogCoupon → dialog-public</view>
    </dialog-public>
  </view>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { useDepotStore } from '@/store/depot'
import { firstSettlement, createMallOrder, createPickupOrderPay } from '@/api/pickup'
import { formatMoney, navigate } from '@/utils'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const userStore = useUserStore()
const depotStore = useDepotStore()

// ===== 参数 =====
const cardType = ref('LUXURY_GOODS_CARD')
const itemsRaw = ref([]) // [{ productCode, quantity }] — 从 goodsDetail 的 getSku 跳过来

// ===== 状态 =====
const loading = ref(true)
const paying = ref(false)
const expanded = ref(true)
const firstSettlementData = ref({})

const storeData = computed(() => depotStore.chosenPickupDepotData || depotStore.recommendDepotData || {})
const vipType = computed(() => userStore.userInfo?.type || 'NORMAL_MEMBER')

const formCreateOrder = reactive({
  remark: '',
  selectIntegralConsume: false,
  deliveryReq: { deliverType: 'SELF_PICKUP' },
  couponId: '',
})

// ===== 弹窗状态 =====
const showDiscount = ref(false)
const showActivity = ref(false)
const showCoupon = ref(false)

const jumpToVip = () => navigate('/pages/vip/index')

// ===== 首次结算 =====
const doFirstSettlement = async () => {
  loading.value = true
  try {
    const commonParams = {
      cartModel: 'PICKUP_CARD',
      cardType: cardType.value,
      channel: 'WXA',
      memberId: userStore.memberId,
    }
    const data = await firstSettlement({
      items: itemsRaw.value,
      ...commonParams,
    }, commonParams)
    if (data) firstSettlementData.value = data
  } catch (err) {
    console.error('[pickupCard/confirmOrder] firstSettlement', err)
  } finally {
    loading.value = false
  }
}

// ===== 提交支付 =====
const submitPay = async () => {
  if (paying.value) return
  if (!firstSettlementData.value.storeOrder) {
    uni.showToast({ title: '请先结算', icon: 'none' })
    return
  }
  paying.value = true
  try {
    const commonParams = {
      cartModel: 'PICKUP_CARD',
      cardType: cardType.value,
      channel: 'WXA',
      memberId: userStore.memberId,
      depotCode: storeData.value.code || storeData.value.depotCode,
    }

    // 1. 创建订单
    const orderData = await createMallOrder({
      items: itemsRaw.value,
      remark: formCreateOrder.remark,
      ...commonParams,
    }, commonParams)

    // 2. 获取支付参数 (提货卡专用)
    const payParam = await createPickupOrderPay({
      pickupCardOrderCode: orderData.pickupCardOrderCode,
      paymentAmount: orderData.payableTotalAmount,
    })

    // 3. 调起微信支付
    await new Promise((resolve, reject) =>
      uni.requestPayment({ ...payParam, success: resolve, fail: reject })
    )

    // 4. 支付成功 → 跳交易成功页
    uni.redirectTo({
      url: `/pages-sub/pickupCard/tradeSuccess/index?pickupCardOrderCode=${orderData.pickupCardOrderCode}&payableTotalAmount=${orderData.payableTotalAmount}`,
    })
  } catch (err) {
    if (err?.errMsg?.includes('cancel')) {
      uni.showToast({ title: '已取消支付', icon: 'none' })
    } else {
      console.error('[pickupCard/confirmOrder] pay', err)
    }
  } finally {
    paying.value = false
  }
}

// ===== 生命周期 =====
onLoad((options) => {
  cardType.value = options.cardType || 'LUXURY_GOODS_CARD'
  // 从购物车传入的商品列表 (JSON 编码)
  if (options.items) {
    try { itemsRaw.value = JSON.parse(options.items) } catch (_) {}
  }
  if (itemsRaw.value.length) doFirstSettlement()
})
</script>

<style scoped>
/* ===== 门店 ===== */
.store-box {
  background: #fff;
  padding: 24rpx 32rpx;
  margin-bottom: 16rpx;
}

.store-top {
  display: flex;
  align-items: center;
}

.store-name {
  font-size: 28rpx;
  color: #111;
  flex: 1;
}

.store-arrow {
  color: #ccc;
  font-size: 32rpx;
}

.pickup-time {
  display: flex;
  gap: 16rpx;
  margin-top: 12rpx;
}

.time-label { font-size: 24rpx; color: #999; }
.time-value { font-size: 24rpx; color: #666; }

/* ===== 订单商品 ===== */
.order-box {
  background: #fff;
  margin-bottom: 16rpx;
}

.order-header {
  padding: 20rpx 32rpx;
  border-bottom: 1rpx solid #f5f5f5;
}

.order-title {
  font-size: 26rpx;
  color: #111;
  font-weight: 500;
}

.order-items {
  padding: 0 24rpx;
}

.order-items.collapsed {
  max-height: 192rpx;
  overflow: hidden;
}

.order-item {
  display: flex;
  padding: 20rpx 8rpx;
  gap: 20rpx;
}

.order-item + .order-item {
  border-top: 1rpx solid #f5f5f5;
}

.item-img {
  width: 128rpx;
  height: 128rpx;
  border-radius: 8rpx;
  flex-shrink: 0;
}

.item-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.item-name {
  font-size: 26rpx;
  color: #111;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 1;
  overflow: hidden;
}

.item-qty {
  font-size: 24rpx;
  color: #999;
}

.item-price-row {
  display: flex;
  gap: 8rpx;
  align-items: baseline;
}

.item-price {
  font-size: 28rpx;
  font-weight: 600;
  color: #ff581b;
}

.item-origin {
  font-size: 22rpx;
  color: #999;
  text-decoration: line-through;
}

.expand-toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  padding: 16rpx 0;
  border-top: 1rpx solid #f5f5f5;
  font-size: 24rpx;
  color: #666;
}

.expand-arrow {
  display: inline-block;
  transition: transform 0.2s;
}

.expand-arrow.rotated {
  transform: rotate(90deg);
}

.bill-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 32rpx;
  border-top: 1rpx solid #f5f5f5;
}

.bill-discount {
  font-size: 24rpx;
  color: #ff581b;
}

.bill-total {
  font-size: 26rpx;
  color: #111;
}

.bill-price {
  font-size: 32rpx;
  font-weight: 700;
  color: #ff581b;
}

/* ===== 权益 ===== */
.vip-promo {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(90deg, #fff8e6, #fff);
  margin-bottom: 16rpx;
  padding: 20rpx 32rpx;
}

.promo-text { font-size: 24rpx; color: #ff9500; flex: 1; }
.promo-action {
  font-size: 22rpx;
  color: #fff;
  background: #ff9500;
  padding: 6rpx 20rpx;
  border-radius: 24rpx;
}

/* ===== 通用行 ===== */
.common-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #fff;
  padding: 24rpx 32rpx;
  margin-bottom: 1rpx;
}

.row-label { font-size: 26rpx; color: #111; }
.row-value { font-size: 26rpx; color: #111; }
.row-value.primary { color: #241DC2; }
.row-value.muted { color: #999; }

/* ===== 备注 ===== */
.remark-row {
  display: flex;
  align-items: center;
  background: #fff;
  padding: 24rpx 32rpx;
  margin-bottom: 16rpx;
}

.remark-input {
  flex: 1;
  font-size: 26rpx;
  text-align: right;
}

/* ===== 优惠明细弹窗 ===== */
.discount-detail {
  padding: 16rpx 32rpx;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  padding: 12rpx 0;
  font-size: 26rpx;
  color: #333;
}

.detail-row.total {
  border-top: 1rpx solid #eee;
  padding-top: 24rpx;
  margin-top: 12rpx;
  font-weight: 600;
}

.detail-row .primary {
  color: #ff581b;
}

.todo-placeholder {
  padding: 40rpx;
  text-align: center;
  color: #999;
  font-size: 26rpx;
}

/* ===== 底部支付栏 ===== */
.pay-bar {
  display: flex;
  align-items: center;
  padding: 16rpx 24rpx;
  padding-bottom: calc(max(env(safe-area-inset-bottom), 32rpx));
  background: #fff;
  border-top: 1rpx solid #eee;
  gap: 24rpx;
}

.pay-left {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.pay-total {
  font-size: 34rpx;
  font-weight: 700;
  color: #ff581b;
}

.pay-discount {
  font-size: 22rpx;
  color: #999;
}

.pay-btn {
  width: 280rpx;
  height: 80rpx;
  line-height: 80rpx;
  background: #241DC2;
  color: #fff;
  border-radius: 40rpx;
  font-size: 28rpx;
  border: none;
  padding: 0;
}

.pay-btn::after { border: none; }
.pay-btn[disabled] { background: #ccc; color: #fff; }
</style>
