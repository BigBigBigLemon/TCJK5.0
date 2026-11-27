<template>
	<view class="root">
		<custom-navbar title="评价晒单" />
		<!-- ================================================================
         配送/门店评价 (非三方物流才显示)
         ================================================================ -->
		<view class="riderstore" v-if="isDeliveryEvaluation">
			<text class="question">{{ questionText }}</text>

			<!-- 骑手/门店头部信息 -->
			<view class="riderbox" v-if="details.deliveryEvaluation?.shipMan">
				<view class="riderbox-left">
					<image class="riderbox-left__icon" :src="imgPrefix + details.deliveryEvaluation.shipIcon"
						mode="aspectFill"></image>
					<view class="riderbox-left-info">
						<text class="riderbox-left-info__name">{{ details.deliveryEvaluation.shipMan }}</text>
						<text class="riderbox-left-info__time" v-if="dataTime">送达时间：<text
								class="riderbox-left-info__time-value">{{ dataTime }}</text></text>
					</view>
				</view>
				<view class="riderbox-right">
					<text class="riderbox-right__anonymous">匿名评价</text>
					<text v-if="isStoreTransport && !details.isDeliveryEvaluation" class="riderbox-right__calibrate"
						@click="openTiming">校准时间</text>
				</view>
			</view>

			<!-- 满意/不满意 —— 普通模式: 两个按钮文字版 -->
			<view class="satisfied" v-if="!isScanMode">
				<template v-if="!details.isDeliveryEvaluation">
					<view class="satisfied-child" v-for="(item, index) in tagsData" :key="index" :class="[
						`satisfied-child--${index + 1}`,
						{
							'active': satisfied === item.star,
							'delivery-mode': evaluationType === 'DELIVERY',
						},
					]" @click="satisfiedChange(item.star)">
						<text class="satisfied-child__label">{{ item.desc }}</text>
					</view>
				</template>
				<view v-else class="satisfied-child satisfied-child--1 active delivery-mode"
					:class="evaluatedImageClass">
					<text class="satisfied-child__label">{{ selectedSatisfiedDesc }}</text>
				</view>
			</view>

			<!-- 满意/不满意 —— 扫码模式：大图标 一致/不一致 -->
			<view class="isConsistent" v-if="isScanMode">
				<view class="inconsistent" :class="{ active: satisfied === false }" @click="checkScanSatisfied(false)">
					<image class="inconsistent-icon" :src="imgPrefix + 'wxa4.0/other/inconsistent.png'"
						mode="aspectFit"></image>
					<view class="inconsistent-button">不一致</view>
				</view>
				<view class="consistent" :class="{ active: satisfied === true }" @click="checkScanSatisfied(true)">
					<image class="consistent-icon" :src="imgPrefix + 'wxa4.0/other/consistent.png'" mode="aspectFit">
					</image>
					<view class="consistent-button">一致</view>
				</view>
			</view>

			<!-- 自提：请选择原因 提示 + 匿名勾选 -->
			<view class="cause" v-if="isUserTransport && satisfied > 1">
				"请选择原因，我们会对服务员进行考核"
			</view>
			<view class="radio" v-if="isUserTransport">
				<text class="radio__text">匿名评价</text>
				<image class="radio__icon" v-if="anonymousType === 'NOTANONYMOUS'"
					src="https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/checkbox.png" mode="aspectFill"
					@click="toggleAnonymous"></image>
				<image class="radio__icon" v-else
					src="https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/checkbox-checked.png"
					mode="aspectFill" @click="toggleAnonymous"></image>
			</view>

			<!-- 评价标签 —— 未评价状态 (扫码/普通模式标签来源不同) -->
			<view class="tags"
				v-if="satisfied > 1 && !details.isDeliveryEvaluation && (isScanMode ? scanTagsData : tagsActData).length">
				<text class="tags-item" v-for="(item, index) in isScanMode ? scanTagsData : tagsActData"
					:class="{ tagsActive: item.actStatus }" @click="tagsChange(item, index)" :key="item.id">{{ item.name
					}}</text>
				<text class="tags-item" :class="{ tagsActive: isShowTextarea }" @click="toggleTextarea">写评价</text>
			</view>
			<!-- 已评价：展示历史标签 + 内容 -->
			<view class="rated-tags" v-if="details.isDeliveryEvaluation">
				{{ ratedTagsContent }}
			</view>

			<!-- 多行文本框 -->
			<view class="textareabox" v-if="isShowTextarea && !details.isDeliveryEvaluation">
				<textarea class="textarea-input" v-model="comprehensiveEvaluation.content"
					:placeholder="textareaPlaceholder" maxlength="50" />
				<text class="textareabox__count">{{ (comprehensiveEvaluation.content || '').length }}/50</text>
			</view>
		</view>

		<!-- ================================================================
         商品评价 (扫码模式不显示)
         ================================================================ -->
		<view class="goods" v-if="details.deliveryType && !isScanMode">
			<text class="goods-title">商品评价</text>
			<view class="productlist">
				<view class="product-child" v-for="(item, index) in details.productEvaluations"
					:key="item.productCode + '-' + index">
					<view class="product-child__info">
						<image class="product-child__logo" :src="imgPrefix + item.proLogo" mode="aspectFill"></image>
						<text class="product-child__name">{{ item.proName }}</text>
					</view>
					<view class="product-child__scorebox">
						<text class="product-child__scorebox-label">评分:</text>
						<view class="product-child__starlist">
							<text v-for="n in 5" :key="n" class="product-child__star"
								:class="{ activeStar: item.score >= n }" @click="starChange(n - 1, item, index)"></text>
						</view>
					</view>
					<view class="textareabox">
						<textarea class="textarea-input" v-model="item.content" placeholder="亲，写下你对次商品的评价，分享给想买的他们吧~"
							maxlength="100" />
						<text class="textareabox__count">{{ (item.content || '').length }}/100</text>
					</view>
					<view class="product-child__uploadbox">
						<img-picker v-model="item.images" :limit="3" class="common-uploadimgbox"></img-picker>
					</view>
				</view>
			</view>
		</view>

		<!-- 底部提交 -->
		<btn-fixed mode="float" bottomGap="32rpx" :disabled="!canSubmit" @click="submit">提交评价</btn-fixed>

		<!-- 校准时间弹层 (仅 STORE_TRANSPORT 配送模式) -->
		<Timing ref="timingOpen" :time-data="details.deliveryEvaluation?.receiveTime || ''" @change="setDeliveryReq" />
	</view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { get, post } from '@/utils/request'
import Timing from './Timing.vue'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX

// ================================================================
// 入口参数 & 模式判定
//   scene === 'scan'  扫码评价 (deliveryType 强制 STORE_TRANSPORT / evaluationType 强制 DELIVERY)
//   其他               普通评价 (按后端 details.deliveryType 动态展示)
// ================================================================
const orderCode = ref('')
const scene = ref('')
const details = ref({}) // 接口原始数据

/** 扫码评价模式 */
const isScanMode = computed(() => scene.value === 'scan')

/** 配送方式 (统一归一化) */
const deliveryType = computed(() => isScanMode.value
	? 'STORE_TRANSPORT'
	: details.value.deliveryType || '')

/** 是否需要渲染配送/门店评价模块 */
const isDeliveryEvaluation = computed(() => deliveryType.value !== 'THRID_TRANSPORT')
const isStoreTransport = computed(() => deliveryType.value === 'STORE_TRANSPORT')
const isUserTransport = computed(() => deliveryType.value === 'USER_TRANSPORT')

/** evaluationType: DELIVERY(配送) / DEPOT(自提) */
const evaluationType = computed(() => isStoreTransport.value ? 'DELIVERY' : 'DEPOT')

// ================================================================
// 响应式状态
// ================================================================
const satisfied = ref(0) // 普通模式: star 值 (1/2); 扫码模式: true/false/null
const checked = ref(true) // 自提匿名勾选 (仅 USER_TRANSPORT 显示)
const isShowTextarea = ref(false)
const dataTime = ref('')

/** 评价标签 —— 普通模式: tagsData 两档 + tagsActData 当前选中组 */
const tagsData = ref([])
const tagsActData = ref([])

/** 评价标签 —— 扫码模式: 按 satisfied true/false 分两组 */
const scanSatisfiedTags = ref([])
const scanDissatisfiedTags = ref([])

/** 匿名类型 */
const anonymousType = computed(() => {
	if (isScanMode.value) return 'ANONYMOUS'
	return checked.value ? 'ANONYMOUS' : 'NOTANONYMOUS'
})

const comprehensiveEvaluation = ref({
	anonymousType: '',
	content: '',
	evaluationLabels: [],
	satisfactionType: '',
})

// ================================================================
// 扫码模式当前选中的标签数组
// ================================================================
const scanTagsData = computed(() => {
	if (!isScanMode.value) return []
	return satisfied.value === true ? scanSatisfiedTags.value : scanDissatisfiedTags.value
})

// ================================================================
// 文案
// ================================================================
const questionText = computed(() => {
	if (evaluationType.value === 'DELIVERY') {
		return '安全锁(贴)与小票安全码是否一致'
	}
	return '您对门店服务满意吗？'
})

const textareaPlaceholder = computed(() => {
	const target = evaluationType.value === 'DELIVERY' ? '配送员' : '店员'
	return `亲，写下你对本次${target}的评价~`
})

// ================================================================
// 已评价时的只读展示
// ================================================================
const selectedSatisfiedDesc = computed(() => {
	const evaluation = details.value.deliveryEvaluation
	if (!details.value.isDeliveryEvaluation || !evaluation) return ''
	const type = evaluation.satisfactionType
	if (evaluationType.value === 'DELIVERY') return type === 'SATISFACTION' ? '一致' : '不一致'
	return type === 'SATISFACTION' ? '满意' : '不满意'
})

const ratedTagsContent = computed(() => {
	const evaluation = details.value.deliveryEvaluation
	if (!details.value.isDeliveryEvaluation || !evaluation) return ''
	const labels = evaluation.evaluationLabels || []
	const content = evaluation.content || ''
	return [...labels, ...(content ? [content] : [])].map((t) => `"${t}"`).join(' ')
})

const evaluatedImageClass = computed(() => {
	const type = details.value.deliveryEvaluation?.satisfactionType
	return type === 'DISSATISFIED' ? 'evaluated-inconsistent' : 'evaluated-consistent'
})

// ================================================================
// 提交校验 (普通模式严格 / 扫码模式宽松)
// ================================================================
const canSubmit = computed(() => {
	// 扫码模式: satisfied 选中 + 选了标签 或 有写评价
	if (isScanMode.value) {
		if (satisfied.value === null) return false
		const anySelected = scanTagsData.value.some((t) => t.actStatus)
		if (anySelected) return true
		if (isShowTextarea.value && comprehensiveEvaluation.value.content) return true
		return false
	}

	// 普通模式: 标签必填 + 所有商品评分
	if (!isDeliveryEvaluation.value) {
		// 三方物流: 只有商品评价
		const list = details.value.productEvaluations || []
		if (!list.length) return false
		return list.every((item) => item.score > 0)
	}

	// 配送/自提
	if (!comprehensiveEvaluation.value.evaluationLabels.length) return false
	if (isShowTextarea.value && !comprehensiveEvaluation.value.content) return false
	const list = details.value.productEvaluations || []
	if (!list.length) return false
	return list.every((item) => item.score > 0)
})

// ================================================================
// 动作 —— 满意/不满意
// ================================================================
const satisfiedChange = (star) => {
	if (details.value.isDeliveryEvaluation) return
	satisfied.value = star
	const matched = tagsData.value.find((item) => item.star === star)
	comprehensiveEvaluation.value.satisfactionType = matched?.desc === '满意' ? 'SATISFACTION' : 'DISSATISFIED'
	tagsActData.value = (matched?.evaluationLabelVos || []).map((item) => ({
		...item,
		actStatus: false,
	}))
}

const checkScanSatisfied = (isSatisfied) => {
	if (satisfied.value === isSatisfied) {
		satisfied.value = null
		comprehensiveEvaluation.value.satisfactionType = ''
	} else {
		satisfied.value = isSatisfied
		comprehensiveEvaluation.value.satisfactionType = isSatisfied ? 'SATISFACTION' : 'DISSATISFIED'
	}
	; (satisfied.value === true ? scanSatisfiedTags : scanDissatisfiedTags).value =
		(satisfied.value === true ? scanSatisfiedTags : scanDissatisfiedTags).value.map((item) => ({
			...item,
			actStatus: false,
		}))
}

const toggleAnonymous = () => {
	checked.value = !checked.value
}

const tagsChange = (_item, index) => {
	if (details.value.isDeliveryEvaluation) return
	if (isScanMode.value) {
		const arr = scanTagsData.value
		arr[index].actStatus = !arr[index].actStatus
	} else {
		tagsActData.value[index].actStatus = !tagsActData.value[index].actStatus
		comprehensiveEvaluation.value.evaluationLabels = tagsActData.value
			.filter((t) => t.actStatus)
			.map((t) => t.name)
	}
}

const toggleTextarea = () => {
	if (details.value.isDeliveryEvaluation) return
	isShowTextarea.value = !isShowTextarea.value
}

const starChange = (index, item) => {
	item.score = index + 1
}

const openTiming = () => {
	timingOpen.value?.setFirstRequest()
}
const timingOpen = ref(null)

const setDeliveryReq = (time) => {
	dataTime.value = time
	comprehensiveEvaluation.value.calibrationTime = time
}

// ================================================================
// 数据加载
// ================================================================
const fetchOrderDetail = async () => {
	try {
		const data = await get('/order/getOrderEvalutionByOrderCode', { orderCode: orderCode.value })
		details.value = data || {}
		dataTime.value = data?.deliveryEvaluation?.receiveTime || ''
		comprehensiveEvaluation.value.calibrationTime = dataTime.value

		// 扫码模式: 已评价直接拦截
		if (isScanMode.value && data?.isDeliveryEvaluation) {
			uni.showModal({
				title: '提示',
				content: '该订单已评价，点击确定返回首页',
				showCancel: false,
				success: () => uni.switchTab({ url: '/pages/home/index' }),
			})
			return false
		}

		return true
	} catch (e) {
		console.error('[evaluate] fetchOrderDetail error:', e)
		return false
	}
}

const fetchTags = async () => {
	try {
		const type = isScanMode.value ? 'DELIVERY' : evaluationType.value
		const data = await post('/order/findEvaluationLabelList', { evaluationType: type })
		if (isScanMode.value) {
			// 扫码模式: data[0] 满意组, data[1] 不满意组
			scanSatisfiedTags.value = (data?.[0]?.evaluationLabelVos || []).map((item) => ({ ...item, actStatus: false }))
			scanDissatisfiedTags.value = (data?.[1]?.evaluationLabelVos || []).map((item) => ({ ...item, actStatus: false }))
		} else {
			tagsData.value = data || []
			if (evaluationType.value === 'DELIVERY') {
				tagsData.value[0] && (tagsData.value[0].desc = '一致')
				tagsData.value[1] && (tagsData.value[1].desc = '不一致')
			}
			// 已评价: 初始化只读状态
			if (details.value.isDeliveryEvaluation) {
				initEvaluatedStatus()
			}
		}
	} catch (e) {
		console.error('[evaluate] fetchTags error:', e)
	}
}

const initEvaluatedStatus = () => {
	const evaluation = details.value.deliveryEvaluation
	if (!evaluation) return

	if (evaluation.evaluationLabels?.length) {
		comprehensiveEvaluation.value.evaluationLabels = evaluation.evaluationLabels
	}
	if (evaluation.content) {
		isShowTextarea.value = true
		comprehensiveEvaluation.value.content = evaluation.content
	}
	if (evaluation.satisfactionType && tagsData.value.length) {
		const targetDesc = evaluationType.value === 'DELIVERY'
			? (evaluation.satisfactionType === 'SATISFACTION' ? '一致' : '不一致')
			: (evaluation.satisfactionType === 'SATISFACTION' ? '满意' : '不满意')
		const matched = tagsData.value.find((t) => t.desc === targetDesc)
		if (matched) satisfied.value = matched.star
	}
	// 初始化标签选中态
	const matched = tagsData.value.find((t) => t.star === satisfied.value)
	tagsActData.value = (matched?.evaluationLabelVos || []).map((item) => ({
		...item,
		actStatus: comprehensiveEvaluation.value.evaluationLabels.includes(item.name),
	}))
}

// ================================================================
// 提交
// ================================================================
const submit = async () => {
	if (!canSubmit.value) return

	comprehensiveEvaluation.value.anonymousType = anonymousType.value

	// 扫码模式: 从选中标签写入 evaluationLabels
	if (isScanMode.value) {
		comprehensiveEvaluation.value.evaluationLabels = scanTagsData.value
			.filter((t) => t.actStatus)
			.map((t) => t.name)
		comprehensiveEvaluation.value.satisfactionType = satisfied.value === true ? 'SATISFACTION' : 'DISSATISFIED'
	}

	const params = {
		orderCode: orderCode.value,
		isSingleQrCode: true,
	}

	// 配送/自提/扫码 才传 comprehensiveEvaluation
	if (isDeliveryEvaluation.value || isScanMode.value) {
		params.comprehensiveEvaluation = comprehensiveEvaluation.value
		params.evaluationType = evaluationType.value
	}

	// 普通评价带商品, 扫码不带
	if (!isScanMode.value) {
		params.productEvaluations = (details.value.productEvaluations || []).map((item) => ({
			content: item.content,
			images: item.images,
			productCode: item.productCode,
			score: item.score * 10,
		}))
	}

	try {
		await post('/order/evaluate', params)
		uni.showToast({ title: '评价完成', icon: 'success' })
		setTimeout(() => uni.navigateBack(), 1500)
	} catch (e) {
		console.error('[evaluate] submit error:', e)
	}
}

// ================================================================
// 入口
// ================================================================
onLoad(async (option) => {
	orderCode.value = option.orderCode || ''
	scene.value = option.scene || ''
	const ok = await fetchOrderDetail()
	if (ok) await fetchTags()
})
</script>

<style scoped>
/* =========================== 根容器 =========================== */
.root {
	padding: 32rpx;
	padding-bottom: 180rpx;
	background-color: #F5F5F5;
}

/* =========================== 配送/门店评价 =========================== */
.riderstore {
	padding: 0 32rpx 32rpx;
	border-radius: 12rpx;
	background: #FFF;
	overflow: hidden;
}

.question {
	display: block;
	margin: 48rpx 0;
	text-align: center;
	line-height: 40rpx;
	font-size: 40rpx;
	font-weight: 700;
}

/* ---------- 骑手/门店头部 ---------- */
.riderbox {
	display: flex;
	align-items: center;
	justify-content: space-between;
	height: 80rpx;
	padding: 32rpx 0;
	box-sizing: content-box;
}

.riderbox-left {
	display: flex;
	align-items: center;
	gap: 24rpx;
}

.riderbox-left__icon {
	width: 80rpx;
	height: 80rpx;
	background-color: #f5f5f5;
	border-radius: 50%;
}

.riderbox-left-info__name {
	display: block;
	line-height: 36rpx;
	font-size: 24rpx;
	font-weight: 500;
}

.riderbox-left-info__time {
	display: flex;
	align-items: center;
	height: 36rpx;
	margin-top: 8rpx;
	font-size: 24rpx;
	color: #999;
	white-space: nowrap;
}

.riderbox-left-info__time-value {
	font-size: 24rpx;
	font-weight: 400;
	color: #010101;
}

.riderbox-right__anonymous {
	display: block;
	line-height: 36rpx;
	font-size: 24rpx;
}

.riderbox-right__calibrate {
	display: flex;
	align-items: center;
	margin-top: 6rpx;
	line-height: 36rpx;
	font-size: 24rpx;
	color: #241DC2;
}

.riderbox-right__calibrate::after {
	content: '';
	width: 36rpx;
	height: 36rpx;
	background: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/right2.png") center;
	background-size: 100% 100%;
}

/* ---------- 满意/不满意 (普通模式: 两个按钮) ---------- */
.satisfied {
	display: flex;
	justify-content: center;
	gap: 32rpx;
	margin-top: 48rpx;
}

.satisfied-child {
	position: relative;
	width: 240rpx;
}

/* 默认模式: 满意/不满意 小图标 */
.satisfied-child::before {
	content: '';
	display: block;
	width: 88rpx;
	height: 88rpx;
	margin: 0 auto 16rpx;
	background-position: center;
	background-size: cover;
}

.satisfied-child--1::before {
	background-image: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/evaluate-manyi.png");
}

.satisfied-child--2::before {
	background-image: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/evaluate-bumanyi.png");
}

/* DELIVERY 配送模式: 一致/不一致 大图标 */
.satisfied-child.delivery-mode::before {
	width: 208rpx;
	height: 138rpx;
	background-size: contain;
	background-repeat: no-repeat;
}

.satisfied-child.delivery-mode.satisfied-child--1::before {
	background-image: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/consistent.png");
}

.satisfied-child.delivery-mode.satisfied-child--2::before {
	background-image: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/inconsistent.png");
}

/* 已评价只读: 强制覆盖为配送模式大图标 */
.satisfied-child.evaluated-consistent::before {
	background-image: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/consistent.png") !important;
}

.satisfied-child.evaluated-inconsistent::before {
	background-image: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/inconsistent.png") !important;
}

.satisfied-child__label {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 240rpx;
	height: 58rpx;
	border: 2rpx solid transparent;
	font-size: 26rpx;
	background-color: #F9FAFC;
	border-radius: 8rpx;
}

.satisfied-child.active .satisfied-child__label {
	border-color: #241DC2;
	color: #241DC2;
	background-color: #EFF4FE;
}

/* ---------- 扫码模式: 一致/不一致 大图标 ---------- */
.isConsistent {
	display: flex;
	justify-content: space-around;
	gap: 32rpx;
	margin-top: 48rpx;
}

.isConsistent .inconsistent,
.isConsistent .consistent {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
}

.isConsistent .consistent-icon,
.isConsistent .inconsistent-icon {
	width: 280rpx;
	height: 190rpx;
}

.isConsistent .inconsistent-button,
.isConsistent .consistent-button {
	width: 280rpx;
	height: 56rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	border: 2rpx solid transparent;
	border-radius: 8rpx;
	font-size: 26rpx;
	color: #757575;
	background-color: #F6F6F6;
}

.isConsistent .active .inconsistent-button,
.isConsistent .active .consistent-button {
	border-color: #241DC2;
	color: #241DC2;
	background-color: #EFF4FE;
}

/* ---------- 自提: 请选择原因 ---------- */
.cause {
	color: #111;
	font-size: 24rpx;
	text-align: center;
	margin-top: 16rpx;
}

/* ---------- 匿名评价 ---------- */
.radio {
	margin: 60rpx auto 0;
	display: flex;
	justify-content: center;
}

.radio__text {
	color: #111;
	font-size: 24rpx;
	padding-right: 8rpx;
}

.radio__icon {
	width: 32rpx;
	height: 32rpx;
}

/* ---------- 评价标签 ---------- */
.tags {
	display: flex;
	flex-wrap: wrap;
	gap: 16rpx;
	margin-top: 48rpx;
}

.tags-item {
	display: flex;
	align-items: center;
	justify-content: center;
	height: 56rpx;
	border: 1rpx solid transparent;
	padding: 0 32rpx;
	border-radius: 8rpx;
	font-size: 24rpx;
	color: #757575;
	background-color: #F6F6F6;
}

.tags-item.tagsActive {
	border-color: #241DC2;
	color: #241DC2;
	background-color: #EFF4FE;
}

/* 已评价标签只读 */
.rated-tags {
	text-align: center;
	padding-top: 30rpx;
	color: #241DC2;
}

/* ---------- 文本框 ---------- */
.textareabox {
	position: relative;
	height: 176rpx;
	margin-top: 24rpx;
	border-radius: 8rpx;
	background-color: #f5f5f5;
}

.textarea-input {
	width: 100%;
	height: 100%;
	padding: 24rpx 24rpx 58rpx;
	font-size: 24rpx;
}

.textareabox__count {
	position: absolute;
	right: 24rpx;
	bottom: 22rpx;
	line-height: 36rpx;
	font-size: 24rpx;
	color: #999;
}

/* =========================== 商品评价 =========================== */
.goods {
	padding: 32rpx;
	margin-top: 32rpx;
	background: #FFF;
	border-radius: 12rpx;
	overflow: hidden;
}

.goods-title {
	line-height: 42rpx;
	font-size: 28rpx;
	font-weight: 500;
	color: #111;
}

/* 商品卡片 */
.product-child {
	margin-top: 32rpx;
	border-top: 2rpx solid #f5f5f5;
}

.product-child__info {
	display: flex;
	margin: 32rpx 0;
}

.product-child__logo {
	width: 144rpx;
	height: 144rpx;
}

.product-child__name {
	color: #111;
	font-size: 24rpx;
	font-weight: 500;
	display: inline-block;
	line-height: 36rpx;
	padding-left: 16rpx;
}

.product-child__scorebox {
	display: flex;
}

.product-child__scorebox-label {
	line-height: 48rpx;
	font-size: 28rpx;
	font-weight: 500;
	color: #111;
}

.product-child__starlist {
	display: flex;
	align-items: center;
	justify-content: space-between;
	width: 288rpx;
	margin-left: 16rpx;
	margin-bottom: 32rpx;
}

.product-child__star {
	width: 40rpx;
	height: 40rpx;
	background: #E8E8E8;
	border-radius: 6rpx;
	transform: rotate(45deg);
}

.product-child__star.activeStar {
	background: #FFD01C;
}

.product-child .textareabox {
	margin-top: 0;
}

.product-child__uploadbox {
	margin-top: 36rpx;
}
</style>
