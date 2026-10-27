<template>
  <half-sheet :show="show" height="70vh" :maskClosable="true" @update:show="emit('update:show', $event)"
    @close="handleClose">
    <template #header>
      <view class="da-header">
        <text class="da-title">选择城市</text>
        <text class="da-close" @tap="emit('update:show', false)">✕</text>
      </view>
    </template>

    <!-- Tab 条 -->
    <view class="da-tabs">
      <text :class="{ active: levelIdx === 0 }" @tap="switchLevel(0)">{{ selects[0].name || '请选择省' }}</text>
      <text v-if="selects[0].id" :class="{ active: levelIdx === 1 }" @tap="switchLevel(1)">{{ selects[1].name || '请选择市'
      }}</text>
    </view>

    <!-- 列表 + 字母索引 -->
    <view class="da-body">
      <scroll-view class="da-scroll" scroll-y :scroll-into-view="scrollTargetId" @scroll="onScroll"
        :show-scrollbar="false">
        <view v-for="(items, letter) in groupedList" :key="letter" :id="`da-group-${letter}`" class="da-group">
          <text class="da-index">{{ letter }}</text>
          <view class="da-items">
            <text v-for="item in items" :key="item.id" :class="{ active: item.id === selects[levelIdx].id }"
              @tap="onPick(item)">{{ item.name }}</text>
          </view>
        </view>
      </scroll-view>

      <view class="da-side">
        <text v-for="letter in alphabet" :key="letter" :class="{ active: activeLetter === letter }"
          @tap="onLetterTap(letter)">{{ letter }}</text>
      </view>
    </view>
  </half-sheet>
</template>

<script setup>
import { ref, reactive, computed, watch, nextTick } from 'vue'
import halfSheet from '@/components/half-sheet/half-sheet.vue'
import { findAllProvince, findCitiesByProvince } from '@/api/geo'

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
function sortedKeys(obj) {
  return Object.keys(obj).sort((a, b) => a === '#' ? 1 : b === '#' ? -1 : a.localeCompare(b))
}

function groupByLetter(list) {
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

function measureGroups() {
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
function measureDelayed() {
  clearTimeout(measureTimer)
  measureTimer = setTimeout(() => nextTick(measureGroups), 150)
}

async function loadLevel(idx) {
  const conf = LEVELS[idx]
  if (conf.get()?.length) return
  const idParam = idx === 0 ? undefined : selects[0].id
  const data = await conf.fn(idParam).catch(() => [])
  if (idx === 0) cache.provinces = data
  else cache.cities[selects[0].id] = data
}

// ===== 交互 =====
function switchLevel(idx) {
  if (idx > levelIdx.value) return
  levelIdx.value = idx
  activeLetter.value = ''
  measureDelayed()
}

function onLetterTap(letter) {
  scrollTargetId.value = `da-group-${letter}`
  activeLetter.value = letter
  setTimeout(() => { scrollTargetId.value = '' }, 50)
}

function onScroll(e) {
  const top = e.detail.scrollTop
  for (const k in groupPositions.value) {
    const { top: t, bottom } = groupPositions.value[k]
    if (top >= t && top < bottom) { activeLetter.value = k; return }
  }
}

async function onPick(item) {
  const idx = levelIdx.value
  selects[idx] = { id: item.id, name: item.name }
  if (idx === 0) {
    // 选中省 → 清空市 + 切 tab + 加载市
    selects[1] = { id: '', name: '' }
    levelIdx.value = 1
    await loadLevel(1)
    measureDelayed()
  } else {
    // 选中市 → 完成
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

function handleClose() { clearTimeout(measureTimer) }
</script>

<style scoped>
.da-header {
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  padding: 32rpx 0;
}

.da-title {
  font-size: 32rpx;
  font-weight: 500;
  color: #111;
}

.da-close {
  position: absolute;
  right: 32rpx;
  font-size: 28rpx;
  color: #999;
  padding: 8rpx 16rpx;
}

.da-tabs {
  display: flex;
  align-items: center;
  padding: 0 32rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.da-tabs text {
  position: relative;
  padding: 24rpx 12rpx;
  font-size: 28rpx;
  color: #666;
}

.da-tabs text+text {
  margin-left: 40rpx;
}

.da-tabs text.active {
  font-weight: 700;
  color: #241DC2;
}

.da-tabs text.active::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 4rpx;
  margin: 0 auto;
  width: calc(100% - 20rpx);
  background-color: #241DC2;
}

.da-body {
  display: flex;
  height: calc(70vh - 100rpx);
}

.da-scroll {
  flex: 1;
  height: 100%;
  padding: 0 16rpx;
  scrollbar-width: none;
}

.da-group {
  overflow: hidden;
}

.da-index {
  display: block;
  margin-top: 24rpx;
  padding: 0 16rpx;
  font-size: 22rpx;
  color: #999;
}

.da-items text {
  display: block;
  padding: 28rpx 16rpx;
  border-bottom: 1rpx solid #f5f5f5;
  font-size: 28rpx;
  color: #333;
}

.da-items text.active {
  color: #241DC2;
  font-weight: 500;
}

.da-side {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 48rpx;
  padding: 0 8rpx;
}

.da-side text {
  width: 32rpx;
  height: 32rpx;
  line-height: 32rpx;
  text-align: center;
  font-size: 20rpx;
  color: #757575;
  border-radius: 8rpx;
}

.da-side text.active {
  color: #fff;
  background-color: #241DC2;
}
</style>
