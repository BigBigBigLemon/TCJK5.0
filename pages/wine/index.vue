<template>
  <view class="container">
    <view class="header">
      <uni-icons type="shop" size="48" color="#1890ff" />
      <text class="title">酒库</text>
      <text class="subtitle">精选好酒，品类丰富</text>
    </view>
    <view class="placeholder">
      <uni-icons type="goods" size="64" color="#ccc" />
      <text class="placeholder-text">酒库页面开发中...</text>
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
  padding: 60rpx 0;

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
