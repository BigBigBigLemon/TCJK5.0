<template>
  <view class="orderbox" v-if="items.length">
    <view class="orderbox-header">
      <text class="orderbox-name">{{ storeName || '同城酒库' }}</text>
      <text class="orderbox-tag" v-if="storeShortName">{{ storeShortName }}</text>
    </view>

    <view class="orderlist">
      <view class="orderlist-child" v-for="(item, index) in visibleItems" :key="item.id || item.productCode || index">
        <image
          class="orderlist-img"
          lazy-load
          :lazy-load-margin="0"
          :src="imgPrefix + (item.logo || 'wxaNew/tcjk_1.png')"
          mode="aspectFill"
        ></image>
        <view class="orderlist-right">
          <view class="orderlist-head">
            <text class="ordername">{{ item.productName }}</text>
            <text class="goods-num">x{{ item.quantity }}</text>
          </view>
          <view class="orderinfo" v-if="iceParts(item).length">
            <template v-for="(part, pIdx) in iceParts(item)" :key="pIdx">
              <text class="orderinfo-text">{{ part }}</text>
              <text class="orderinfo-sep" v-if="pIdx < iceParts(item).length - 1">|</text>
            </template>
          </view>
          <view class="pricebox">
            <text class="plusprice"><text class="plusprice-yen">￥</text>{{ formatMoney(item.price) }}</text>
            <text class="original-price" v-if="item.price !== item.normalFinalPrice">
              ￥{{ formatMoney(item.normalFinalPrice) }}
            </text>
          </view>
        </view>
      </view>
    </view>

    <view class="expand-toggle" v-if="items.length > 1" @click="expanded = !expanded">
      <text class="expand-text">{{ expanded ? '收起' : `展开全部（ ${items.length}件 ）` }}</text>
      <uni-icons class="expand-icon" :type="expanded ? 'up' : 'down'" size="12" color="#757575"></uni-icons>
    </view>

    <view class="bill-amount" @click="emit('showDiscount')">
      <text class="bill-discount">共优惠：<text class="st-ff581b">{{ formatMoney(discountMoneyTotal) }}</text><view class="st-arrow-right7"></view></text>
      <text class="bill-total">合计<text class="bill-total-num"><text class="bill-yen">￥</text>{{ formatMoney(payableTotalAmount) }}</text></text>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { formatMoney } from '@/utils'
import { formatIceText } from '../helpers'

/** 商品清单 (复用旧项目 confirmOrder.css .orderbox) */
const props = defineProps({
  items: { type: Array, default: () => [] },
  storeName: { type: String, default: '' },
  storeShortName: { type: String, default: '' },
  imgPrefix: { type: String, default: '' },
  discountMoneyTotal: { type: Number, default: 0 },
  payableTotalAmount: { type: Number, default: 0 },
})
const emit = defineEmits(['showDiscount'])

const expanded = ref(false)
const visibleItems = computed(() => expanded.value ? props.items : props.items.slice(0, 1))
const iceParts = (item) => formatIceText(item).split(' ').filter(Boolean)
</script>

<style scoped>
.orderbox {
  position: relative;
  padding: 32rpx 32rpx 0 32rpx;
  margin-top: 32rpx;
  background-color: #fff;
  border-radius: 12rpx;
}
.orderbox-header {
  display: flex;
  align-items: center;
  height: 36rpx;
}
.orderbox-name {
  font-size: 24rpx;
  font-weight: 500;
  color: #111;
}
.orderbox-tag {
  display: flex;
  align-items: center;
  height: 32rpx;
  padding: 0 12rpx;
  margin-left: 12rpx;
  font-size: 20rpx;
  color: #111;
  border-radius: 24rpx 12rpx 2rpx 24rpx;
  background-color: #ffd01c;
}
.orderlist {
  margin-top: 16rpx;
}
.orderlist-child {
  display: flex;
  padding: 24rpx 0;
}
.orderlist-img {
  flex-shrink: 0;
  width: 144rpx;
  height: 144rpx;
  background-color: #f6f6f6;
  border-radius: 4rpx;
}
.orderlist-right {
  flex: 1;
  position: relative;
  margin-left: 16rpx;
  overflow: hidden;
}
.orderlist-head {
  display: flex;
  justify-content: space-between;
  max-height: 68rpx;
}
.ordername {
  line-height: 34rpx;
  font-size: 24rpx;
  font-weight: 500;
  color: #111;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}
.goods-num {
  margin-left: 32rpx;
  line-height: 34rpx;
  font-size: 24rpx;
  font-weight: 600;
  color: #999;
}
.orderinfo {
  display: flex;
  align-items: center;
  overflow: hidden;
}
.orderinfo-text,
.orderinfo-sep {
  line-height: 32rpx;
  font-size: 20rpx;
  color: #999;
}
.orderinfo-sep {
  margin: 0 12rpx;
}
.pricebox {
  position: absolute;
  right: 0;
  bottom: 8rpx;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}
.plusprice {
  display: flex;
  align-items: center;
  height: 32rpx;
  margin-bottom: 8rpx;
  font-size: 32rpx;
  font-weight: 600;
  color: #241dc2;
}
.plusprice-yen {
  margin-right: 2rpx;
  font-size: 20rpx;
  color: #241dc2;
}
.original-price {
  text-decoration: line-through;
  line-height: 28rpx;
  font-size: 20rpx;
  color: #757575;
}
.expand-toggle {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 26rpx 0;
  border-top: 1rpx solid #f0f0f0;
  border-bottom: 1rpx solid #f0f0f0;
}
.expand-text {
  font-size: 24rpx;
  color: #757575;
  font-weight: 500;
  margin-right: 8rpx;
}
.bill-amount {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  padding-bottom: 20rpx;
  padding-top: 0;
  border-top: none;
}
.bill-discount {
  display: flex;
  align-items: center;
  font-size: 24rpx;
  color: #111;
}
.bill-discount .st-arrow-right7 {
  margin-left: 8rpx;
  position: relative;
  top: -4rpx;
  vertical-align: middle;
}
.bill-total {
  margin-left: 32rpx;
  line-height: 40rpx;
  font-size: 24rpx;
  font-weight: 500;
  color: #111;
}
.bill-total-num {
  margin-left: 16rpx;
  font-size: 40rpx;
  font-weight: 600;
}
.bill-yen {
  margin-right: 2rpx;
  font-size: 24rpx;
  font-weight: 700;
}
</style>
