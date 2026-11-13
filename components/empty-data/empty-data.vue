<template>
    <view class="no-data">
        <image class="no-data-img" :src="imgUrl" mode="widthFix"></image>
        <view class="no-data-text">{{ firstLine }}</view>
        <view class="no-data-text">{{ secondLine }}</view>
    </view>
</template>

<script setup>
/** 空数据占位 */
defineProps({
  /** 主文案 */
  firstLine: { type: String, default: '暂无数据' },
  /** 副文案 */
  secondLine: { type: String, default: '' },
  /** 占位图 URL */
  imgUrl: { type: String, default: 'https://tcjk-dev.oss-cn-beijing.aliyuncs.com/wxa4.0/noData.png' },
})
</script>

<style scoped>
.no-data {
    text-align: center;
}

.no-data-img {
    width: 360rpx;
    height: 360rpx;
}

.no-data-text {
    padding-bottom: 24rpx;
    font-weight: 400;
    font-size: 24rpx;
    line-height: 32rpx;
    color: #757575;
}
</style>
