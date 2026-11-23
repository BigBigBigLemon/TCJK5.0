<template>
    <view class="no-data">
        <image class="no-data-img" :src="resolvedImg" mode="widthFix"></image>
        <view class="no-data-text">{{ firstLine }}</view>
        <view class="no-data-text" v-if="secondLine">{{ secondLine }}</view>
    </view>
</template>

<script setup>
import { computed } from 'vue'
const imgPrefix = import.meta.env.VITE_IMG_PREFIX

/** 空数据占位 */
const props = defineProps({
  /** 主文案 */
  firstLine: { type: String, default: '暂无数据' },
  /** 副文案 */
  secondLine: { type: String, default: '' },
  /**
   * 占位图
   * 传相对路径(如 wxa4.0/noData.png)自动拼 VITE_IMG_PREFIX
   * 传完整 http(s) URL 直接使用
   */
  imgUrl: { type: String, default: 'wxa4.0/noData.png' },
})

const resolvedImg = computed(() => {
  if (!props.imgUrl) return ''
  if (/^https?:\/\//.test(props.imgUrl)) return props.imgUrl
  return imgPrefix + props.imgUrl
})
</script>

<style scoped>
.no-data {
    text-align: center;
}

.no-data-img {
    width: 360rpx;
    height: 360rpx;
    margin: 0 auto;
}

.no-data-text {
    padding-bottom: 24rpx;
    font-weight: 400;
    font-size: 24rpx;
    line-height: 32rpx;
    color: #757575;
}
</style>
