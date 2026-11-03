<template>
  <view class="gift-bag"
    v-if="swiperVipType === 'PAID_MEMBER' || swiperVipType === 'VIP_MEMBER' || swiperVipType === 'FRANCHISEE_MEMBER'">
    <image class="gift-bag-top-image" :src="`${imgPrefix}wxa4.0/vip/vipGift2.png`" mode="widthFix"></image>
    <scroll-view class="coupon" scroll-x :show-scrollbar="false">
      <image v-for="item in plusCardInfo.couponList" class="coupon-item" :src="item.pic" mode="heightFix" />
    </scroll-view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { useMemberStore } from '@/store/member'

const plusCardInfo = computed(() => useMemberStore().plusCardInfo) // 开通plus数据
console.log(plusCardInfo.value)
const vipCardInfo = computed(() => useMemberStore().vipCardInfo) // 开通vip数据

const props = defineProps({
  imgPrefix: { type: String, required: true },
  swiperVipType: { type: String, default: 'NORMAL_MEMBER' },
})

defineEmits(['receive'])
</script>

<style scoped>
.gift-bag {
  margin: 112rpx 32rpx 0 32rpx;
  box-sizing: border-box;
  border-radius: 24rpx;
}

.gift-bag-top-image {
  display: block;
  width: 100%;
  height: auto;
}

.coupon {
  white-space: nowrap;
  padding: 24rpx;
  box-sizing: border-box;
  background-color: #fff;
}

.coupon-item {
  display: inline-block;
  flex-shrink: 0;
  min-width: 120rpx;
  height: 352rpx;
}
</style>
