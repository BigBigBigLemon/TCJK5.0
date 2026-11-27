<template>
	<half-sheet v-model:show="visible" title="选择校准时间" :mask-closable="true" :show-close="true">
		<view class="timing-panel">
			<!-- 左: 当前时间 (固定) -->
			<scroll-view class="timing-left" :scroll-y="true">
				<text class="timing-left-item active">{{ dateOnlyText }}</text>
			</scroll-view>

			<!-- 右: 可选增量列表 -->
			<scroll-view class="timing-right" :scroll-y="true">
				<text v-for="(item, index) in timeList" :key="index" class="timing-right-item"
					:class="{ active: active === item }" @click="changeTime(item)">{{ item }}后</text>
			</scroll-view>
		</view>
	</half-sheet>
</template>

<script setup>
import { ref, computed } from 'vue'
import { timestampToDate } from '@/utils'

const props = defineProps({
	/** 当前送达时间 (原始), 为空时用当前时间 */
	timeData: { type: String, default: '' },
})

const emit = defineEmits(['change'])

// ========== 状态 ==========
const visible = ref(false)
const timeList = ref([])
const active = ref('')
/** 用户校准后的完整时间, 用于左栏覆盖 props.timeData 展示 */
const calibratedTime = ref('')

/** 左栏展示用: 优先显示校准后的时间, 否则取 props.timeData 的年月日部分 */
const dateOnlyText = computed(() => {
	const src = calibratedTime.value || props.timeData
	return src.split(' ')[0]
})

// ========== 对外方法 (保持与父组件调用一致) ==========
/** 打开弹层 + 生成可选时间列表 */
const setFirstRequest = () => {
	visible.value = true
	active.value = ''
	timeList.value = generateTimeSequence(props.timeData, 120)
}

/** 选中一个时间点, 写入校准时间并 emit */
const changeTime = (item) => {
	active.value = item
	const fullTime = replaceTime(props.timeData, item)
	calibratedTime.value = fullTime
	emit('change', fullTime)
	visible.value = false
}

defineExpose({ setFirstRequest })

// ========== 本地时间工具 ==========

/**
 * 从基准时间的 时:分 开始, 每 1 分钟生成一项, 固定 total 项 (默认 120, 即向后 2 小时)
 * 例: generateTimeSequence("2026-11-27 14:30:00") → ["14:30", "14:31", ..., "16:29"]
 */
const generateTimeSequence = (baseInput, total = 120) => {
	const base = baseInput instanceof Date
		? baseInput
		: new Date(String(baseInput).replace(/-/g, '/'))
	const list = []
	for (let i = 0; i < total; i++) {
		const d = new Date(base.getTime() + i * 60 * 1000)
		const hh = String(d.getHours()).padStart(2, '0')
		const mm = String(d.getMinutes()).padStart(2, '0')
		list.push(`${hh}:${mm}`)
	}
	return list
}

/**
 * 基准日期 + 选中的 "HH:mm" → 完整时间字符串
 * 例: replaceTime("2026-11-27 14:30:00", "16:45") → "2026-11-27 16:45:00"
 */
const replaceTime = (baseStr, targetHm) => {
	const base = new Date(baseStr.replace(/-/g, '/'))
	const [hh, mm] = targetHm.split(':').map(Number)
	base.setHours(hh, mm, 0, 0)
	return timestampToDate(base.getTime())
}
</script>

<style scoped>
/* =========================== 主体布局 =========================== */
.timing-panel {
	display: flex;
	justify-content: space-between;
	height: 750rpx;
}

/* ---------- 左: 当前时间固定 ---------- */
.timing-left {
	flex-shrink: 0;
	width: 280rpx;
	height: 100%;
	background-color: #f5f5f5;
}

.timing-left-item {
	display: flex;
	align-items: center;
	justify-content: center;
	height: 88rpx;
	font-size: 24rpx;
}

.timing-left-item.active {
	color: #241DC2;
	background-color: #fff;
}

/* ---------- 右: 可选增量滚动 ---------- */
.timing-right {
	flex: 1;
	height: 100%;
}

.timing-right-item {
	display: flex;
	align-items: center;
	justify-content: space-between;
	height: 88rpx;
	margin: 0 48rpx;
	font-size: 24rpx;
	border-top: 2rpx solid #F5F5F5;
}

.timing-right-item:first-child {
	border-top: none;
}

.timing-right-item.active {
	font-weight: 500;
	color: #241DC2;
}

.timing-right-item.active::after {
	content: '';
	width: 48rpx;
	height: 48rpx;
	background: url('https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/checkbox-checked.png') center;
	background-size: 100%;
}
</style>
