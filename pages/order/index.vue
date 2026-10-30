<template>
  <view class="container page-container bg-bg">
    <view class="tabs flex bg-card radius-md mb-lg">
      <view class="tab flex-1 text-center py-md text-md text-secondary radius-sm bg-brand text-white font-semibold">全部</view>
      <view class="tab flex-1 text-center py-md text-md text-secondary radius-sm">待付款</view>
      <view class="tab flex-1 text-center py-md text-md text-secondary radius-sm">待发货</view>
      <view class="tab flex-1 text-center py-md text-md text-secondary radius-sm">待收货</view>
      <view class="tab flex-1 text-center py-md text-md text-secondary radius-sm">已完成</view>
    </view>
    <view class="placeholder flex-col-center">
      <uni-icons type="cart" size="64" color="#ccc" />
      <text class="placeholder-text mt-sm text-lg text-tertiary">暂无订单</text>
    </view>
  </view>
</template>

<script setup>
</script>

<style src="./order.css" scoped></style>
