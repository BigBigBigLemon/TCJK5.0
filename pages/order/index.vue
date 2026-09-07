<template>
  <view class="container">
    <view class="header">
      <button class="t-check" role="checkbox" aria-checked="false">
        <svg viewBox="0 0 10.1668 10.1668">
          <path d="M1 5.52L3.92 9.17L9.17 1" />
        </svg>
      </button>
    </view>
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

<style lang="scss" scoped>
:root {
  --check-box: 150ms;
  --check-draw: 350ms;
  --check-delay: 0ms;
  --check-uncheck: 150ms;
  --check-ease: cubic-bezier(0.22, 1, 0.36, 1);
}
.t-check {
  transition:
    background var(--check-box) var(--check-ease),
    box-shadow var(--check-box) var(--check-ease);
}
.t-check svg path {
  stroke-dasharray: var(--check-len, 15);
  stroke-dashoffset: var(--check-len, 15);
  transition: stroke-dashoffset var(--check-uncheck) var(--check-ease);
}
.t-check[aria-checked="true"] svg path {
  stroke-dashoffset: 0;
  transition: stroke-dashoffset var(--check-draw) var(--check-ease) var(--check-delay);
}
.container {
  padding: 30rpx;
  min-height: 100vh;
  background-color: #f5f5f5;
  box-sizing: border-box;
}

.header {
  text-align: center;
  padding: 40rpx 0;

  .title {
    display: block;
    font-size: 40rpx;
    font-weight: bold;
    color: #333;
    margin: 20rpx 0 10rpx;
  }

  .subtitle {
    font-size: 26rpx;
    color: #999;
  }
}

.tabs {
  display: flex;
  background-color: #fff;
  border-radius: 12rpx;
  padding: 10rpx;
  margin-bottom: 30rpx;

  .tab {
    flex: 1;
    text-align: center;
    padding: 20rpx 0;
    font-size: 26rpx;
    color: #666;
    border-radius: 8rpx;

    &.active {
      background-color: #1890ff;
      color: #fff;
    }
  }
}

.placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100rpx 0;

  .placeholder-text {
    margin-top: 20rpx;
    font-size: 28rpx;
    color: #999;
  }
}
</style>
