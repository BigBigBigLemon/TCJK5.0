<template>
  <half-sheet :show="sheetShow" :title="title" @update:show="handleClose">
    <view class="vip-popup__body box-border"
      :class="{ 'vip-popup-body--vip': theme === 'vip' || theme === 'svip', 'vip-popup-body--svip': theme === 'svip' }">
      <!-- 推荐人输入框 -->
      <view class="recommender">
        <text class="recommender-label">推荐人：</text>
        <input class="recommender-input" :value="recommenderValue" @input="onRecommenderInput" type="number"
          maxlength="6" placeholder="选填，请填写推荐人" />
      </view>

      <!-- 开卡礼选择 -->
      <view v-if="couponList.length" class="gift">
        <view class="gift-label">请选择开卡礼</view>
        <scroll-view scroll-x class="gift-scroll" :show-scrollbar="false">
          <view class="gift-row">
            <view v-for="item in couponList" :key="item.couponId" class="gift-item"
              :class="{ 'gift-item--active': selectedGift === item.couponId, 'gift-item--disabled': !item.couponStatus }"
              @tap="selectGift(item)">
              <image class="gift-img" :src="item.pic" mode="heightFix" />
              <text class="gift-name" max-lines="2" overflow="ellipsis">{{ item.couponName }}</text>
            </view>
          </view>
        </scroll-view>
      </view>
    </view>
    <!-- 底部: 协议 + 开通按钮 -->
    <view class="popup-bottom">
      <VipBottomBtn :visible="true" :swiper-vip-type="swiperVipType" :is-plus-upgrade="isPlusUpgrade"
        :is-renew="isRenew" :location-permission="locationPermission" inline @confirm="onConfirmClick" />
      <view class="agreement" :class="{ shake: shakeAgreement }" @click="onToggleAgree">
        <uni-icons :type="agreed ? 'checkbox-filled' : 'circle'" :size="18" :color="agreed ? '#241DC2' : '#ccc'" />
        <text class="agreement-text">购买即视为同意</text>
        <text class="agreement-link" @click.stop="openAgreement">《{{ agreementTitle }}》</text>
      </view>
    </view>
  </half-sheet>
</template>

<script setup>
import { ref, watch } from 'vue'
import VipBottomBtn from './VipBottomBtn.vue'

const props = defineProps({
  show: { type: Boolean, default: false },
  title: { type: String, default: '' },
  recommenderValue: { type: String, default: '' },
  couponList: { type: Array, default: () => [] },
  selectedGift: { type: [String, Number, null], default: null },
  theme: { type: String, default: 'plus' },
  // —— 以下 BottomBtn 透传 ——
  swiperVipType: { type: String, default: '' },
  isPlusUpgrade: { type: Boolean, default: false },
  isRenew: { type: Boolean, default: false },
  locationPermission: { type: Boolean, default: false },
  // —— 协议 ——
  agreed: { type: Boolean, default: false },
  agreementTitle: { type: String, default: '' },
  isPlusAgreement: { type: Boolean, default: false },
})

const emit = defineEmits([
  'update:show', 'close',
  'update:recommenderValue', 'update:selectedGift',
  'update:agreed', 'confirm',
])

const sheetShow = ref(props.show)
watch(() => props.show, (val) => { sheetShow.value = val })

const handleClose = () => {
  emit('update:show', false)
  emit('close')
}

const onRecommenderInput = (e) => emit('update:recommenderValue', e.detail.value)
const selectGift = (item) => {
  if (!item.couponStatus) return
  emit('update:selectedGift', item.couponId)
}

// ========== 协议 ==========
const shakeAgreement = ref(false)

const onToggleAgree = () => emit('update:agreed', !props.agreed)

const openAgreement = () => {
  // 协议文件路径由父组件通过 isPlusAgreement 决定文件名, 这里只负责跳转
  const file = props.isPlusAgreement ? 'userPLUS.html' : 'userVIP.html'
  uni.navigateTo({ url: `/pages_order/webView?url=${import.meta.env.VITE_IMG_PREFIX}agreement/${file}` })
}

// ========== 确认 ==========
const onConfirmClick = () => {
  if (!props.agreed) {
    shakeAgreement.value = true
    setTimeout(() => shakeAgreement.value = false, 600)
    return
  }
  emit('confirm')
}
</script>

<style scoped>
/* ========== body ========== */
.vip-popup__body {
  padding: 0 36rpx;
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
  margin-bottom: 40rpx;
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
  padding-right: 36rpx;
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
  border-color: #FFD01C;
  background: linear-gradient(180deg, rgba(255, 225, 111, 0.3) 0%, rgba(255, 208, 28, 0.3) 100%);
}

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
  overflow: hidden;
}

/* 协议 */
.agreement {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24rpx 0 12rpx;
  font-size: 24rpx;
  color: #666;
}

.agreement-text {
  margin-left: 8rpx;
}

.agreement-link {
  color: #241DC2;
}

.agreement.shake {
  animation: shake 0.5s ease-in-out;
}

@keyframes shake {

  0%,
  100% {
    transform: translateX(0);
  }

  20%,
  60% {
    transform: translateX(-8rpx);
  }

  40%,
  80% {
    transform: translateX(8rpx);
  }
}
</style>
