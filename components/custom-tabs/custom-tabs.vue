<template>
  <scroll-view v-if="scrollX" scroll-x class="custom-tabs-wrapper custom-tabs-wrapper--scroll"
    :class="{ 'shadow-md': showShadow }" :style="{ height: itemHeight + 'rpx', backgroundColor: bgColor }"
    :show-scrollbar="false">
    <view class="custom-tabs custom-tabs--scroll" :style="tabsStyle">
      <text v-for="tab in items" :key="tab.key" class="custom-tabs-item" :class="{ active: currentActive === tab.key }"
        :style="itemStyle" @click="handleClick(tab.key)">{{ tab.label }}</text>
      <view class="custom-tabs-indicator" :style="indicatorStyle" />
    </view>
  </scroll-view>
  <view v-else class="custom-tabs-wrapper" :class="{ 'shadow-md': showShadow }"
    :style="{ backgroundColor: bgColor }">
    <view class="custom-tabs" :style="tabsStyle">
      <text v-for="tab in items" :key="tab.key" class="custom-tabs-item" :class="{ active: currentActive === tab.key }"
        :style="itemStyle" @click="handleClick(tab.key)">{{ tab.label }}</text>
      <view class="custom-tabs-indicator" :style="indicatorStyle" />
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  /** tab 数据源 [{ key: 'ALL', label: '全部' }] */
  items: { type: Array, required: true },
  /** v-model 绑定的当前选中 key */
  modelValue: { type: String, default: '' },
  /** v-model:active 绑定 (与 modelValue 二选一, 优先 active) */
  active: { type: String, default: '' },
  /** 每个 tab 的固定宽度 (rpx), 下划线宽度等于此值 */
  itemWidth: { type: Number, default: 140 },
  /** 每个 tab 的高度 (rpx) */
  itemHeight: { type: Number, default: 86 },
  /** tab 之间的间距 (rpx) */
  gap: { type: Number, default: 40 },
  /** tabs 容器左右 padding (rpx) */
  padding: { type: Number, default: 32 },
  /** 是否显示下阴影 (shadow-md) */
  showShadow: { type: Boolean, default: false },
  /** 是否启用横向滚动 (分类数量不定时设为 true) */
  scrollX: { type: Boolean, default: false },
  /** tabs 容器背景色 (transparent 表示透明) */
  bgColor: { type: String, default: '#f5f5f5' },
})

const emit = defineEmits(['update:modelValue', 'update:active', 'change'])

/** 当前激活的 key — 优先 active (v-model:active), 再 modelValue (v-model) */
const currentActive = computed(() => props.active || props.modelValue || props.items[0]?.key || '')

/** 计算 indicator 位置的 rpx 值 (带单位) */
const rpx = (n) => n + 'rpx'

/** tabs 容器的内联样式 */
const tabsStyle = computed(() => ({
  height: rpx(props.itemHeight),
  padding: `0 ${rpx(props.padding)}`,
  gap: rpx(props.gap),
}))

/** tab item 的内联样式 (控制固定宽度 + 行高) */
const itemStyle = computed(() => ({
  width: rpx(props.itemWidth),
  lineHeight: rpx(props.itemHeight),
}))

/** indicator 的 transform 偏移量 = 当前 index * (itemWidth + gap) */
const indicatorTransform = computed(() => {
  const idx = props.items.findIndex((i) => i.key === currentActive.value)
  if (idx <= 0) return 'translateX(0rpx)'
  return `translateX(${idx * (props.itemWidth + props.gap)}rpx)`
})

const indicatorStyle = computed(() => ({
  left: rpx(props.padding),
  width: rpx(props.itemWidth),
  transform: indicatorTransform.value,
}))

const handleClick = (key) => {
  if (key === currentActive.value) return
  emit('update:modelValue', key)
  emit('update:active', key)
  emit('change', key)
}
</script>

<style scoped>
.custom-tabs-wrapper {
  z-index: 100;
}

.custom-tabs {
  position: relative;
  display: flex;
  align-items: center;
}

.custom-tabs-item {
  position: relative;
  height: 100%;
  flex-shrink: 0;
  text-align: center;
  padding-top: 4rpx;
  font-size: var(--font-lg);
  color: var(--color-text-secondary);
}

.custom-tabs-item.active {
  font-weight: 700;
  color: var(--brand-primary);
}

.custom-tabs-indicator {
  position: absolute;
  bottom: 0;
  height: 4rpx;
  border-radius: 2rpx;
  background-color: var(--brand-primary);
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

/* scrollX 模式: 内部 .custom-tabs 不换行 + 不被压缩, scroll-view 外层处理溢出 */
.custom-tabs-wrapper--scroll {
  overflow: hidden;
  white-space: nowrap;
}

.custom-tabs--scroll {
  flex-shrink: 0;
  flex-wrap: nowrap;
}
</style>
