﻿<template>
  <view class="custom-navbar fixed box-border" :style="navbarStyle">
    <!-- 顶部占位: 状态栏高度 -->
    <view :style="{ height: nav.menuButtonTop + 'px' }"></view>

    <!-- 导航栏内容行 -->
    <view class="custom-navbar__row" :style="{ height: nav.menuButtonHeight + 'px' }">
      <!-- 左侧: 返回按钮 (正常 flex 布局) -->
      <view class="custom-navbar__side custom-navbar__side--left">
        <view v-if="showBack" class="custom-navbar__back flex-center h-full text-color-regular"
          :style="{ width: nav.menuHeight + 'px' }" @tap="handleBack">
          <uni-icons type="left" size="20" :color="backIconColor"></uni-icons>
        </view>
      </view>

      <!-- 右侧: 自定义区域 (正常 flex 布局, 宽 = 胶囊避让) -->
      <view class="custom-navbar__side custom-navbar__side--right" :style="{ width: nav.menuAvoidWidth + 'px' }">
        <slot name="right"></slot>
      </view>

      <!-- ========== 中间: 搜索框 or 标题 (flex:1 填充左右 side 之间) ==========
           无返回按钮 + 搜索框 → 靠左 (flex-start), 有返回按钮时仍然居中
           pointer-events: none 让点击穿透到下层左右按钮; 子元素独立开启 pointer-events -->
      <view class="custom-navbar__center" @tap="handleSearch"
        :class="{ 'custom-navbar__center--left': !showBack && showSearch }">
        <view v-if="showSearch"
          class="custom-navbar__search pointer-events-auto w-full radius-pill bg-bg text-md text-color-tertiary box-border"
          :style="{ height: nav.menuHeight + 'px', maxWidth: searchMaxWidth }">
          <uni-icons type="search" color="#111" size="18" />
          <text class="custom-navbar__search-placeholder">{{ searchPlaceholder }}</text>
        </view>
        <view v-else class="custom-navbar__title pointer-events-auto text-md font-w500 overflow-hidden text-ellipsis"
          :class="titleColor ? '' : 'text-color-primary'" :style="titleColor ? { color: titleColor } : {}">
          <slot>{{ title }}</slot>
        </view>
      </view>
    </view>
  </view>

  <!-- 占位: 撑开状态栏 + 导航栏高度, 防止内容被 fixed 导航栏覆盖 (可通过 needPlaceholder 关闭) -->
  <view v-if="needPlaceholder" class="placeholder" :style="{ height: nav.menuButtonBottom + 8 + 'px' }"></view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { getNavInfo } from '@/utils/nav'

const props = defineProps({
  title: { type: String, default: '' },
  /** 标题文字颜色, 默认跟随主题变量 */
  titleColor: { type: String, default: '' },
  showBack: { type: Boolean, default: true },
  /** 返回按钮 icon 颜色, 默认 #333 */
  backIconColor: { type: String, default: '#333' },
  showSearch: { type: Boolean, default: false },
  searchPlaceholder: { type: String, default: '搜索' },
  // 搜索框最大宽度 (rpx, 避免过长时压到胶囊)
  searchMaxWidth: { type: String, default: '500rpx' },
  /** 固定背景色, 一旦传入则跳过滚动动画, 直接用这个颜色; 空字符串表示启用动画 */
  bgColor: { type: String, default: '' },
  // 滚动动画配置
  scrollAnimated: { type: Boolean, default: false },
  scrollBgColor: { type: String, default: '#ffffff' },
  scrollDistance: { type: Number, default: 200 },
  scrollTop: { type: Number, default: null },
  /** 是否渲染下方的占位 view, 默认 true (撑住 fixed 导航栏) */
  needPlaceholder: { type: Boolean, default: true },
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

// 背景色优先级: bgColor (固定) > scrollAnimated (hex+opacity) > scrollBgColor (默认)
const navbarStyle = computed(() => {
  const base = {
    height: nav.value.menuButtonBottom + 8 + 'px'
  }
  if (props.bgColor) {
    base.backgroundColor = props.bgColor
  } else if (props.scrollAnimated) {
    base.backgroundColor = hexToRgba(props.scrollBgColor, bgOpacity.value)
  } else {
    base.backgroundColor = props.scrollBgColor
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

.custom-navbar__side--left {
  justify-content: flex-start;
}

.custom-navbar__side--right {
  justify-content: flex-end;
}

.custom-navbar__back {
  border-radius: 50%;
  background: #fff9;
  margin-left: 20rpx;
}

/* ========== 中间层 (flex:1 填充左右 side 之间, 居中显示) ========== */
.custom-navbar__center {
  position: relative;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  /* 让点击穿透到下层左右按钮 */
  padding: 0 20rpx;
  /* 与左右 side 留一点间隙 */
  box-sizing: border-box;
  min-width: 0;
  /* flex 子元素防止溢出 */
}

/* 无返回按钮 + 搜索框 → 搜索框靠左 */
.custom-navbar__center--left {
  justify-content: flex-start;
}

/* ========== 标题 ========== */
.custom-navbar__title {
  white-space: nowrap;
  text-align: center;
}

/* ========== 搜索框 ========== */
.custom-navbar__search {
  display: flex;
  align-items: center;
  justify-content: left;
  border: 1rpx solid #ccc;
  font-size: 24rpx;
  border-radius: 32rpx;
  background-color: #ffffff99;
  backdrop-filter: blur(4rpx);
  position: absolute;
  padding-left: 28rpx;
  color: #666;
}

.custom-navbar__search-placeholder {
  flex: 1;
}
</style>
