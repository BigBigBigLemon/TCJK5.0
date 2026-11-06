<template>
  <half-sheet :show="show" height="70vh" :maskClosable="true" @update:show="emit('update:show', $event)"
    @close="handleClose">
    <template #header>
      <view class="da-header flex-center relative py-lg">
        <text class="da-title text-xl font-medium text-primary">选择城市</text>
        <text class="da-close absolute text-lg text-tertiary" @tap="emit('update:show', false)">✕</text>
      </view>
    </template>

    <!-- Tab 条 -->
    <view class="da-tabs flex px-lg border-b">
      <text :class="{ active: levelIdx === 0, 'font-bold text-brand': levelIdx === 0 }"
        class="da-tab relative text-lg text-secondary" @tap="switchLevel(0)">{{ selects[0].name || '请选择省' }}</text>
      <text v-if="selects[0].id" :class="{ active: levelIdx === 1, 'font-bold text-brand': levelIdx === 1 }"
        class="da-tab relative text-lg text-secondary" @tap="switchLevel(1)">{{ selects[1].name || '请选择市'
        }}</text>
    </view>

    <!-- 列表 + 字母索引 -->
    <view class="da-body flex">
      <scroll-view class="da-scroll flex-1 h-full hide-scrollbar" scroll-y :scroll-into-view="scrollTargetId"
        @scroll="onScroll" :show-scrollbar="false">
        <view v-for="(items, letter) in groupedList" :key="letter" :id="`da-group-${letter}`"
          class="da-group overflow-hidden">
          <text class="da-index mt-md px-sm text-sm text-tertiary">{{ letter }}</text>
          <view class="da-items">
            <text v-for="item in items" :key="item.id"
              :class="{ active: item.id === selects[levelIdx].id, 'text-brand font-medium': item.id === selects[levelIdx].id }"
              class="da-item py-md px-sm text-lg text-regular" @tap="onPick(item)">{{ item.name }}</text>
          </view>
        </view>
      </scroll-view>

      <view class="da-side flex-col-center">
        <text v-for="letter in alphabet" :key="letter"
          :class="{ active: activeLetter === letter, 'text-white bg-brand': activeLetter === letter }"
          class="da-side-item text-center text-xs radius-xs" @tap="onLetterTap(letter)">{{ letter }}</text>
      </view>
    </view>
  </half-sheet>
</template>

<script setup>
import { ref, reactive, computed, watch, nextTick } from 'vue'
import halfSheet from '@/components/half-sheet/half-sheet.vue'
import { findAllProvince, findCitiesByProvince } from '@/api/address'

const props = defineProps({ show: { type: Boolean, default: false } })
const emit = defineEmits(['update:show', 'select'])

// ===== 常量 =====
const LEVELS = [
  { key: 'provinces', fn: findAllProvince, get: () => cache.provinces },
  { key: 'cities', fn: findCitiesByProvince, get: () => cache.cities[selects[0].id] },
]
const ITEM_H = 56, HEADER_H = 32

// ===== cache =====
const cache = reactive({
  provinces: [],
  cities: {},   // provinceId → []
})

// ===== 状态 =====
const levelIdx = ref(0)
const selects = reactive([{ id: '', name: '' }, { id: '', name: '' }])
const activeLetter = ref('')
const scrollTargetId = ref('')
const groupPositions = ref({})
let measureTimer = null

// ===== computed =====
const currentRawList = computed(() => {
  const list = LEVELS[levelIdx.value].get()
  return Array.isArray(list) ? list : []
})
const groupedList = computed(() => groupByLetter(currentRawList.value))
const alphabet = computed(() => sortedKeys(groupedList.value))

// ===== 工具 =====
const sortedKeys = (obj) => {
  return Object.keys(obj).sort((a, b) => a === '#' ? 1 : b === '#' ? -1 : a.localeCompare(b))
}

const groupByLetter = (list) => {
  if (!list.length) return {}
  const bucket = {}
  for (const item of list) {
    if (!item.prefix) continue
    const letter = item.prefix.toUpperCase()
    if (!bucket[letter]) bucket[letter] = []
    bucket[letter].push(item)
  }
  const ordered = {}
  sortedKeys(bucket).forEach(k => { ordered[k] = bucket[k] })
  return ordered
}

const measureGroups = () => {
  const keys = sortedKeys(groupedList.value)
  let top = 0
  const positions = {}
  keys.forEach(key => {
    const h = HEADER_H + groupedList.value[key].length * ITEM_H
    positions[key] = { top, bottom: top + h }
    top += h
  })
  groupPositions.value = positions
  activeLetter.value = keys[0] || ''
}
const measureDelayed = () => {
  clearTimeout(measureTimer)
  measureTimer = setTimeout(() => nextTick(measureGroups), 150)
}

const loadLevel = async (idx) => {
  const conf = LEVELS[idx]
  if (conf.get()?.length) return
  const idParam = idx === 0 ? undefined : selects[0].id
  const data = await conf.fn(idParam).catch(() => [])
  if (idx === 0) cache.provinces = data
  else cache.cities[selects[0].id] = data
}

// ===== 交互 =====
const switchLevel = (idx) => {
  if (idx > levelIdx.value) return
  levelIdx.value = idx
  activeLetter.value = ''
  measureDelayed()
}

const onLetterTap = (letter) => {
  scrollTargetId.value = `da-group-${letter}`
  activeLetter.value = letter
  setTimeout(() => { scrollTargetId.value = '' }, 50)
}

const onScroll = (e) => {
  const top = e.detail.scrollTop
  for (const k in groupPositions.value) {
    const { top: t, bottom } = groupPositions.value[k]
    if (top >= t && top < bottom) { activeLetter.value = k; return }
  }
}

const onPick = async (item) => {
  const idx = levelIdx.value
  selects[idx] = { id: item.id, name: item.name }
  if (idx === 0) {
    selects[1] = { id: '', name: '' }
    levelIdx.value = 1
    await loadLevel(1)
    measureDelayed()
  } else {
    emit('select', { id: item.id, name: item.name, province: selects[0], city: selects[1] })
    emit('update:show', false)
  }
}

// ===== 打开 → 重置 + 加载 =====
watch(() => props.show, (val) => {
  if (val) {
    levelIdx.value = 0
    selects[0] = { id: '', name: '' }
    selects[1] = { id: '', name: '' }
    activeLetter.value = ''
    loadLevel(0).then(measureDelayed)
  }
})

watch(groupedList, measureDelayed)

const handleClose = () => { clearTimeout(measureTimer) }
</script>

<style scoped>
/* dialog-area: 前缀 da-，BEM 结构 da-__element--modifier */
.da-header {
  padding: var(--spacing-lg) 0;
}

.da-close {
  right: var(--spacing-lg);
  padding: 8rpx var(--spacing-sm);
}

.da-tabs {
  gap: 40rpx;
}

.da-tab {
  padding: 24rpx var(--spacing-sm);
}

.da-tab.active::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 4rpx;
  margin: 0 auto;
  width: calc(100% - 20rpx);
  background-color: var(--brand-primary);
}

.da-body {
  height: calc(70vh - 100rpx);
}

.da-scroll {
  padding: 0 10rpx 0 36rpx;
}

.da-index {
  display: block;
}

.da-item {
  display: block;
  border-bottom: 1rpx solid var(--color-divider);
}

.da-side {
  width: 48rpx;
  padding: 0 8rpx;
}

.da-side-item {
  width: 32rpx;
  height: 32rpx;
  line-height: 32rpx;
  color: #757575;
}

.da-side-item.active {
  color: var(--color-text-inverse);
}
</style>
