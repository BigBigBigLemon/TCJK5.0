<template>
  <view class="container">
    <view class="vip-card">
      <view class="card-header">
        <text class="card-title">同城酒库会员</text>
        <uni-icons type="star" size="24" color="#faad14" />
      </view>
      <text class="card-subtitle">尊享专属权益</text>
      <view class="card-btn">立即开通</view>
    </view>

    <view class="benefits">
      <view class="section-title">会员权益</view>
      <view class="benefit-list">
        <view class="benefit-item">
          <uni-icons type="gift" size="20" color="#1890ff" />
          <text>专属折扣</text>
        </view>
        <view class="benefit-item">
          <uni-icons type="wallet" size="20" color="#1890ff" />
          <text>积分翻倍</text>
        </view>
        <view class="benefit-item">
          <uni-icons type="heart" size="20" color="#1890ff" />
          <text>优先配送</text>
        </view>
        <view class="benefit-item">
          <uni-icons type="phone" size="20" color="#1890ff" />
          <text>专属客服</text>
        </view>
      </view>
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

.vip-card {
  background: linear-gradient(135deg, #faad14 0%, #ff7a45 100%);
  border-radius: 20rpx;
  padding: 40rpx;
  color: #fff;

  .card-header {
    display: flex;
    align-items: center;
    margin-bottom: 10rpx;

    .card-title {
      font-size: 36rpx;
      font-weight: bold;
      margin-right: 10rpx;
    }
  }

  .card-subtitle {
    font-size: 26rpx;
    opacity: 0.9;
  }

  .card-btn {
    margin-top: 30rpx;
    background-color: rgba(255, 255, 255, 0.25);
    padding: 16rpx 40rpx;
    border-radius: 40rpx;
    display: inline-block;
    font-size: 28rpx;
  }
}

.benefits {
  margin-top: 30rpx;
  background-color: #fff;
  border-radius: 16rpx;
  padding: 30rpx;

  .section-title {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 20rpx;
  }
}

.benefit-list {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
}

.benefit-item {
  width: calc(50% - 10rpx);
  display: flex;
  align-items: center;
  padding: 24rpx;
  background-color: #f8f8f8;
  border-radius: 12rpx;
  font-size: 28rpx;
  color: #333;

  text {
    margin-left: 16rpx;
  }
}
</style>
