<template>
  <view class="bottom-btn" :class="{ 'bottom-btn--show': visible }" :style="{ backgroundImage: btnBgImage, color: btnTextColor }" >
    <!-- 定位权限已开启 -->
     <view v-if="locationPermission" class="locationPermission flex-col-center">
      <view class="location-top text-xl font-bold">立即开通 ￥{{ vipPrice }} /年</view>
    </view>
    <!-- 定位权限未开启 -->
    <view v-else class="noLocation flex-col-center">
      <view class="no-location-top text-xl font-bold">请开启定位</view>
      <view class="no-location-bottom text-xs">定位服务未授权/未开启</view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  visible: { type: Boolean, default: false },
  swiperVipType: { type: String, required: true },
  locationPermission: { type: Boolean, default: false },
})

const vipPrice = computed(() => {
  switch (props.swiperVipType) {
    case 'PAID_MEMBER': return 199
    case 'VIP_MEMBER':
    case 'FRANCHISEE_MEMBER': return 299
    default: return 0
  }
})

const btnBgImage = computed(() => {
  switch (props.swiperVipType) {
    case 'PAID_MEMBER': return 'url(/static/images/other/btn-plus.png)'
    case 'VIP_MEMBER':
    case 'FRANCHISEE_MEMBER': return 'url(/static/images/other/btn-vip.png)'
    default: return 'url(/static/images/other/btn-plus.png)'
  }
})

const btnTextColor = computed(() => {
  switch (props.swiperVipType) {
    case 'PAID_MEMBER': return '#111'
    case 'VIP_MEMBER':
    case 'FRANCHISEE_MEMBER': return '#FFD293'
    default: return '#111'
  }
})


const emit = defineEmits(['open-popup'])
</script>

<style scoped>
.bottom-btn {
  position: fixed;
  left: 24rpx;
  bottom: 20rpx;
  width: 702rpx;
  height: 120rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background-size: cover;
  filter: drop-shadow(0 4px 8px rgba(0, 0, 0, .3));
  z-index: 9;
  /* 默认隐藏态 */
  opacity: 0;
  transform: translateY(60rpx);
  pointer-events: none;
  transition: opacity 0.3s ease-out, transform 0.3s ease-out, background-image 0.3s ease-out;
}

.bottom-btn--show {
  /* 显示态 */
  opacity: 1;
  transform: translateY(0);
  pointer-events: auto;
}
</style>
