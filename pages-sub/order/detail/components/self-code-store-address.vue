<template>
  <view class="self-code-store-address">
    <!-- 自提码卡片 (自取单 + WAIT_RECEIVE 状态) -->
    <view v-if="showBarcode" class="selfcodebox">
      <umi-barcode type="barcode" format="code128" :value="orderDetail.delivery?.selfCode || orderDetail.pickupCode || ''"
        height="136" width="700" :margin="0" />
      <text class="content">自提码：<text>{{ orderDetail.delivery?.selfCode || orderDetail.pickupCode }}</text></text>
      <text class="tip">凭自提码提货</text>
    </view>

    <!-- 门店信息 (自取单必有) -->
    <view v-if="showStore" class="storeaddress">
      <text class="address">{{ orderDetail.depotName }}</text>
      <text class="photo">{{ orderDetail.consignee?.consigneeMobile }}</text>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import UmiBarcode from '@/uni_modules/umi-barcode/components/umi-barcode/umi-barcode.vue'

const props = defineProps({
  orderDetail: { type: Object, default: () => ({}) },
})

/** 是否显示条形码卡片: 自取单 + 等待收货状态 + 有自提码 */
const showBarcode = computed(() => {
  const d = props.orderDetail
  return d.nowState === 'WAIT_RECEIVE' &&
    d.delivery?.deliverType === 'USER_TRANSPORT' &&
    (d.delivery?.selfCode || d.pickupCode)
})

/** 是否显示门店信息: 自取单 */
const showStore = computed(() => {
  return props.orderDetail.delivery?.deliverType === 'USER_TRANSPORT'
})
</script>

<style scoped>
/* ===============================================
 * 自提码 + 门店信息 — 还原旧 SelfCodeAndStoreAddress.vue 样式
 * =============================================== */

/* 自提码卡片 */
.selfcodebox {
  padding: 32rpx;
  margin-top: 32rpx;
  background-color: #fff;
  border-radius: 12rpx;
}
.selfcodebox .content {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 36rpx;
  margin-top: 32rpx;
  font-size: 24rpx;
}
.selfcodebox .content text {
  font-size: 32rpx;
  font-weight: 500;
  color: #241DC2;
}
.selfcodebox .tip {
  display: block;
  margin-top: 8rpx;
  text-align: center;
  line-height: 24rpx;
  font-size: 20rpx;
  color: #999;
}

/* 门店信息 */
.storeaddress {
  padding: 32rpx;
  margin-top: 32rpx;
  border-radius: 12rpx;
  background-color: #fff;
}
.storeaddress .address {
  display: block;
  line-height: 54rpx;
  font-size: 36rpx;
  font-weight: 500;
}
.storeaddress .photo {
  display: block;
  margin-top: 16rpx;
  line-height: 42rpx;
  font-size: 28rpx;
  color: #757575;
}
</style>
