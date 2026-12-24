<template>
  <view v-if="!hidden" class="toptab">
    <view class="tab-container" :class="from === 'waisong' ? 'tab-container--waisong' : 'tab-container--ziqu'">
      <view class="tab-bg" :class="from === 'waisong' ? 'tab-bg--waisong' : 'tab-bg--ziqu'"></view>
      <view class="tab-item" :class="{ 'tab-item--active': from === 'waisong' }" @click="emit('change', 'waisong')">
        <text class="tab-label">{{ waisongName }}</text>
        <view v-if="from === 'waisong'" class="tab-mark tab-mark--left"></view>
      </view>
      <view class="tab-item" :class="{ 'tab-item--active': from === 'ziqu' }" @click="emit('change', 'ziqu')">
        <text class="tab-label">门店自取</text>
        <view v-if="from === 'ziqu'" class="tab-mark tab-mark--right"></view>
      </view>
    </view>
  </view>
</template>

<script setup>
/** 配送方式切换 Tab (复用旧项目 confirmOrder.css .toptab 视觉; 重新下单时隐藏) */
defineProps({
  from: { type: String, default: 'waisong' },
  waisongName: { type: String, default: '配送上门' },
  hidden: { type: Boolean, default: false },
})
const emit = defineEmits(['change'])
</script>

<style scoped>
.toptab {
  padding: 0;
}
.tab-container {
  position: relative;
  display: flex;
  border-radius: 38rpx 38rpx 0 0;
  overflow: hidden;
  background-color: #f5f5f5;
}
.tab-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 80%;
  height: 100%;
  background-image: url('https://tcjk-dev.oss-cn-beijing.aliyuncs.com/wxa4.0/other/switch-bg.png');
  background-position: center;
  background-size: 100% 100%;
  transition: transform 0.3s ease;
  z-index: 1;
}
.tab-bg--waisong {
  transform: translateX(-30%);
}
.tab-bg--ziqu {
  transform: translateX(54%);
}
.tab-item {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100rpx;
  position: relative;
  z-index: 2;
}
.tab-label {
  font-size: 28rpx;
  color: #575757;
  font-weight: 500;
}
.tab-item--active .tab-label {
  color: #241dc2;
  font-weight: 900;
}
.tab-mark {
  position: absolute;
  top: 52rpx;
  width: 36rpx;
  height: 20rpx;
  background-image: url('/static/images/other/item-bg-icon.png');
  background-size: 36rpx 20rpx;
  z-index: 0;
}
.tab-mark--left {
  left: 208rpx;
}
.tab-mark--right {
  right: 208rpx;
}
</style>
