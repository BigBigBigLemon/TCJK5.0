<template>
  <view
    class="custom-navbar"
    :style="navbarStyle"
  >
    <view
      class="custom-navbar__content"
      :style="{ height: nav.navigationBarHeight + 'px' }"
    >
      <!-- 左侧返回按钮 -->
      <view
        v-if="showBack"
        class="custom-navbar__back"
        :style="{ width: nav.menuHeight + 'px' }"
        @tap="handleBack"
      >
        <text class="custom-navbar__arrow">‹</text>
      </view>

      <!-- 中间：搜索框 or 标题 -->
      <view
        class="custom-navbar__main"
        :style="{ left: showBack ? nav.menuHeight + 'px' : '0', right: nav.menuAvoidWidth + 'px' }"
      >
        <view v-if="showSearch" class="custom-navbar__search" :style="{ height: nav.menuHeight + 'px' }" @tap="handleSearch">
          <text class="custom-navbar__search-icon">⌕</text>
          <text class="custom-navbar__search-placeholder">{{ searchPlaceholder }}</text>
        </view>
        <view v-else class="custom-navbar__title">
          <slot>{{ title }}</slot>
        </view>
      </view>

      <!-- 右侧自定义区域 -->
      <slot name="right"></slot>
    </view>
  </view>

  <view :style="{ height: nav.navHeight + 'px' }"></view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { getNavInfo } from '@/utils/nav'
import { onPageScroll } from '@dcloudio/uni-app'

const props = defineProps({
  title: { type: String, default: '' },
  showBack: { type: Boolean, default: true },
  showSearch: { type: Boolean, default: false },
  searchPlaceholder: { type: String, default: '搜索' },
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

// 内部滚动位置（onPageScroll 更新）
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
    paddingTop: nav.value.statusBarHeight + 'px'
  }
  if (!props.scrollAnimated) {
    base.backgroundColor = props.scrollBgColor
  } else {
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

// 监听页面滚动（仅在启用动画且未传外部 scrollTop 时注册）
if (props.scrollAnimated && props.scrollTop == null) {
  onPageScroll((e) => {
    innerScrollTop.value = e.scrollTop
  })
}

const handleBack = () => {
  emit('back')
}

const handleSearch = () => {
  emit('search')
}
</script>

<style lang="scss" scoped>
.custom-navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 999;
  box-sizing: border-box;
  transition: background-color 0.08s linear;
}

.custom-navbar__content {
  position: relative;
  display: flex;
  align-items: center;
}

.custom-navbar__back {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  font-size: 48rpx;
  color: #333;
}

.custom-navbar__arrow {
  line-height: 1;
}

.custom-navbar__main {
  position: absolute;
  top: 0;
  bottom: 0;
  display: flex;
  align-items: center;
}

.custom-navbar__title {
  flex: 1;
  text-align: center;
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.custom-navbar__search {
  display: flex;
  align-items: center;
  width: 100%;
  padding: 0 20rpx;
  border-radius: 999rpx;
  background-color: #f5f5f5;
  font-size: 26rpx;
  color: #999;
  box-sizing: border-box;
}

.custom-navbar__search-icon {
  margin-right: 8rpx;
  font-size: 28rpx;
}

.custom-navbar__search-placeholder {
  flex: 1;
}
</style>
