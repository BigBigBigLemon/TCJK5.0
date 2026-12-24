<template>
  <half-sheet v-model:show="visible" :title="''" :show-close="false" max-height="85vh">
    <view class="st-popup-close" @click="visible = false">
      <uni-icons type="closeempty" size="36" color="#111"></uni-icons>
    </view>
    <text class="st-popup-title">{{ title }}</text>

    <!-- 促销活动 / 订单活动 (旧 DialogActivity) -->
    <scroll-view scroll-y type="list" class="activity-scroll" v-if="mode === 'activity'">
      <view
        class="activity-child"
        v-for="item in list"
        :key="item.id || item.couponId"
        @click="handleSelect(item)"
      >
        <text class="activity-name">{{ item.name }}</text>
        <view class="st-checkbox st-checkbox--large" :class="isSelected(item) ? 'st-checkbox--checked' : ''"></view>
      </view>
      <empty-data v-if="!list.length" first-line="暂无可用活动" />
    </scroll-view>

    <!-- 优惠券 (旧 DialogCoupon) -->
    <scroll-view scroll-y type="list" class="coupon-scroll" v-else-if="mode === 'coupon' && list.length">
      <view
        class="coupon-child"
        v-for="item in list"
        :key="item.couponId"
        :class="{
          'coupon-child--checked': isSelected(item),
          'coupon-child--disabled': item.userType === 0,
          'coupon-child--plain': String(item.couponId) === '-1',
        }"
        @click="handleSelect(item)"
      >
        <view class="st-coupon-moneybox" v-if="String(item.couponId) !== '-1'">
          <text class="st-coupon-money" v-if="item.promotionTypeCode === 'MONEY_OFF'">
            <text class="st-coupon-yen">¥</text>{{ Number(item.faceValue) / 100 }}
          </text>
          <text class="st-coupon-money" v-else-if="item.promotionTypeCode === 'DISCOUNT'">
            {{ Number(item.faceValue) * 10 }}<text class="st-coupon-fold">折</text>
          </text>
        </view>
        <view class="coupon-right">
          <text class="coupon-name">{{ couponTitle(item) }}</text>
          <text class="coupon-lifespan" v-if="item.validityEdate">有效期至{{ item.validityEdate }}</text>
        </view>
        <view class="st-checkbox st-checkbox--large coupon-check" :class="isSelected(item) ? 'st-checkbox--checked' : ''"></view>
      </view>
    </scroll-view>
    <empty-data v-else-if="mode === 'coupon'" first-line="暂无优惠券" />

    <!-- 三方物流快递 (旧 DialogDelivery) -->
    <scroll-view scroll-y type="list" class="activity-scroll" v-else>
      <view
        class="activity-child"
        v-for="item in list"
        :key="item.expressCode"
        @click="handleSelect(item)"
      >
        <text class="activity-name">{{ item.expressName }}</text>
        <text class="express-price"><text class="express-yen">￥</text>{{ formatMoney(item.amount) }}</text>
        <view class="st-checkbox st-checkbox--large" :class="isSelected(item) ? 'st-checkbox--checked' : ''"></view>
      </view>
      <empty-data v-if="!list.length" first-line="暂无物流选项" />
    </scroll-view>

    <view class="st-btn-view">
      <view class="st-btn" @click="handleConfirm">{{ list.length ? '确定' : '关闭' }}</view>
    </view>
  </half-sheet>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { formatMoney } from '@/utils'

/** 通用单选弹层 (复用旧 DialogActivity / DialogCoupon / DialogDelivery 视觉) */
const props = defineProps({
  show: { type: Boolean, default: false },
  mode: { type: String, default: 'activity' }, // activity | coupon | express
  title: { type: String, default: '请选择' },
  list: { type: Array, default: () => [] },
  value: { type: Object, default: () => ({}) },
})
const emit = defineEmits(['update:show', 'confirm'])

const visible = computed({
  get: () => props.show,
  set: (val) => emit('update:show', val),
})
const selected = ref({})

const idOf = (item) => {
  if (props.mode === 'coupon') return item?.couponId
  if (props.mode === 'express') return item?.expressCode
  return item?.id
}

const isSelected = (item) => idOf(item) !== undefined && idOf(item) === idOf(selected.value)

const couponTitle = (item) => {
  if (String(item.couponId) === '-1') return '不使用优惠券'
  const dict = { FACE_VALUE: '面值券', DISCOUNT: '折扣券', MONEY_OFF: '满减券', GIFT: '礼品券' }
  return `${dict[item.promotionTypeCode] || '优惠券'} | ${item.couponName}`
}

watch(() => props.show, (val) => {
  if (val) selected.value = props.value || {}
})

const handleSelect = (item) => {
  if (item.userType === 0) return
  selected.value = item
}

const handleConfirm = () => {
  emit('confirm', selected.value)
  visible.value = false
}
</script>

<style scoped>
.activity-scroll,
.coupon-scroll {
  max-height: 750rpx;
  padding: 0 32rpx;
}
.activity-child {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 26rpx 0;
  border-bottom: 1rpx solid #f5f5f5;
}
.activity-name {
  flex: 1;
  margin-right: 48rpx;
  line-height: 36rpx;
  font-size: 24rpx;
  color: #111;
}
.express-price {
  margin-right: 16rpx;
  font-size: 32rpx;
  font-weight: 600;
  color: #241dc2;
}
.express-yen {
  margin-right: 2rpx;
  font-size: 20rpx;
  font-weight: 700;
}
.coupon-child {
  display: flex;
  position: relative;
  height: 148rpx;
  margin-top: 48rpx;
}
.coupon-child--plain {
  align-items: center;
  height: 80rpx;
  margin-top: 24rpx;
}
.coupon-child--disabled {
  opacity: 0.4;
}
.coupon-right {
  flex: 1;
  margin-left: 24rpx;
  overflow: hidden;
}
.coupon-child--plain .coupon-right {
  margin-left: 0;
}
.coupon-name {
  display: block;
  margin-top: 13rpx;
  font-size: 24rpx;
  font-weight: 500;
  color: #111;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}
.coupon-lifespan {
  display: block;
  margin-top: 8rpx;
  font-size: 20rpx;
  color: #999;
}
.coupon-check {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  margin: auto 0;
}
</style>
