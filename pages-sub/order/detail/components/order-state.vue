<template>
  <!--
    订单状态卡片 — WebView CSS position: sticky 吸顶
    top 值由父组件传入 (custom-navbar 高度), 确保粘在导航栏正下方不被遮挡
    吸顶后的样式过渡由父组件通过 :class="{ 'is-stuck' }" 动态触发
  -->
  <view class="order-state" :class="{ 'is-stuck': isStuck }" :style="{ top: stickyTop + 'px' }">
    <image class="state-icon-bg" :src="iconUrl" mode="aspectFit" />
    <text class="title">{{ orderDetail.nowStateStr }}</text>
    <!-- 非待支付状态显示门店短名 -->
    <text v-if="orderDetail.nowState !== 'WAIT_PAY' && orderDetail.shortName" class="dp">{{ orderDetail.shortName
    }}</text>
    <!-- 取消原因 -->
    <text v-if="orderDetail.closeCause" class="closeCause">{{ orderDetail.closeCause }}</text>
    <!-- 待支付倒计时 -->
    <text v-if="orderDetail.nowState === 'WAIT_PAY'" class="countdown">
      <text class="countdown-num">{{ countdownStr }}</text>后自动取消订单
    </text>
  </view>
</template>

<script setup>
import { ref, watch, onUnmounted, computed } from 'vue'

const props = defineProps({
  /** 订单详情对象 */
  orderDetail: { type: Object, default: () => ({}) },
  /** sticky 吸顶的 top 偏移 (px), 通常是 custom-navbar 高度 */
  stickyTop: { type: Number, default: 0 },
  /** 是否已进入吸顶状态 (父组件 onPageScroll 检测后传入) */
  isStuck: { type: Boolean, default: false },
})
const emit = defineEmits(['getDetail'])

const imgPrefix = import.meta.env.VITE_IMG_PREFIX

// ========== 图标 (computed 缓存, 只在 nowState 变时重算) ==========
const iconUrl = computed(() => {
  const state = props.orderDetail.nowState
  if (state === 'WAIT_DELIVERY') return imgPrefix + 'wxa4.0/other/icon-daipeisong.png'
  if (state === 'WAIT_RECEIVE') return imgPrefix + 'wxa4.0/other/icon-peisongzhong.png'
  return imgPrefix + 'wxa4.0/other/icon-waitpay.png'
})

// ========== 倒计时 (优化: 直接用 endPayTs 算, 不存 countdown ref) ==========
const countdownStr = ref('00:00')
let intervalTimer = null
let endPayTs = 0   // 截止时间戳 (秒), 缓存下来避免每次都从 props 取

/** 格式化剩余秒数 → mm:ss / hh:mm:ss */
const pad = (n) => String(n).padStart(2, '0')
const formatDuring = (sec) => {
  if (sec < 3600) return `${pad(Math.floor(sec / 60))}:${pad(sec % 60)}`
  return `${pad(Math.floor(sec / 3600))}:${pad(Math.floor((sec % 3600) / 60))}:${pad(sec % 60)}`
}

const stopCountdown = () => {
  if (intervalTimer) { clearInterval(intervalTimer); intervalTimer = null }
}

const startCountdown = () => {
  stopCountdown()
  endPayTs = Math.floor(props.orderDetail.endPayTime / 1000)
  countdownStr.value = formatDuring(Math.max(0, endPayTs - Math.floor(Date.now() / 1000)))
  intervalTimer = setInterval(() => {
    const remain = endPayTs - Math.floor(Date.now() / 1000)
    if (remain <= 0) {
      stopCountdown()
      uni.showModal({
        title: '提示',
        content: '订单支付时间已超时',
        showCancel: false,
        success: (res) => { if (res.confirm) emit('getDetail') },
      })
      return
    }
    countdownStr.value = formatDuring(remain)
  }, 1000)
}

/**
 * 只监听 nowState 字段, 不是整个 orderDetail 对象
 * 父组件每次 getDetail 返回新对象引用不会误触发
 */
watch(
  () => props.orderDetail?.nowState,
  (state) => {
    if (state === 'WAIT_PAY') startCountdown()
    else stopCountdown()
  },
  { immediate: true },
)

onUnmounted(stopCountdown)
</script>

<style scoped>
/* ===============================================
 * 订单状态卡片 — WebView CSS position: sticky 吸顶
 * position: sticky + top (内联 style, 由父组件传入 nav.navigationBarHeight)
 * transition 样式平滑过渡, .is-stuck 由父组件通过 :class 动态触发
 * =============================================== */

.order-state {
  position: sticky;
  z-index: 10;

  display: flex;
  align-items: center;
  height: 122rpx;
  padding: 0 32rpx;
  margin: 32rpx 32rpx 0;
  border-radius: 12rpx;
  border: 2rpx solid #fff;
  background: linear-gradient(161deg, #ECF2FF -5.86%, #FFF 104.03%);

  /* 吸顶后 padding/背景/阴影/圆角 平滑过渡 */
  transition: background-color 0.25s ease, box-shadow 0.25s ease, margin 0.25s ease, border-radius 0.25s ease, border 0.25s ease;
}

/* 吸顶后样式变化 (is-stuck class 由 detail.vue 的 :class 动态注入) */
.order-state.is-stuck {
  margin: 0;
  border-radius: 0;
  background: #fff;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.06);
}

.state-icon-bg {
  width: 48rpx;
  height: 48rpx;
  margin-right: 14rpx;
  flex-shrink: 0;
}

.title {
  display: flex;
  align-items: center;
  font-size: 32rpx;
  font-weight: 700;
  color: #241DC2;
}

.dp {
  display: flex;
  align-items: center;
  height: 32rpx;
  padding: 0 12rpx;
  margin-left: 14rpx;
  font-size: 20rpx;
  border-radius: 24rpx 12rpx 2rpx 24rpx;
  background-color: #FFD01C;
}

.closeCause {
  margin-left: auto;
  font-size: 24rpx;
  color: #757575;
}

.countdown {
  display: flex;
  align-items: center;
  margin-left: auto;
  font-size: 24rpx;
  color: #757575;
}

.countdown-num {
  font-size: 28rpx;
  font-weight: 600;
  margin-right: 8rpx;
  color: #241DC2;
}
</style>
