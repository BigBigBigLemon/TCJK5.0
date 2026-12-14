<template>
  <view class="btn-movable"
    :style="wrapperStyle"
    @touchstart="onTouchStart"
    @touchmove.stop.prevent="onTouchMove"
    @touchend="onTouchEnd">
    <image class="btn-movable-img" :src="imgPrefix + img" mode="aspectFit" />
    <text class="btn-movable-text">{{ text }}</text>
  </view>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { getNavInfo } from '@/utils/nav'

const props = defineProps({
  /** 点击跳转路径 */
  path: { type: String, default: '' },
  /** 图片路径 (相对 VITE_IMG_PREFIX) */
  img: { type: String, default: '' },
  /** 展示文字 */
  text: { type: String, default: '' },
  /** localStorage 持久化 key */
  storageKey: { type: String, default: 'coupon_float_pos' },
})

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const nav = getNavInfo()

// 组件尺寸 (px, 与 CSS class btn-movable 一致)
const W = 60   // 120rpx
const H = 65   // 130rpx

const posX = ref(0)
const posY = ref(0)

let startClientX = 0
let startClientY = 0
let startPosX = 0
let startPosY = 0
let moved = false   // 是否真的拖过 (不是点)

const wrapperStyle = computed(() => ({
  left: posX.value + 'px',
  top: posY.value + 'px',
}))

// ===== 持久化 =====
const loadPos = () => {
  try {
    const raw = uni.getStorageSync(props.storageKey)
    if (!raw) return null
    const data = JSON.parse(raw)
    if (typeof data.x === 'number' && typeof data.y === 'number') return data
  } catch (_) { }
  return null
}
const savePos = () => {
  try { uni.setStorageSync(props.storageKey, JSON.stringify({ x: posX.value, y: posY.value })) } catch (_) { }
}

// ===== 初始位置 =====
const initPos = () => {
  const saved = loadPos()
  if (saved) {
    posX.value = saved.x
    posY.value = saved.y
  } else {
    posX.value = Math.max(0, nav.windowWidth - W - 15)
    posY.value = Math.max(0, nav.windowHeight - H - 110)
  }
}

// ===== touch 事件 =====
const onTouchStart = (e) => {
  const t = e.touches[0]
  startClientX = t.clientX
  startClientY = t.clientY
  startPosX = posX.value
  startPosY = posY.value
  moved = false
}

const onTouchMove = (e) => {
  const t = e.touches[0]
  const dx = t.clientX - startClientX
  const dy = t.clientY - startClientY
  if (Math.hypot(dx, dy) > 8) moved = true

  let nx = startPosX + dx
  let ny = startPosY + dy
  // 边界夹紧
  nx = Math.max(0, Math.min(nx, nav.windowWidth - W))
  ny = Math.max(0, Math.min(ny, nav.windowHeight - H))
  posX.value = nx
  posY.value = ny
}

const onTouchEnd = () => {
  if (moved) {
    dock()
    savePos()
  } else if (props.path) {
    uni.navigateTo({ url: props.path })
  }
}

// ===== 边缘停靠 =====
const dock = () => {
  const half = nav.windowWidth / 2
  posX.value = posX.value <= half ? 0 : nav.windowWidth - W
  posY.value = Math.max(0, Math.min(posY.value, nav.windowHeight - H))
}

onMounted(() => initPos())
onUnmounted(() => savePos())
</script>

<style scoped>
.btn-movable {
  position: fixed;
  width: 120rpx;
  height: 130rpx;
  background-color: #fff;
  border-radius: 12rpx;
  box-shadow: 0 0 20rpx rgba(0, 0, 0, 0.18);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  z-index: 9999;
}

.btn-movable-img {
  width: 50rpx;
  height: 50rpx;
}

.btn-movable-text {
  font-size: 24rpx;
}
</style>
