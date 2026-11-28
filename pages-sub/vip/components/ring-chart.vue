<template>
  <view class="ring-chart">
    <canvas
      canvas-id="ringChart"
      :style="{ width: sizePx * 2 + 'px', height: sizePx * 2 + 'px' }"
      :width="sizePx * 2"
      :height="sizePx * 2"
    />
  </view>
</template>

<script setup>
import { ref, computed, watch, onUnmounted, onMounted, nextTick, getCurrentInstance } from 'vue'
import { getNavInfo } from '@/utils/nav'

const instance = getCurrentInstance()

const props = defineProps({
  data: { type: Array, default: () => [{ value: 0, color: '#FF6B6B' }] },
  size: { type: Number, default: 100 },
  duration: { type: Number, default: 800 },
  trigger: { type: Number, default: 0 },
})

const dpr = 2
const rpxRatio = ref(1)
const animationTimer = ref(null)

const sizePx = computed(() => props.size * rpxRatio.value)

/** 计算动画曲线 */
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3)

/** 绘制静态环形图 (无动画) */
const drawStatic = (ctx, total, w, progress) => {
  const fullAngle = 2 * Math.PI * progress
  const startAngle = -Math.PI / 2
  let currentAngle = 0
  props.data.forEach((item) => {
    if (!item.value) return
    const ratio = item.value / total
    const itemAngle = ratio * fullAngle
    const fromAngle = startAngle + currentAngle
    const endAngle = fromAngle + itemAngle
    ctx.beginPath()
    ctx.arc(w * dpr / 2, w * dpr / 2, w * dpr / 2.5, fromAngle, endAngle)
    ctx.strokeStyle = item.color
    ctx.lineWidth = w * dpr / 8
    ctx.stroke()
    currentAngle += itemAngle
  })
}

/** 主绘制入口 */
const draw = (withAnimation = false) => {
  if (animationTimer.value) {
    clearTimeout(animationTimer.value)
    animationTimer.value = null
  }
  // 优先取 proxy.$scope (umi-barcode 也这么写), 子组件内 canvas 必须传 scope 才能被 createCanvasContext 找到
  const ctx = uni.createCanvasContext('ringChart', instance?.proxy?.$scope || instance?.proxy)
  const total = props.data.reduce((s, i) => s + (i.value || 0), 0)
  const w = sizePx.value

  // 空数据 → 画灰色底圈
  if (!total) {
    ctx.clearRect(0, 0, w * dpr, w * dpr)
    ctx.beginPath()
    ctx.arc(w * dpr / 2, w * dpr / 2, w * dpr / 2.5, 0, 2 * Math.PI)
    ctx.strokeStyle = '#F5F5F5'
    ctx.lineWidth = w * dpr / 8
    ctx.stroke()
    ctx.draw()
    return
  }

  // 无动画直接画
  if (!withAnimation) {
    drawStatic(ctx, total, w, 1)
    ctx.draw()
    return
  }

  // 动画绘制
  const startTime = Date.now()
  const animate = () => {
    const elapsed = Date.now() - startTime
    const progress = Math.min(1, easeOutCubic(elapsed / props.duration))
    ctx.clearRect(0, 0, w * dpr, w * dpr)
    drawStatic(ctx, total, w, progress)
    ctx.draw()
    if (progress < 1) {
      animationTimer.value = setTimeout(animate, 16)
    }
  }
  animate()
}

// ============ 生命周期 ============

onMounted(() => {
  rpxRatio.value = getNavInfo().windowWidth / 750
  // nextTick 等 canvas 原生节点注册 + proxy.$scope 就绪后再初始化 (tencent-map 也这么写)
  nextTick(() => {
    draw(true)
  })
})

onUnmounted(() => {
  if (animationTimer.value) {
    clearTimeout(animationTimer.value)
    animationTimer.value = null
  }
})

// ============ watch: 数据 / 尺寸 / 外部 trigger 变化 → 重绘 ============

watch(
  () => props.data,
  () => draw(true),
  { deep: true }
)
watch(
  () => props.size,
  () => draw(true)
)
watch(
  () => props.trigger,
  () => draw(true)
)
</script>

<style scoped>
.ring-chart {
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
