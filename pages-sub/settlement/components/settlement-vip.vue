<template>
  <view v-if="showPromo || showPriority" :class="vipType">
    <!-- 普通会员: 开通 PLUS 引导 (旧 .quanyi) -->
    <view class="quanyi" v-if="showPromo" @click="emit('openVip')">
      <view class="economize">
        <text>开通</text>
        <view class="economize-plus"></view>
        <text>会员</text>
        <view class="recommend-tag">推荐</view>
      </view>
      <text class="qynum">{{ promoTitle }}</text>
      <view class="st-checkbox st-checkbox--quanyi quanyi-checkbox"></view>
    </view>

    <!-- 会员优先配送 (旧 .memberTypeDeliveryVo) -->
    <view class="member-card" v-if="showPriority" @click="handleToggle">
      <view class="member-bg"></view>
      <view class="member-title">
        <view class="member-title-logo"></view>
        <text class="member-title-text">会员【优先配送】</text>
      </view>
      <view class="member-right">
        <template v-if="vipType === 'plus'">
          <text class="shengyu">本月剩余可享<text class="shengyu-num">{{ memberTypeDeliveryVo.priorityDeliveryCount }}</text>次</text>
          <view class="st-checkbox" :class="checked ? 'st-checkbox--checked' : ''"></view>
        </template>
        <template v-else>
          <text class="shengyu">永久畅享</text>
          <view class="st-checkbox st-checkbox--checked" :class="vipType === 'vip' ? 'st-checkbox--vip-checked' : 'st-checkbox--svip-checked'"></view>
        </template>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'

/** 会员开通引导与优先配送 (复用旧项目 confirmOrder.css .quanyi / .memberTypeDeliveryVo) */
const props = defineProps({
  vipType: { type: String, default: 'normal' },
  from: { type: String, default: 'waisong' },
  memberTypeDeliveryVo: { type: Object, default: () => ({}) },
})
const emit = defineEmits(['openVip', 'togglePriority'])

const showPromo = computed(() =>
  props.vipType === 'normal' && !!props.memberTypeDeliveryVo?.priorityDeliveryTitle
)
const showPriority = computed(() =>
  props.vipType !== 'normal' && props.from === 'waisong' && !!props.memberTypeDeliveryVo
)
const promoTitle = computed(() => props.memberTypeDeliveryVo?.priorityDeliveryTitle || '')
const checked = computed(() =>
  props.vipType === 'plus' ? !!props.memberTypeDeliveryVo.priorityDeliveryFlag : true
)

const handleToggle = () => {
  if (props.vipType === 'plus') emit('togglePriority', !checked.value)
}
</script>

<style scoped>
.quanyi {
  position: relative;
  padding: 40rpx 32rpx 32rpx;
  margin-top: 32rpx;
  background: #241dc2;
  border-radius: 12rpx;
}
.economize {
  display: flex;
  align-items: center;
  position: relative;
  width: fit-content;
  height: 40rpx;
  line-height: 40rpx;
  font-size: 28rpx;
  font-weight: 500;
  color: #fff;
}
.economize-plus {
  display: inline-block;
  width: 72rpx;
  height: 24rpx;
  margin: 0 8rpx;
  background-image: url('https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/takeout/confirmOrder/quanyi-plus.png');
  background-position: center;
  background-size: 100% 100%;
  vertical-align: middle;
}
.recommend-tag {
  position: absolute;
  top: -16rpx;
  right: -70rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 64rpx;
  height: 32rpx;
  font-size: 20rpx;
  color: #fff;
  background-color: #ff581b;
  border-radius: 12rpx 24rpx 24rpx 2rpx;
}
.qynum {
  display: block;
  margin-top: 8rpx;
  line-height: 36rpx;
  font-size: 24rpx;
  color: #fff;
}
.quanyi-checkbox {
  position: absolute;
  top: 56rpx;
  right: 32rpx;
}
.member-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: relative;
  min-height: 128rpx;
  padding: 32rpx;
  margin-top: 32rpx;
  border-radius: 12rpx;
  gap: 16rpx;
  overflow: hidden;
}
.plus .member-card {
  background-color: #eff4fe;
}
.vip .member-card {
  background-color: #34353b;
}
.svip .member-card {
  background-color: #020c1d;
}
.member-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-position: center;
  background-size: 100% 100%;
}
.plus .member-bg {
  background-image: url('https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/memberTypeDeliveryVo-plus.png');
  opacity: 0.25;
}
.vip .member-bg {
  background-image: url('https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/memberTypeDeliveryVo-vip.png');
}
.svip .member-bg {
  background-image: url('https://tcjk-dev.oss-cn-beijing.aliyuncs.com/wxa4.0/other/memberTypeDeliveryVo-plus.png');
  opacity: 0.25;
}
.member-title {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  font-size: 28rpx;
  font-weight: 500;
}
.member-title-logo {
  flex-shrink: 0;
  height: 36rpx;
  margin-right: 8rpx;
  background-position: center;
  background-size: 100% 100%;
}
.plus .member-title-logo {
  width: 109rpx;
  background-image: url('https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/open-guidance-plus.png');
}
.vip .member-title-logo {
  width: 84rpx;
  background-image: url('https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/open-guidance-vip.png');
}
.svip .member-title-logo {
  width: 102rpx;
  background-image: url('https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/open-guidance-svip.png');
}
.plus .member-title-text {
  color: #241dc2;
}
.vip .member-title-text {
  color: #ffd293;
}
.svip .member-title-text {
  color: #c4cff6;
}
.member-right {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 16rpx;
}
.shengyu {
  font-size: 24rpx;
  font-weight: 500;
  line-height: 28rpx;
  color: #111;
}
.plus .shengyu {
  color: #111;
}
.vip .shengyu {
  color: #ffd293;
}
.svip .shengyu {
  color: #c4cff6;
}
.shengyu-num {
  margin: 0 4rpx;
  font-size: 32rpx;
  line-height: 28rpx;
}
.plus .shengyu-num {
  color: #241dc2;
}
.vip .shengyu-num,
.svip .shengyu-num {
  color: inherit;
}
</style>
