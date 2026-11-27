<template>
  <view v-if="visible" class="dialog-mask fixed inset-0 flex-center z-max" @tap="handleMask">
    <view class="dialog-box bg-white radius-xl">
      <!-- 右上角关闭按钮 -->
      <view v-if="resolvedShowClose" class="dialog-close" @tap="handleClose">✕</view>

      <!-- 图标: 内置 success/fail 或自定义 URL -->
      <image v-if="resolvedIcon === 'success'" class="dialog-icon mb-md" :src="iconSuccess" mode="aspectFit" />
      <image v-else-if="resolvedIcon === 'fail'" class="dialog-icon mb-md" :src="iconFail" mode="aspectFit" />
      <image v-else-if="isIconUrl" class="dialog-icon mb-md" :src="resolvedIcon" mode="aspectFit" />

      <text v-if="resolvedTitle" class="dialog-title font-w700 text-color-regular mb-sm text-center">{{ resolvedTitle }}</text>
      <text v-if="resolvedContent" class="dialog-content text-lg text-color-secondary text-center mb-lg">{{ resolvedContent }}</text>

      <!-- 自定义 hero 区域 (如大字号加密号码) — 放在 content 与 buttons 之间 -->
      <slot name="hero" />

      <view v-if="resolvedButtons.length" class="dialog-buttons flex w-full gap-md">
        <view
          v-for="(btn, index) in resolvedButtons"
          :key="index"
          class="dialog-btn flex-1 text-center bg-white box-border"
          :class="{
            'dialog-btn--plain': btn.plain,
            'dialog-btn--solid': !btn.plain,
            'text-color-inverse': !btn.plain,
            'dialog-btn--pressed': pressedIdx === index
          }"
          @touchstart="pressedIdx = index"
          @touchend="pressedIdx = -1"
          @touchcancel="pressedIdx = -1"
          @tap="handleAction(btn)"
        >{{ btn.text }}</view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { state, dialog } from '@/utils/dialog'
import iconSuccess from '@/static/images/icons/icon-success.png'
import iconFail from '@/static/images/icons/icon-fail.png'

// 模板调用模式: props 驱动; 命令式模式: state 驱动
const props = defineProps({
  show: { type: Boolean, default: undefined },
  showClose: { type: Boolean, default: undefined },
  icon: { type: String, default: undefined },
  title: { type: String, default: undefined },
  content: { type: String, default: undefined },
  buttons: { type: Array, default: undefined },
})
const emit = defineEmits(['update:show', 'close'])

// Skyline 不支持 :active 伪类, 用 JS touch 事件替代
const pressedIdx = ref(-1)

// 优先级: props 显式传值 > command state > 默认值
const visible = computed(() => props.show ?? state.show)
const resolvedShowClose = computed(() => props.showClose ?? state.showClose)
const resolvedIcon = computed(() => props.icon ?? state.icon)
const resolvedTitle = computed(() => props.title ?? state.title)
const resolvedContent = computed(() => props.content ?? state.content)
const resolvedButtons = computed(() => props.buttons ?? state.buttons)
const isTemplateMode = computed(() => props.show !== undefined)

// icon 字段: 'success' | 'fail' | URL 字符串
const isIconUrl = computed(() => {
  if (!resolvedIcon.value) return false
  return resolvedIcon.value.startsWith('http') || resolvedIcon.value.startsWith('data:') || resolvedIcon.value.startsWith('/')
})

const close = () => {
  if (isTemplateMode.value) {
    emit('update:show', false)
    emit('close')
  } else {
    state.onClose?.()
    dialog.hide()
  }
}

const handleMask = () => {
  if (isTemplateMode.value) {
    close()
  } else {
    if (state.onMask) close()
  }
}

const handleClose = () => {
  close()
}

const handleAction = (btn) => {
  const ret = btn.onClick?.()
  if (ret !== false) close()
}
</script>

<style scoped>
.dialog-mask {
  background-color: rgba(0, 0, 0, 0.5);
}

.dialog-box {
  position: relative;
  width: 600rpx;
  padding: 48rpx 40rpx 32rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-sizing: border-box;
}

/* 关闭按钮 */
.dialog-close {
  position: absolute;
  top: 24rpx;
  right: 24rpx;
  width: 48rpx;
  height: 48rpx;
  line-height: 48rpx;
  text-align: center;
  font-size: 32rpx;
  color: #999;
}

.dialog-icon {
  width: 120rpx;
  height: 120rpx;
}

.dialog-title {
  font-size: 34rpx;
}

.dialog-content {
  line-height: 1.6;
}

.dialog-btn {
  height: 80rpx;
  line-height: 80rpx;
  font-size: 30rpx;
  color: #1890ff;
  border: 2rpx solid #1890ff;
  border-radius: 40rpx;
  transition: opacity 0.15s;
}

/* Skyline 不支持 :active, 用 JS class 替代 */
.dialog-btn--pressed {
  opacity: 0.7;
}

.dialog-btn--solid {
  background-color: #1890ff;
  border-color: #1890ff;
}
</style>
