<template>
  <!--
    Skyline 兼容要点:
    1. 根元素 fixed inset-0 + 背景色 —— hideTabBar 后 tabBar 位置不漏黑
    2. 面板 position: fixed bottom: 0 —— 直接贴屏幕底部, 不受任何占位影响
    3. pointer-events 初始透传, --show 态才开启
  -->
  <view v-if="shouldRender" class="half-sheet" :class="{ 'half-sheet--show': animating }"
    @touchmove.stop.prevent>

    <!-- 蒙层 -->
    <view v-if="maskClosable" class="half-sheet__mask" :class="{ 'half-sheet__mask--show': animating }"
      @tap="onMaskTap"></view>

    <!-- 面板: fixed bottom:0 贴屏幕底部 -->
    <view class="half-sheet__panel" :class="{ 'half-sheet__panel--show': animating }"
      :style="{ transitionDuration: duration + 'ms', maxHeight: maxHeight || undefined }">

      <!-- 关闭按钮 (通用交互, 内置到组件) -->
      <view v-if="showClose" class="half-sheet__close" @click="emit('update:show', false)">
        <uni-icons type="closeempty" size="22" color="#666"></uni-icons>
      </view>

      <view v-if="title" class="half-sheet__header flex-shrink-0">
        <text class="half-sheet__title font-w500">{{ title }}</text>
      </view>

      <scroll-view scroll-y type="list" class="half-sheet__body">
        <slot />
      </scroll-view>

      <view class="half-sheet__safe" :style="{ height: safeBottom + 'px' }"></view>
    </view>
  </view>
</template>

<script setup>
import { ref, watch } from 'vue'
import { onBackPress } from '@dcloudio/uni-app'
import { getNavInfo } from '@/utils/nav'

const props = defineProps({
  show: { type: Boolean, default: false },
  title: { type: String, default: '' },
  maskClosable: { type: Boolean, default: true },
  hideTabBar: { type: Boolean, default: true },
  duration: { type: Number, default: 300 },
  showClose: { type: Boolean, default: true },
  maxHeight: { type: String, default: '' },
})

const emit = defineEmits(['update:show', 'open', 'close'])

const shouldRender = ref(false)
const animating = ref(false)

// 底部安全区: 有安全区取系统值, 无安全区兜底 16px (≈32rpx)
const _nav = getNavInfo()
const safeBottom = Math.min(_nav.safeBottomInset || 0, 16)

const _TABBAR_ROUTES = new Set([
  'pages/home/index', 'pages/wine/index',
  'pages/vip/index', 'pages/order/index', 'pages/my/index',
])

const _isTabBarPage = () => {
  try {
    const route = getCurrentPages()?.pop()?.route || ''
    return _TABBAR_ROUTES.has(route) || _TABBAR_ROUTES.has(route + '/index')
  } catch (_) { return false }
}

let _isFirstRun = true

watch(() => props.show, (val) => {
  if (val) {
    shouldRender.value = true
    animating.value = false

    // 先 hideTabBar, 等动画开始消退 (约 120ms) 再弹 sheet
    // 模拟器下 hideTabBar 动画残留导致 tabBar 位置漏黑底
    if (props.hideTabBar && _isTabBarPage()) uni.hideTabBar({ animation: true })

    setTimeout(() => {
      animating.value = true
      setTimeout(() => emit('open'), props.duration + 50)
    }, 120)
  } else {
    animating.value = false
    emit('close')

    if (!_isFirstRun && props.hideTabBar && _isTabBarPage()) {
      uni.showTabBar({ animation: true })
    }

    setTimeout(() => {
      shouldRender.value = false
    }, props.duration + 80)
  }
  _isFirstRun = false
}, { immediate: true })

const onMaskTap = () => props.maskClosable && emit('update:show', false)

onBackPress(() => {
  if (props.show) { emit('update:show', false); return true }
})
</script>

<style scoped>
/* ---------- 根 ---------- */
.half-sheet {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  pointer-events: none;
  z-index: 999;
}
.half-sheet--show {
  pointer-events: auto;
}

/* ---------- 蒙层 ---------- */
.half-sheet__mask {
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background-color: rgba(0, 0, 0, 0);
  pointer-events: auto;
  transition: background-color 0.2s linear;
}
.half-sheet__mask--show {
  background-color: rgba(0, 0, 0, 0.5);
}

/* ---------- 面板 ---------- */
/* position: fixed bottom: 0 —— 直接贴屏幕底部, 不受 tabBar 占位影响 */
.half-sheet__panel {
  position: fixed;
  left: 0; right: 0; bottom: 0;
  background-color: var(--color-card);
  border-top-left-radius: 24rpx;
  border-top-right-radius: 24rpx;
  transform: translateY(100%);
  transition: transform cubic-bezier(0.16, 1, 0.3, 1);
  display: flex;
  flex-direction: column;
  z-index: 1000;
}
.half-sheet__panel--show {
  transform: translateY(0);
}

/* ---------- 关闭按钮 ---------- */
.half-sheet__close {
  position: absolute;
  top: 24rpx;
  right: 24rpx;
  width: 60rpx;
  height: 60rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
}

/* ---------- header ---------- */
.half-sheet__header {
  height: 96rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}
.half-sheet__title {
  font-size: 32rpx;
  color: #111;
}

/* ---------- 内部 ---------- */
.half-sheet__body {
  flex: 1;
  min-height: 0;
}
.half-sheet__safe {
  background-color: inherit;
}
</style>
