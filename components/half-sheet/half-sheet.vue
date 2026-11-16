<template>
  <view v-if="visible || closing" class="half-sheet fixed inset-0 pointer-events-none"
    :class="{ 'half-sheet--show': animating }" :style="{ zIndex: zIndex }" @touchmove.stop.prevent="handleTouchmove">
    <!-- 蒙层 -->
    <view v-if="maskClosable" class="half-sheet__mask absolute inset-0" :class="{ 'half-sheet__mask--show': animating }"
      @tap="handleMask"></view>

    <!-- 弹窗面板 -->
    <view class="half-sheet__panel absolute left-0 right-0 bottom-0 bg-card box-border flex-col overflow-hidden"
      :class="{ 'half-sheet__panel--show': animating }" :style="{ transitionDuration: duration + 'ms' }">
      <!-- header slot -->
      <view v-if="$slots.header" class="half-sheet__header flex-shrink-0">
        <slot name="header" />
      </view>

      <!-- default slot -->
      <view class="half-sheet__body flex-1 hide-scrollbar">
        <slot />
      </view>

      <!-- 安全区适配 -->
      <view class="half-sheet__safe"></view>
    </view>
  </view>
</template>

<script setup>
import { ref, watch, computed } from 'vue'
import { onBackPress } from '@dcloudio/uni-app'

const props = defineProps({
  show: { type: Boolean, default: false },
  height: { type: String, default: '60vh' },
  maskClosable: { type: Boolean, default: true },
  zIndex: { type: Number, default: 999 },
  duration: { type: Number, default: 300 },
  hideTabBar: { type: Boolean, default: true }
})

const emit = defineEmits(['update:show', 'open', 'close'])

/**
 * visible —— 是否渲染到 DOM（v-if 条件）
 * animating —— 是否处于动画目标态（class 控制 transform 0 / 100%）
 * closing —— 是否正在播放退出动画
 */
const visible = ref(props.show)
const animating = ref(false)
const closing = ref(false)

// v-if 条件：打开中 || 关闭动画中
const shouldRender = computed(() => visible.value || closing.value)

// 项目 tabBar 页面列表（与 pages.json 保持同步）
const TABBAR_PATHS = new Set([
  'pages/home/index',
  'pages/wine/index',
  'pages/vip/index',
  'pages/order/index',
  'pages/my/index',
])

// 是否在 tabBar 页面（缓存到模块级，组件不销毁就不重复计算）
let _cachedIsTabBarPage = null
const _isCurrentTabBarPage = () => {
  if (_cachedIsTabBarPage != null) return _cachedIsTabBarPage
  try {
    const pages = getCurrentPages()
    const current = pages[pages.length - 1]
    if (!current) { _cachedIsTabBarPage = false; return false }
    const route = current.route || ''
    _cachedIsTabBarPage = TABBAR_PATHS.has(route) || TABBAR_PATHS.has(route + '/index')
  } catch (_) {
    _cachedIsTabBarPage = false
  }
  return _cachedIsTabBarPage
}

// 页面滚动锁定（兼容小程序 H5）— 必须在 watch(immediate:true) 之前定义
const _lockPageScroll = (lock) => {
  // #ifdef H5
  document.body.style.overflow = lock ? 'hidden' : ''
  // #endif
  // 小程序通过 @touchmove.stop.prevent 处理
}

// 首次挂载标记：watch 因 immediate:true 在组件创建时触发一次，此时 false 分支
// （关闭流程）中的 tabBar 操作是多余的，需要跳过
let _isFirstRun = true

watch(() => props.show, (val) => {
  if (val) {
    // 打开流程
    visible.value = true
    closing.value = false
    animating.value = false  // 起始态：transform: translateY(100%)

    // 隐藏原生 tabBar
    if (props.hideTabBar && _isCurrentTabBarPage()) {
      uni.hideTabBar({ animation: true })
    }

    // 等一轮渲染 + reflow 后切到目标态，触发 CSS transition 补帧
    setTimeout(() => {
      animating.value = true   // 目标态：transform: translateY(0)
      // 进入动画结束后 emit open
      setTimeout(() => emit('open'), props.duration + 20)
    }, 30)
    // 锁定背景滚动
    _lockPageScroll(true)
  } else {
    // 关闭流程
    closing.value = true
    animating.value = false   // 移除 --show class → transform 100%，CSS 自动播放退出
    emit('close')

    // 恢复 tabBar —— 和关闭动画同时开始, 不再等动画结束
    // 注意：首次挂载时 show 已经是 false，此时不需要执行 tabBar 操作
    if (!_isFirstRun && props.hideTabBar && _isCurrentTabBarPage()) {
      uni.showTabBar({ animation: true })
    }

    // 退出动画结束后清理 DOM
    setTimeout(() => {
      closing.value = false
      visible.value = false
    }, props.duration + 50)

    // 解锁背景滚动
    _lockPageScroll(false)
  }

  // 首次运行完毕后清除标记
  _isFirstRun = false
}, { immediate: true })

// 打开时阻止页面 touchmove 穿透
const handleTouchmove = (e) => {
  if (animating.value) {
    e.preventDefault?.()
    e.stopPropagation?.()
  }
}

const handleMask = () => {
  if (props.maskClosable) {
    emit('update:show', false)
  }
}

// 返回键拦截
onBackPress(() => {
  if (props.show) {
    emit('update:show', false)
    return true
  }
})
</script>

<style scoped>
/* half-sheet: 前缀 half-sheet-，BEM 结构 half-sheet__element--modifier */
.half-sheet--show {
  pointer-events: auto;
}

/* 蒙层 */
.half-sheet__mask {
  background-color: rgba(0, 0, 0, 0);
  transition: background-color 0.2s linear;
}

.half-sheet__mask--show {
  background-color: rgba(0, 0, 0, 0.5);
}

/* 弹窗面板 */
.half-sheet__panel {
  border-top-left-radius: var(--radius-xl);
  border-top-right-radius: var(--radius-xl);
  transform: translateY(100%);
  transition: transform cubic-bezier(0.16, 1, 0.3, 1);
}

.half-sheet__panel--show {
  transform: translateY(0);
}

.half-sheet__body {
  overflow-y: auto;
  border-top-left-radius: var(--radius-xl);
  border-top-right-radius: var(--radius-xl);
}

/* iPhone 安全区 */
.half-sheet__safe {
  height: constant(safe-area-inset-bottom);
  height: env(safe-area-inset-bottom);
}
</style>
