<template>
  <view class="btn-float" @click="goCouponList">
    <image class="icon-coupon" src="/static/images/other/float-coupon.png" />
    <text class="text-coupon">优惠券</text>
  </view>
</template>

<script setup>
const goCouponList = () => {
  uni.navigateTo({ url: '/pages-sub/user/coupon/coupon' })
}
</script>

<style scoped>
.btn-float {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: fixed;
  bottom: 220rpx;
  right: 30rpx;
  width: 120rpx;
  height: 130rpx;
  border-radius: 12rpx;
  background-color: #fff;
  z-index: 100;
  box-shadow: 0 0 10rpx rgba(0, 0, 0, 0.2);
}

.icon-coupon {
  width: 50rpx;
  height: 50rpx;
}

.text-coupon {
  font-size: 24rpx;
  margin-top: 20rpx;
}
</style>
