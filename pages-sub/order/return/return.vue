<template>
  <view class="root">
    <custom-navbar :title="isDetailScene ? '售后详情' : '售后申请'" />

    <!-- ================================================================
         SCENE: detail 已申请 → 展示审核状态 + 进度 + 详情
         ================================================================ -->
    <template v-if="isDetailScene">
      <!-- 审核状态 -->
      <view class="audit-status">
        <text class="audit-title" :class="auditIconClass">{{ returnStateText }}</text>
        <text class="audit-tip" v-if="auditTip">{{ auditTip }}</text>
      </view>

      <!-- 退单进度 -->
      <view class="progress-box">
        <text class="box-title">退单进度</text>
        <view class="progress-list">
          <view class="progress-item" v-for="item in orderInfo.returnOrderProgress || []" :key="item.progressText"
            :class="item.state">
            <text class="progress-label">{{ item.progressText }}</text>
            <text class="progress-date" v-if="item.dealTime">
              {{ timestampToDate(item.dealTime).slice(5, 16) }}
            </text>
          </view>
        </view>
      </view>

      <!-- 订单区域 (detail 用 returnAmount) -->
      <view class="order-box">
        <text class="depot-name">{{ orderInfo.depotName || '' }}<text class="depot-code" v-if="orderInfo.depotCode">{{
          orderInfo.depotCode }}号库</text></text>
        <view class="order-list">
          <view class="order-item" v-for="(item, index) in orderInfo.items || []" :key="item.productCode + '-' + index"
            v-show="openAllOrder || index < 3">
            <image class="order-img" lazy-load :src="imgPrefix + item.logo" mode="aspectFill" />
            <view class="order-info">
              <view class="order-head">
                <text class="order-name">{{ item.productName }}</text>
                <text class="num">x{{ item.quantity }}</text>
              </view>
              <view class="order-price">
                <text class="price num-font"><text class="price-symbol">￥</text>{{ formatMoney(item.finalPrice)
                  }}</text>
              </view>
            </view>
          </view>
        </view>
        <view class="order-bottom">
          <text class="open-text" v-if="!openAllOrder && (orderInfo.items?.length || 0) > 3"
            @click="openAllOrder = true">展开全部<text class="text-label">{{ `（${orderInfo.items.length}件）` }}</text></text>
          <text class="refund-amount">退款金额<text class="refund-value">{{ formatMoney(orderInfo.returnAmount)
          }}</text></text>
        </view>
      </view>

      <!-- 退货信息列表 -->
      <view class="common-list">
        <view class="common-item">
          <text class="common-label">退货编号</text>
          <view class="common-right">
            <text>{{ orderInfo.refundCode }}</text>
            <text class="btn-copy" @click="copyContent(orderInfo.refundCode)">复制</text>
          </view>
        </view>
        <view class="common-item">
          <text class="common-label">服务类型</text>
          <view class="common-right">
            <text>{{ returnTypeText }}</text>
          </view>
        </view>
        <view class="common-item">
          <text class="common-label">申请金额</text>
          <view class="common-right">
            <text>¥{{ formatMoney(orderInfo.returnAmount) }}</text>
          </view>
        </view>
        <view class="common-item">
          <text class="common-label">申请时间</text>
          <view class="common-right">
            <text>{{ timestampToDate(orderInfo.applyTimestamp) }}</text>
          </view>
        </view>
      </view>

      <!-- 退货原因 (只读展示) -->
      <view class="reason">
        <text class="box-title">退货原因</text>
        <view class="reason-preview">
          <text class="text-content">{{ orderInfo.returnUserDescription || '无' }}</text>
          <view class="reason-imgs" v-if="orderInfo.returnUserImages?.length">
            <image class="reason-img" lazy-load v-for="(img, idx) in orderInfo.returnUserImages" :key="idx"
              :src="imgPrefix + img" mode="aspectFill" />
          </view>
        </view>
      </view>
    </template>

    <!-- ================================================================
         SCENE: apply 申请退货表单
         ================================================================ -->
    <template v-else>
      <!-- 退货类型 -->
      <view class="return-type">
        <text class="box-title">退货类型</text>
        <view class="return-type-btns">
          <view class="return-type-btn" :class="{ active: form.returnType === 'REFUND_AND_SALES_RETURN' }"
            @click="form.returnType = 'REFUND_AND_SALES_RETURN'">退货并退款</view>
          <view class="return-type-btn" :class="{ active: form.returnType === 'REFUND_AND_NO_RETURN' }"
            @click="form.returnType = 'REFUND_AND_NO_RETURN'">仅退款不退货</view>
        </view>
        <text class="return-type-tip" v-if="form.returnType === 'REFUND_AND_NO_RETURN'">
          注：仅退款不退货，仅限商品已经损坏或无法再次售卖情况，需要上传照片并通过审核
        </text>
      </view>

      <!-- 订单区域 (apply 用 paidAmount) -->
      <view class="order-box">
        <text class="box-title">退单信息</text>
        <view class="order-list">
          <view class="order-item" v-for="(item, index) in orderInfo.items || []" :key="item.productCode + '-' + index"
            v-show="openAllOrder || index < 3">
            <image class="order-img" lazy-load :src="imgPrefix + item.logo" mode="aspectFill" />
            <view class="order-info">
              <view class="order-head">
                <text class="order-name">{{ item.productName }}</text>
                <text class="num">x{{ item.quantity }}</text>
              </view>
              <view class="order-ice" v-if="item.iceQuantity > 0">
                {{ item.iceQuantity === item.quantity ? '全冰镇' : `冰镇x${item.iceQuantity}` }}
              </view>
              <view class="order-price">
                <text class="price num-font"><text class="price-symbol">￥</text>{{ formatMoney(item.finalPrice)
                  }}</text>
              </view>
            </view>
          </view>
        </view>
        <view class="order-bottom">
          <text class="open-text" v-if="!openAllOrder && (orderInfo.items?.length || 0) > 3"
            @click="openAllOrder = true">展开全部<text class="text-label">{{ `（${orderInfo.items.length}件）` }}</text></text>
          <text class="refund-amount">退款金额<text class="refund-value">{{ formatMoney(orderInfo.paidAmount)
          }}</text></text>
        </view>
      </view>

      <!-- 退货原因 -->
      <view class="reason">
        <text class="box-title">退货原因</text>
        <view class="reason-form">
          <view class="textarea-box">
            <textarea class="textarea-input" v-model="form.returnUserDescription" maxlength="500"
              placeholder="请填写退货原因" />
            <text class="textarea-count">{{ (form.returnUserDescription || '').length }}/500</text>
          </view>
          <view class="reason-upload">
            <img-picker :limit="3" v-model="form.returnUserImages" class="common-upload-img" />
          </view>
        </view>
      </view>

      <!-- 门店信息 -->
      <view class="store-box">
        <text class="box-title">门店信息</text>
        <text class="store-tip">目前暂不提供上门取货服务，退货请您将商品送到门店</text>
        <view class="store-list">
          <view class="store-item" v-if="orderInfo.depot">
            <text class="store-label">门店名称：</text>
            <text class="text-content">{{ orderInfo.depot.name }}</text>
          </view>
          <view class="store-item" v-if="orderInfo.depot">
            <text class="store-label">门店地址：</text>
            <text class="text-content">{{ orderInfo.depot.address }}</text>
          </view>
        </view>
      </view>

      <!-- 底部提交 -->
      <btn-fixed mode="bar" :disabled="submitting" @click="applyReturn">提交售后</btn-fixed>
    </template>

    <!-- ================================================================
         物流弹框 (仅 detail 场景 RETURNING 状态需要)
         ================================================================ -->
    <half-sheet v-model:show="expressVisible" title="填写退货物流" :mask-closable="true">
      <view class="express-form">
        <view class="form-item">
          <text class="form-label">物流公司</text>
          <input v-model="expressForm.expressName" placeholder="请填写物流公司" class="form-input" />
        </view>
        <view class="form-item">
          <text class="form-label">物流单号</text>
          <input v-model="expressForm.expressNumber" placeholder="请填写物流单号" class="form-input" />
        </view>
        <view class="form-item">
          <text class="form-label">退货说明</text>
          <input v-model="expressForm.expressDescription" placeholder="请填写退货说明" class="form-input" />
        </view>
        <view class="form-item upload-item">
          <text class="form-label">上传照片</text>
          <img-picker :limit="3" v-model="expressForm.expressUserImages" />
        </view>
      </view>
      <btn-fixed mode="float" width="auto" bottomGap="36rpx" :disabled="!canSubmitExpress"
        @click="submitExpress">提交</btn-fixed>
    </half-sheet>

    <!-- ================================================================
         detail 场景底部操作栏
         ================================================================ -->
    <view class="detail-bottom" v-if="isDetailScene && showDetailActions">
      <button v-if="orderInfo.returnState === 'AUDITING'" class="detail-btn detail-btn--ghost"
        @click="onCancelReturn">取消售后</button>
      <btn-fixed v-if="orderInfo.returnState === 'RETURNING' && !orderInfo.deliveryState" mode="bar"
        @click="expressVisible = true">填写物流信息</btn-fixed>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import {
  queryReturnApply, queryReturnDetail,
  applyReturnOrder, cancelReturnOrder, addReturnLogistics,
} from '@/api/order'
import { formatMoney, timestampToDate, copyContent, toast } from '@/utils'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX

// ================================================================
// 路由参数 & 场景判定
// ================================================================
const orderCode = ref('')
const scene = ref('')

/** detail 场景: 已申请后看进度 / apply 场景: 申请表单 */
const isDetailScene = computed(() => scene.value === 'detail')

// ================================================================
// 响应式状态
// ================================================================
const orderInfo = ref({})
const openAllOrder = ref(false)
const submitting = ref(false)

/** apply 表单 */
const form = ref({
  returnType: 'REFUND_AND_SALES_RETURN',
  returnUserDescription: '',
  returnUserImages: [],
})

/** 物流弹框 */
const expressVisible = ref(false)
const expressForm = ref({
  expressName: '',
  expressNumber: '',
  expressDescription: '',
  expressUserImages: [],
})

const canSubmitExpress = computed(() =>
  !!expressForm.value.expressName && !!expressForm.value.expressNumber && !!expressForm.value.expressDescription,
)

// ================================================================
// detail 场景派生
// ================================================================
const returnStateMap = {
  AUDITING: '审核中',
  DISAGREE: '审核未通过',
  RETURNING: '审核通过',
  WAIT_REFUND: '待退款',
  REFUNDED: '已退款',
  FINISHED: '退货完成',
  CANCELED: '已取消',
}
const returnStateText = computed(() => returnStateMap[orderInfo.value.returnState] || '')
const auditIconClass = computed(() => {
  const s = orderInfo.value.returnState
  if (s === 'AUDITING') return 'ing'
  if (s === 'DISAGREE') return 'fail'
  if (s === 'WAIT_REFUND') return 'daituikuan'
  return 'success'
})
const auditTip = computed(() =>
  orderInfo.value.returnState === 'RETURNING' && orderInfo.value.returnType === 'REFUND_AND_SALES_RETURN'
    ? '请尽快退货商品送回店中！'
    : '',
)
const returnTypeText = computed(() => {
  console.log(orderInfo.value.returnType)
  const t = orderInfo.value.returnType
  if (t === 'REFUND_AND_SALES_RETURN') return '退货并退款'
  if (t === 'REFUND_AND_NO_RETURN') return '仅退款不退货'
  return ''
})
const showDetailActions = computed(() => {
  const s = orderInfo.value.returnState
  return s === 'AUDITING' || (s === 'RETURNING' && !orderInfo.value.deliveryState)
})

// ================================================================
// 数据加载
// ================================================================
const fetchApply = async () => {
  try {
    orderInfo.value = await queryReturnApply({ orderCode: orderCode.value })
  } catch (e) { /* request.js 已 toast */ }
}

const fetchDetail = async () => {
  try {
    orderInfo.value = await queryReturnDetail({ orderCode: orderCode.value })
  } catch (e) { /* request.js 已 toast */ }
}

// ================================================================
// apply 场景: 提交
// ================================================================
const applyReturn = async () => {
  if (submitting.value) return
  if (!form.value.returnType) return toast('请选择退货类型')
  if (!form.value.returnUserDescription) return toast('请填写退货原因')
  if (form.value.returnType === 'REFUND_AND_NO_RETURN' && !form.value.returnUserImages.length) {
    return toast('请上传图片')
  }

  submitting.value = true
  try {
    const items = (orderInfo.value.items || []).map((item) => ({
      itemCode: item.itemCode,
      productCode: item.productCode,
      quantity: item.quantity,
    }))
    await applyReturnOrder({
      orderCode: orderCode.value,
      items,
      ...form.value,
    })
    toast('提交成功', 'success')
    // 自动切 detail 场景并刷新
    scene.value = 'detail'
    await fetchDetail()
  } catch (e) { /* request.js 已 toast */ }
  submitting.value = false
}

// ================================================================
// detail 场景: 取消售后 / 提交物流
// ================================================================
const onCancelReturn = () => {
  uni.showModal({
    title: '提示',
    content: '您确定要取消售后吗？',
    success: async (r) => {
      if (!r.confirm) return
      try {
        await cancelReturnOrder({
          orderCode: orderInfo.value,
          returnCode: orderInfo.value.refundCode,
        })
        toast('取消成功', 'success')
        await fetchDetail()
      } catch (e) { /* request.js 已 toast */ }
    },
  })
}

const submitExpress = async () => {
  if (!canSubmitExpress.value) return
  try {
    await addReturnLogistics({
      orderCode: orderCode.value,
      ...expressForm.value,
    })
    toast('提交成功', 'success')
    expressVisible.value = false
    expressForm.value = { expressName: '', expressNumber: '', expressDescription: '', expressUserImages: [] }
    await fetchDetail()
  } catch (e) { /* request.js 已 toast */ }
}

// ================================================================
// 入口
// ================================================================
onLoad(async (option) => {
  orderCode.value = option.orderCode || ''
  // scene 不传时, 根据数据实际情况自动判断: 先查 detail 接口
  console.log(option.scene)
  if (option.scene === 'apply') {
    scene.value = 'apply'
    await fetchApply()
  } else if (option.scene === 'detail') {
    scene.value = 'detail'
    await fetchDetail()
  } else {
    // 自动判定: 先查 detail, 能查到 returnState 就是 detail, 否则 apply
    try {
      await fetchDetail()
      scene.value = orderInfo.value.returnState ? 'detail' : 'apply'
      if (!orderInfo.value.returnState) await fetchApply()
    } catch (_) {
      await fetchApply()
      scene.value = 'apply'
    }
  }
})
</script>

<style scoped>
/* =========================== 根 =========================== */
.root {
  min-height: 100vh;
  padding: 32rpx 32rpx 180rpx;
  background-color: #f5f5f5;
}

.box-title {
  display: block;
  line-height: 42rpx;
  font-size: 28rpx;
  font-weight: 500;
}

/* =========================== 审核状态 =========================== */
.audit-status {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 32rpx;
  background-color: #fff;
  border-radius: 12rpx;
}

.audit-title {
  display: flex;
  align-items: center;
  font-size: 32rpx;
  font-weight: 700;
  color: #241DC2;
}

.audit-title::before {
  content: '';
  width: 48rpx;
  height: 48rpx;
  margin-right: 14rpx;
  background-position: center;
  background-size: 100%;
}

.audit-title.ing::before {
  background-image: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/order/audit-ing.png");
}

.audit-title.fail::before {
  background-image: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/order/audit-fail.png");
}

.audit-title.success::before {
  background-image: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/order/audit-success.png");
}

.audit-title.daituikuan::before {
  background-image: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/order/audit-daituikuan.png");
}

.audit-tip {
  margin-left: 32rpx;
  font-size: 24rpx;
  color: #FF581B;
}

/* =========================== 退单进度 =========================== */
.progress-box {
  padding: 32rpx;
  margin-top: 32rpx;
  background-color: #fff;
  border-radius: 12rpx;
}

.progress-list {
  display: flex;
  position: relative;
  margin-top: 24rpx;
}

.progress-list::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 8rpx;
  background-color: #EFF4FE;
  border-radius: 6rpx;
}

.progress-item {
  flex: 1;
  flex-shrink: 0;
  position: relative;
  padding-top: 38rpx;
}

.progress-item::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 8rpx;
}

.progress-item.DONE::before {
  background-color: #241DC2;
}

.progress-item.DISAGREE::before {
  background-color: #CCC;
}

.progress-item:first-child::before {
  border-radius: 6rpx 0 0 6rpx;
}

.progress-item:last-child::before {
  border-radius: 0 6rpx 6rpx 0;
}

.progress-item::after {
  content: '';
  position: absolute;
  top: -10rpx;
  left: 0;
  right: 0;
  width: 20rpx;
  height: 20rpx;
  border: 4rpx solid transparent;
  margin: 0 auto;
  background-color: #EFF4FE;
  border-radius: 50%;
}

.progress-item.DONE::after {
  background-color: #241DC2;
  border-color: #fff;
}

.progress-item.DISAGREE::after {
  background-color: #ccc;
  border-color: #fff;
}

.progress-label {
  display: block;
  text-align: center;
  line-height: 24rpx;
  font-size: 24rpx;
}

.progress-date {
  display: block;
  text-align: center;
  margin-top: 8rpx;
  font-size: 20rpx;
  color: #757575;
}

/* =========================== 订单区域 (apply + detail 共用) =========================== */
.order-box {
  padding: 32rpx;
  margin-top: 32rpx;
  background-color: #fff;
  border-radius: 12rpx;
}

.order-list {
  margin-top: 16rpx;
}

.order-item {
  display: flex;
  padding: 24rpx 0;
}

.order-img {
  flex-shrink: 0;
  width: 144rpx;
  height: 144rpx;
  background-color: #F6F6F6;
  border-radius: 4rpx;
}

.order-info {
  flex: 1;
  position: relative;
  margin-left: 16rpx;
  overflow: hidden;
}

.order-head {
  display: flex;
  justify-content: space-between;
  height: 68rpx;
}

.order-name {
  line-height: 34rpx;
  font-size: 24rpx;
  font-weight: 500;
  display: -webkit-box;
  line-clamp: 2;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

.num {
  margin-left: 32rpx;
  line-height: 34rpx;
  font-size: 24rpx;
  font-weight: 600;
  color: #999;
}

.order-ice {
  line-height: 32rpx;
  font-size: 20rpx;
  color: #999;
}

.order-price {
  position: absolute;
  right: 0;
  bottom: 8rpx;
  display: flex;
  align-items: flex-end;
}

.price {
  display: flex;
  align-items: center;
  font-size: 28rpx;
  font-weight: 600;
}

.price-symbol {
  font-size: 20rpx;
  margin-right: 2rpx;
}

.order-bottom {
  border-top: 2rpx dotted #ccc;
  padding-top: 32rpx;
  margin-top: 16rpx;
}

.open-text {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 32rpx;
  font-size: 24rpx;
  color: #757575;
}

.open-text .text-label {
  color: #111;
}

.open-text::after {
  content: '';
  width: 32rpx;
  height: 32rpx;
  background: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/bottom.png") center;
  background-size: 100% 100%;
}

.refund-amount {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  margin-top: 32rpx;
  font-size: 24rpx;
  font-weight: 500;
}

.refund-value {
  margin-left: 16rpx;
  font-size: 40rpx;
  font-weight: 600;
}

.refund-value::before {
  content: '¥';
  margin-right: 4rpx;
  font-size: 24rpx;
  font-weight: 700;
}

.depot-name {
  font-size: 28rpx;
  font-weight: 700;
}

.depot-code {
  font-size: 22rpx;
  font-weight: 500;
  color: #111;
  padding: 3rpx 6rpx;
  margin-left: 8rpx;
  border-radius: 24rpx 24rpx 4rpx 24rpx;
  background-color: #FFD01C;
}

/* =========================== apply: 退货类型 =========================== */
.return-type {
  padding: 32rpx;
  background-color: #fff;
  border-radius: 12rpx;
}

.return-type-btns {
  display: flex;
  justify-content: space-between;
  margin-top: 24rpx;
  gap: 20rpx;
}

.return-type-btn {
  flex: 1;
  height: 72rpx;
  line-height: 74rpx;
  text-align: center;
  border: 2rpx solid #f5f5f5;
  font-size: 24rpx;
  color: #111;
  background-color: #f5f5f5;
  border-radius: 8rpx;
  padding: 0;
}

.return-type-btn.active {
  border-color: #241DC2;
  color: #241DC2;
  background-color: #EFF4FE;
}

.return-type-tip {
  display: block;
  margin-top: 24rpx;
  font-size: 22rpx;
  line-height: 34rpx;
  color: #FF573E;
}

/* =========================== 公共列表 =========================== */
.common-list {
  padding: 16rpx 32rpx;
  margin-top: 32rpx;
  background-color: #fff;
  border-radius: 12rpx;
  overflow: hidden;
}

.common-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 68rpx;
}

.common-item+.common-item {
  border-top: 2rpx solid #f5f5f5;
}

.common-label {
  flex-shrink: 0;
  line-height: 68rpx;
  font-size: 24rpx;
  font-weight: 500;
}

.common-right {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  margin-left: 32rpx;
  overflow: hidden;
}

.btn-copy {
  height: 32rpx;
  padding: 0 12rpx;
  margin-left: 8rpx;
  font-size: 20rpx;
  border-radius: 24rpx 12rpx 2rpx 24rpx;
  background-color: #241DC2;
  color: #fff;
}

/* =========================== 退货原因 =========================== */
.reason {
  padding: 32rpx;
  margin-top: 32rpx;
  background-color: #fff;
  border-radius: 12rpx;
}

.textarea-box {
  position: relative;
  height: 226rpx;
  margin-top: 24rpx;
  border-radius: 8rpx;
  background-color: #f5f5f5;
}

.textarea-input {
  width: 100%;
  height: 100%;
  padding: 24rpx 24rpx 58rpx;
  font-size: 24rpx;
}

.textarea-count {
  position: absolute;
  right: 24rpx;
  bottom: 22rpx;
  line-height: 36rpx;
  font-size: 24rpx;
  color: #999;
}

.reason-upload {
  margin-top: 36rpx;
}

.reason-preview .text-content {
  display: block;
  margin-top: 24rpx;
  line-height: 36rpx;
  font-size: 24rpx;
}

.reason-imgs {
  display: flex;
  margin-top: 32rpx;
  gap: 16rpx;
}

.reason-img {
  width: 144rpx;
  height: 144rpx;
  border-radius: 4rpx;
}

/* =========================== 门店信息 =========================== */
.store-box {
  padding: 32rpx;
  margin-top: 32rpx;
  background-color: #fff;
  border-radius: 12rpx;
}

.store-tip {
  display: block;
  margin-top: 8rpx;
  line-height: 34rpx;
  font-size: 24rpx;
  color: #999;
}

.store-list {
  margin-top: 24rpx;
}

.store-item {
  display: flex;
  gap: 8rpx;
}

.store-item+.store-item {
  margin-top: 16rpx;
}

.store-item .text-content {
  line-height: 34rpx;
  font-size: 24rpx;
}

.store-label {
  flex-shrink: 0;
}

/* =========================== 物流弹框 =========================== */
.express-form {
  padding: 0 32rpx 32rpx;
}

.form-item {
  display: flex;
  padding-top: 43rpx;
}

.form-item+.form-item {
  border-top: 2rpx solid #f5f5f5;
  padding-top: 43rpx;
}

.form-item:first-of-type {
  border-top: none;
}

.form-label {
  flex-shrink: 0;
  height: 50rpx;
  line-height: 50rpx;
  font-size: 28rpx;
  font-weight: 500;
}

.form-input {
  flex: 1;
  margin-left: 24rpx;
  padding-bottom: 29rpx;
  border-bottom: 2rpx solid #f5f5f5;
  height: 50rpx;
  font-size: 28rpx;
  font-weight: 500;
}

.upload-item {
  display: block;
  padding-top: 43rpx;
}

/* =========================== detail 底部操作栏 =========================== */
.detail-bottom {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background-color: #fff;
  box-shadow: 0 -10rpx 40rpx 0 rgba(31, 40, 51, 0.05);
  padding: 24rpx 32rpx;
  z-index: 10;
}

.detail-btn {
  height: 64rpx;
  padding: 0 24rpx;
  font-size: 24rpx;
  font-weight: 700;
  border-radius: 32rpx 32rpx 8rpx 32rpx;
  background-color: #241DC2;
  color: #fff;
  border: none;
  margin-left: auto;
}

.detail-btn::after {
  border: none;
}

.detail-btn--ghost {
  background-color: #EFF4FE;
  color: #241DC2;
  margin-right: 24rpx;
}
</style>
