<template>
  <view class="container">
    <view class="header">
      <uni-icons type="list" size="48" color="#1890ff" />
      <text class="title">订单</text>
      <text class="subtitle">我的订单</text>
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
