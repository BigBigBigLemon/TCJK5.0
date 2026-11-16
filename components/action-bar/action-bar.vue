<template>
  <view class="action-bar" :class="modifierClass" :style="rootStyle">
    <button class="action-btn" :class="{ disabled }" :style="btnStyle" :disabled="disabled" @click="handleClick">
      <slot>{{ text }}</slot>
    </button>
  </view>
</template>

<script setup>
import { computed } from 'vue'

/**
 * ActionBar — 底部固定主按钮栏
 * ====================================
 * 一个组件解决"页面底部那个主操作按钮":
 *   • 满宽白底栏 + fixed + 自动 safe area
 *   • 统一蓝色圆角主按钮 #241DC2 / 44rpx / font-weight:500
 *   • 悬浮居中无容器 (mode=float)
 *
 * 用法:
 *   <action-bar @click="handlePay">充值</action-bar>
 *   <action-bar width="216rpx" @click="toGetCoupon">领券中心</action-bar>
 *   <action-bar mode="float" width="622rpx" @click="jumpToUse">去使用</action-bar>
 *   <action-bar :fixed="false" safe-area>卡片内部按钮</action-bar>
 */

const props = defineProps({
  /** 按钮文字 (slot 优先) */
  text: { type: String, default: '' },
  /** 是否禁用 */
  disabled: { type: Boolean, default: false },

  /** 'bar' — 满宽白底栏, 'float' — 悬浮居中无容器 */
  mode: { type: String, default: 'bar', validator: (v) => ['bar', 'float'].includes(v) },
  /** 容器背景色, bar 默认 #fff, float 默认透明 */
  bg: { type: String, default: '' },
  /** 是否 fixed 定位 */
  fixed: { type: Boolean, default: true },
  /** fixed+bar 模式自动叠加 calc(env(safe-area-inset-bottom)) */
  safeArea: { type: Boolean, default: true },
  /** z-index */
  zIndex: { type: Number, default: 100 },
  /** float 模式距底部间距 */
  bottomGap: { type: String, default: '36rpx' },

  /** 按钮宽度, 默认 100%, 自适应传 'auto' */
  width: { type: String, default: '100%' },
  /** 按钮高度, 默认 88rpx */
  height: { type: String, default: '88rpx' },
  /** 按钮圆角, 默认 44rpx */
  radius: { type: String, default: '44rpx' },
  /** 字号, 默认 28rpx */
  fontSize: { type: String, default: '28rpx' },
})

const emit = defineEmits(['click'])

const modifierClass = computed(() => [
  `action-bar--mode-${props.mode}`,
  { 'action-bar--fixed': props.fixed },
])

const rootStyle = computed(() => {
  const s = { zIndex: props.zIndex }
  if (props.bg) s.background = props.bg
  else if (props.mode === 'bar') s.background = '#fff'

  const needSafe = props.fixed && props.safeArea && props.mode === 'bar'
  if (needSafe) {
    s.padding = `24rpx 32rpx calc(env(safe-area-inset-bottom)) 32rpx`
  } else {
    s.padding = '24rpx 32rpx'
  }
  if (props.mode === 'float') s.bottom = props.bottomGap
  return s
})

const btnStyle = computed(() => ({
  width: props.width,
  height: props.height,
  borderRadius: props.radius,
  fontSize: props.fontSize,
}))

const handleClick = (e) => {
  if (!props.disabled) emit('click', e)
}
</script>

<style scoped>
.action-bar {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  box-sizing: border-box;
}

.action-bar--fixed {
  position: fixed;
}

/* 文档流 (fixed=false): 取消定位, 不撑满宽 */
.action-bar:not(.action-bar--fixed) {
  position: static;
  bottom: auto;
  left: auto;
  width: auto;
  display: inline-block; /* 让子元素宽高生效 */
}

.action-bar--mode-bar {
  display: flex;
  justify-content: center;
  align-items: center;
}

.action-bar--mode-float {
  left: 50%;
  width: auto;
  transform: translateX(-50%);
}

/* ===== 主按钮 ===== */
.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: none;
  font-weight: 500;
  text-align: center;
  box-sizing: border-box;
  background: #241DC2;
  color: #fff;
}

.action-btn::after {
  border: none;
}

.action-btn.disabled {
  background: #ccc;
  color: #fff;
}
</style>
