<template>
  <view class="container page-container bg-bg">
    <view class="vip-card">
      <view class="card-header">
        <text class="card-title text-xxl font-bold">同城酒库会员</text>
        <uni-icons type="star" size="24" color="#faad14" />
      </view>
      <text class="card-subtitle text-md">尊享专属权益</text>
      <view class="card-btn mt-lg text-lg">立即开通</view>
    </view>

    <view class="benefits mt-lg bg-card radius-lg p-lg">
      <view class="section-title text-xl font-bold text-regular mb-sm">会员权益</view>
      <view class="benefit-list flex flex-wrap gap-md">
        <view class="benefit-item flex items-center radius-md">
          <uni-icons type="gift" size="20" color="#1890ff" />
          <text>专属折扣</text>
        </view>
        <view class="benefit-item flex items-center radius-md">
          <uni-icons type="wallet" size="20" color="#1890ff" />
          <text>积分翻倍</text>
        </view>
        <view class="benefit-item flex items-center radius-md">
          <uni-icons type="heart" size="20" color="#1890ff" />
          <text>优先配送</text>
        </view>
        <view class="benefit-item flex items-center radius-md">
          <uni-icons type="phone" size="20" color="#1890ff" />
          <text>专属客服</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
</script>

<style src="./vip.css" scoped></style>
