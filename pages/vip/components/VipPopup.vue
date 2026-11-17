<template>
  <half-sheet :show="sheetShow" @update:show="handleClose">
    <!-- header: 标题 + 关闭按钮 -->
    <template v-if="title || $slots.header">
      <view class="vip-popup__header flex items-center box-border">
        <slot name="header">
          <text class="vip-popup__title text-lg font-semibold">{{ title }}</text>
        </slot>
        <view class="vip-popup__close flex-center" @tap="handleClose">
          <text class="vip-popup__close-icon">✕</text>
        </view>
      </view>
    </template>

    <view class="vip-popup__body box-border"
      :class="{ 'vip-popup-body--vip': theme === 'vip' || theme === 'svip', 'vip-popup-body--svip': theme === 'svip' }">
      <!-- 公用: 推荐人输入框 -->
      <view class="recommender">
        <text class="recommender-label">推荐人：</text>
        <input class="recommender-input" :value="recommenderValue" @input="onRecommenderInput" type="number"
          maxlength="6" placeholder="选填，请填写推荐人" />
      </view>

      <!-- 公用: 选择开卡礼 -->
      <view v-if="couponList.length" class="gift">
        <view class="gift-label">请选择开卡礼</view>
        <scroll-view scroll-x class="gift-scroll" show-scrollbar="false">
          <view class="gift-row">
            <view v-for="item in couponList" :key="item.couponId" class="gift-item"
              :class="{ 'gift-item--active': selectedGift === item.couponId, 'gift-item--disabled': !item.couponStatus }"
              @tap="selectGift(item)">
              <image class="gift-img" :src="item.pic" mode="heightFix" />
              <view class="gift-name">{{ item.couponName }}</view>
            </view>
          </view>
        </scroll-view>
      </view>

      <!-- 业务内容 slot -->
      <slot />
    </view>
  </half-sheet>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  show: { type: Boolean, default: false },
  title: { type: String, default: '' },
  recommenderValue: { type: String, default: '' },
  // 开卡礼列表, 为空时整个选择区隐藏
  couponList: { type: Array, default: () => [] },
  // 父组件 v-model 回传: 选中的 couponId
  selectedGift: { type: [String, Number, null], default: null },
  // 主题: 'plus' (金色渐变 + 黑字) | 'vip' (深色 + 金边框) | 'svip' (深色 + 淡紫边框)
  theme: { type: String, default: 'plus' },
})
const emit = defineEmits(['update:show', 'close', 'update:recommenderValue', 'update:selectedGift'])

const sheetShow = ref(props.show)
watch(() => props.show, (val) => { sheetShow.value = val })

const handleClose = () => {
  emit('update:show', false)
  emit('close')
}

const onRecommenderInput = (e) => {
  emit('update:recommenderValue', e.detail.value)
}

const selectGift = (item) => {
  if (!item.couponStatus) return   // disabled 不可选
  emit('update:selectedGift', item.couponId)
}
</script>

<style scoped>
.vip-popup__header {
  height: 96rpx;
  padding: 0 32rpx;
  border-bottom: 1rpx solid #f0f0f0;
  position: relative;
}

.vip-popup__title {
  flex: 1;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #222;
  font-size: 32rpx;
}

.vip-popup__body {
  padding: 0 36rpx;
}

.vip-popup__close {
  position: absolute;
  right: 0;
  top: 0;
  width: 96rpx;
  height: 96rpx;
}

.vip-popup__close-icon {
  font-size: 36rpx;
  color: #999;
  line-height: 1;
}

/* 推荐人输入框 */
.recommender {
  display: flex;
  align-items: center;
  padding: 42rpx 0;
}

.recommender-label {
  color: #111;
  font-size: 28rpx;
  font-weight: 500;
  line-height: 42rpx;
  flex-shrink: 0;
}

.recommender-input {
  flex: 1;
  border-bottom: 2rpx solid #f5f5f5;
  font-size: 28rpx;
  line-height: 58rpx;
  height: 58rpx;
}

/* 开卡礼选择 */
.gift {
  margin-bottom: 60rpx;
}

.gift-label {
  font-size: 28rpx;
  color: #111;
  font-weight: 500;
  line-height: 42rpx;
  margin-bottom: 16rpx;
}

.gift-scroll {
  width: 100%;
  white-space: nowrap;
}

.gift-row {
  display: inline-flex;
  flex-direction: row;
  padding-right: 36rpx;
  /* 末尾留白, 与右边距对齐 */
}

.gift-item {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  width: 213rpx;
  margin-right: 20rpx;
  padding: 16rpx 12rpx;
  background: #F6F6F8;
  border-radius: 12rpx;
  border: 2rpx solid transparent;
  transition: border-color 0.2s ease;
}

.gift-item--active {
  /* PLUS 主题默认: 金色渐变 + #FFD01C 边框 + #111 文字 */
  border-color: #FFD01C;
  background: linear-gradient(180deg, rgba(255, 225, 111, 0.3) 0%, rgba(255, 208, 28, 0.3) 100%);
}

/* VIP / SVIP 主题: 深色背景 + 金色/淡紫边框 */
.vip-popup-body--vip .gift-item--active {
  background: #191616;
  border-color: #FFD293;
}

.vip-popup-body--vip .gift-item--active .gift-name {
  color: #FFD293;
}

.vip-popup-body--svip .gift-item--active {
  background: #191616;
  border-color: #C4CFF6;
}

.vip-popup-body--svip .gift-item--active .gift-name {
  color: #C4CFF6;
}

.gift-item--disabled {
  opacity: 0.4;
  pointer-events: none;
}

.gift-img {
  width: 192rpx;
  height: 281rpx;
  align-self: center;
}

.gift-name {
  width: 100%;
  padding-top: 8rpx;
  color: #111;
  font-size: 24rpx;
  font-weight: 500;
  line-height: 36rpx;
  white-space: normal;
  word-break: break-all;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  line-clamp: 2;
  -webkit-line-clamp: 2;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
