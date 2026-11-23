﻿﻿<template>
  <view class="custom-navbar fixed box-border" :style="navbarStyle">
    <!-- 顶部占位: 状态栏高度 -->
    <view :style="{ height: nav.statusBarHeight + 'px' }"></view>

    <!-- 导航栏内容行 -->
    <view class="custom-navbar__row" :style="{ height: nav.navigationBarHeight + 'px' }">
      <!-- 左侧: 返回按钮 (正常 flex 布局) -->
      <view class="custom-navbar__side custom-navbar__side--left">
        <view v-if="showBack" class="custom-navbar__back flex-center h-full text-regular"
          :style="{ width: nav.menuHeight + 'px' }" @tap="handleBack">
          <text class="custom-navbar__arrow">‹</text>
        </view>
      </view>

      <!-- 右侧: 自定义区域 (正常 flex 布局, 宽 = 胶囊避让) -->
      <view class="custom-navbar__side custom-navbar__side--right"
        :style="{ width: nav.menuAvoidWidth + 'px' }">
        <slot name="right"></slot>
      </view>

      <!-- ========== 中间: 搜索框 or 标题 (absolute 脱离 flex 流, 绝对屏幕正中) ========== -->
      <!-- pointer-events: none 让点击穿透到下层左右按钮; 子元素独立开启 pointer-events -->
      <view class="custom-navbar__center">
        <view v-if="showSearch" class="custom-navbar__search pointer-events-auto w-full radius-pill bg-bg text-md text-tertiary box-border"
          :style="{ height: nav.menuHeight + 'px', maxWidth: searchMaxWidth }" @tap="handleSearch">
          <text class="custom-navbar__search-icon text-lg">⌕</text>
          <text class="custom-navbar__search-placeholder">{{ searchPlaceholder }}</text>
        </view>
        <view v-else
          class="custom-navbar__title pointer-events-auto text-xl font-semibold text-regular overflow-hidden text-ellipsis">
          <slot>{{ title }}</slot>
        </view>
      </view>
    </view>
  </view>

  <!-- 占位: 撑开状态栏 + 导航栏高度, 防止内容被 fixed 导航栏覆盖 -->
  <view :style="{ height: nav.navHeight + 'px' }"></view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { getNavInfo } from '@/utils/nav'

const props = defineProps({
  title: { type: String, default: '' },
  showBack: { type: Boolean, default: true },
  showSearch: { type: Boolean, default: false },
  searchPlaceholder: { type: String, default: '搜索' },
  // 搜索框最大宽度 (rpx, 避免过长时压到胶囊)
  searchMaxWidth: { type: String, default: '500rpx' },
  // 滚动动画配置
  scrollAnimated: { type: Boolean, default: false },
  scrollBgColor: { type: String, default: '#ffffff' },
  scrollDistance: { type: Number, default: 200 },
  scrollTop: { type: Number, default: null }
})

const emit = defineEmits(['back', 'search'])

const nav = computed(() => {
  const info = getNavInfo()
  return { ...info, menuHeight: info.menuButtonInfo?.height || 32 }
})

// 内部滚动位置（外部未传 scrollTop 时的兜底, 需父页面主动更新）
const innerScrollTop = ref(0)

// 最终使用的 scrollTop：外部 prop 优先
const currentScrollTop = computed(() =>
  props.scrollTop != null ? props.scrollTop : innerScrollTop.value
)

// 计算透明度 0~1
const bgOpacity = computed(() => {
  if (!props.scrollAnimated) return 1
  const ratio = Math.min(currentScrollTop.value / props.scrollDistance, 1)
  return Number(ratio.toFixed(3))
})

// 背景色：不启用动画 → 直接用 bgColor；启用 → hex 转 rgba 带 opacity
const navbarStyle = computed(() => {
  const base = {
    height: nav.value.navHeight + 'px',
    backgroundColor: props.scrollBgColor
  }
  if (props.scrollAnimated) {
    base.backgroundColor = hexToRgba(props.scrollBgColor, bgOpacity.value)
  }
  return base
})

// hex → rgba
const hexToRgba = (hex, opacity) => {
  let h = hex.replace('#', '')
  if (h.length === 3) h = h.split('').map(c => c + c).join('')
  const r = parseInt(h.slice(0, 2), 16)
  const g = parseInt(h.slice(2, 4), 16)
  const b = parseInt(h.slice(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, ${opacity})`
}

/** 返回按钮: 优先 emit 让父组件自定义处理, 否则兜底 navigateBack */
const handleBack = () => {
  emit('back')
  // 兜底: 如果页面栈有上一页, 直接返回
  const pages = getCurrentPages()
  if (pages.length > 1) {
    uni.navigateBack()
  }
}

const handleSearch = () => {
  emit('search')
}
</script>

<style scoped>
/* ========== fixed 定位 (模板去掉 top-0/left-0/right-0, scoped 统一写) ========== */
.custom-navbar {
  top: 0;
  left: 0;
  right: 0;
  z-index: 999;
  transition: background-color 0.08s linear;
}

/* ========== 导航栏内容行 (flex: 左右正常布局, 中间 absolute 脱离) ========== */
.custom-navbar__row {
  position: relative;
  display: flex;
  align-items: center;
}

/* ========== 左右两侧 (正常 flex, 不影响中间) ========== */
.custom-navbar__side {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}
.custom-navbar__side--left { justify-content: flex-start; }
.custom-navbar__side--right { justify-content: flex-end; }

/* ========== 中间层 (absolute 覆盖整行, 点击穿透, 内部居中) ========== */
.custom-navbar__center {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;       /* 让点击穿透到下层左右按钮 */
  padding: 0 200rpx;         /* 给标题加左右安全区, 避免返回按钮/胶囊挡住 */
  box-sizing: border-box;
}

/* ========== 返回按钮 ========== */
.custom-navbar__arrow {
  line-height: 1;
  font-size: 48rpx;
}

/* ========== 标题 ========== */
.custom-navbar__title {
  white-space: nowrap;
  text-align: center;
}

/* ========== 搜索框 ========== */
.custom-navbar__search {
  padding: 0 20rpx;
  display: flex;
  align-items: center;
}
.custom-navbar__search-icon {
  margin-right: 8rpx;
}
.custom-navbar__search-placeholder {
  flex: 1;
}
</style>
