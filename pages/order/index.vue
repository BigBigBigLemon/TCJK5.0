<template>
  <view class="container">
    <view class="tabs">
      <view class="tab active">全部</view>
      <view class="tab">待付款</view>
      <view class="tab">待发货</view>
      <view class="tab">待收货</view>
      <view class="tab">已完成</view>
    </view>
    <view class="placeholder">
      <uni-icons type="cart" size="64" color="#ccc" />
      <text class="placeholder-text">暂无订单</text>
    </view>
  </view>
</template>

<script setup>
</script>

<style src="./order.css" scoped></style>
