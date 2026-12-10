<template>
  <view class="flex-root">
    <custom-navbar title="退卡申请" />
    <scroll-view scroll-y type="list" class="page-scroll">

      <!-- 退卡流程说明 -->
      <view class="process-card">
        <text class="process-title">退卡流程须知</text>
        <text class="process-content">提交申请 → 客服审核通过 → 前往指定门店交回实体卡片 → 加客服微信上传凭证 → 客服完成退卡，金额会在1-5个工作日内原路返回</text>
      </view>

      <!-- 卡信息 -->
      <view class="info-card">
        <text class="card-title">商品提货卡信息</text>
        <view class="info-row"><text class="label">卡编号</text><text>{{ detail.pickupCardCode || '—' }}</text></view>
        <view class="info-row"><text class="label">卡类型</text><text>{{ detail.cardTypeStr || '—' }}</text></view>
        <view class="info-row"><text class="label">交易单号</text><text>{{ pickupCardOrderCode }}</text></view>
      </view>

      <!-- 退卡原因 -->
      <view class="info-card">
        <text class="card-title">退卡原因</text>
        <textarea class="reason-input" v-model="reason" placeholder="请根据实际情况说明，会影响审核通过率。" maxlength="500" />
        <text class="reason-count">{{ reason.length }}/500</text>

        <view class="upload-area">
          <view class="upload-title">退卡原因图片</view>
          <view class="upload-list">
            <view class="upload-item" v-for="(img, idx) in images" :key="idx">
              <image class="upload-img" :src="img" mode="aspectFill" />
              <view class="delete-btn" @click="deleteImage(idx)">×</view>
            </view>
            <view class="upload-add" @click="chooseImage" v-if="images.length < 3">
              <uni-icons type="plus" size="28" color="#999" />
              <text>上传图片</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 商品明细 + 退卡金额 -->
      <view class="info-card" v-if="detail.orderDetail?.orderItems?.length">
        <text class="card-title">兑换商品信息</text>
        <view class="goods-item" v-for="(item, idx) in detail.orderDetail.orderItems" :key="idx">
          <image class="goods-img"
            :src="imgPrefix + (item.logo || 'wxa4.0/other/goods-default.png')" mode="aspectFill" />
          <view class="goods-body">
            <text class="goods-name">{{ item.productName }}</text>
            <text class="goods-spec">x{{ item.quantity }}</text>
          </view>
          <text class="goods-price">¥{{ formatMoney(item.price) }}</text>
        </view>
        <view class="amount-row">
          <text>退卡金额</text>
          <text class="amount-value">¥{{ formatMoney(detail.payableAmount) }}</text>
        </view>
      </view>
    </scroll-view>

    <!-- 底部提交栏 -->
    <view class="submit-bar">
      <button class="submit-btn" :disabled="submitting" @click="submitApply">
        {{ submitting ? '提交中...' : '提交申请' }}
      </button>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getPickupCardOrderDetail } from '@/api/pickup'
import { formatMoney } from '@/utils'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX

const pickupCardOrderCode = ref('')
const reason = ref('')
const images = ref([])
const submitting = ref(false)
const detail = ref({})

const loadDetail = async () => {
  if (!pickupCardOrderCode.value) return
  try {
    const data = await getPickupCardOrderDetail({ pickupCardOrderCode: pickupCardOrderCode.value })
    if (data) detail.value = data
  } catch (err) {
    console.error('[pickupCard/returnApply]', err)
  }
}

const chooseImage = () => {
  uni.chooseImage({
    count: 3 - images.value.length,
    success: (res) => {
      images.value = [...images.value, ...res.tempFilePaths]
    },
  })
}

const deleteImage = (idx) => {
  images.value.splice(idx, 1)
}

const submitApply = async () => {
  if (!reason.value.trim()) {
    uni.showToast({ title: '请填写退卡原因', icon: 'none' })
    return
  }
  submitting.value = true
  try {
    // TODO: 后端退卡申请接口待补, 当前仅本地验证 + 跳转
    uni.showToast({ title: '申请已提交', icon: 'success' })
    setTimeout(() => uni.navigateBack(), 1500)
  } finally {
    submitting.value = false
  }
}

onLoad((options) => {
  pickupCardOrderCode.value = options.pickupCardOrderCode || ''
  loadDetail()
})
</script>

<style scoped>
/* ===== 流程说明 ===== */
.process-card {
  background: linear-gradient(135deg, #fff8e6, #fff);
  padding: 24rpx 32rpx;
  margin: 20rpx 24rpx;
  border-radius: 12rpx;
}

.process-title {
  display: block;
  font-size: 26rpx;
  font-weight: 600;
  color: #ff9500;
  margin-bottom: 12rpx;
}

.process-content {
  font-size: 24rpx;
  color: #666;
  line-height: 1.8;
}

/* ===== 信息卡片 ===== */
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

.info-row {
  display: flex;
  justify-content: space-between;
  font-size: 26rpx;
  color: #333;
  padding: 8rpx 0;
}

.info-row .label { color: #999; }

/* ===== 退卡原因 ===== */
.reason-input {
  width: 100%;
  height: 240rpx;
  background: #f5f5f5;
  border-radius: 8rpx;
  padding: 16rpx;
  font-size: 26rpx;
  color: #333;
  box-sizing: border-box;
}

.reason-count {
  display: block;
  text-align: right;
  font-size: 22rpx;
  color: #999;
  margin-top: 8rpx;
}

.upload-area {
  margin-top: 24rpx;
}

.upload-title {
  font-size: 26rpx;
  color: #333;
  margin-bottom: 12rpx;
}

.upload-list {
  display: flex;
  gap: 16rpx;
  flex-wrap: wrap;
}

.upload-item {
  position: relative;
  width: 180rpx;
  height: 180rpx;
}

.upload-img {
  width: 100%;
  height: 100%;
  border-radius: 8rpx;
}

.delete-btn {
  position: absolute;
  top: -12rpx;
  right: -12rpx;
  width: 36rpx;
  height: 36rpx;
  background: rgba(0, 0, 0, 0.6);
  color: #fff;
  border-radius: 50%;
  font-size: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.upload-add {
  width: 180rpx;
  height: 180rpx;
  background: #f5f5f5;
  border-radius: 8rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  font-size: 22rpx;
  color: #999;
}

/* ===== 商品 ===== */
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

.goods-body { flex: 1; }
.goods-name { font-size: 26rpx; color: #111; display: block; }
.goods-spec { font-size: 22rpx; color: #999; }
.goods-price { font-size: 26rpx; color: #ff581b; font-weight: 500; }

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

/* ===== 底部提交 ===== */
.submit-bar {
  padding: 16rpx 24rpx;
  padding-bottom: calc(max(env(safe-area-inset-bottom), 32rpx));
  background: #fff;
  border-top: 1rpx solid #eee;
}

.submit-btn {
  width: 100%;
  height: 88rpx;
  line-height: 88rpx;
  background: #241DC2;
  color: #fff;
  border-radius: 44rpx;
  font-size: 30rpx;
  border: none;
}

.submit-btn::after { border: none; }
.submit-btn[disabled] { background: #ccc; color: #fff; }
</style>
