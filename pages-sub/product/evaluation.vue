<template>
	<view class="flex-root">
		<custom-navbar title="用户评价" />
		<view class="tabs">
			<view v-for="tab in tabList" :key="tab.key" :class="{ 'tab-btn--active': evaluationLevel === tab.key }"
				class="tab-btn" @click="changeTabs(tab.key)">
				{{ tab.label }}({{ tab.count }})
			</view>
		</view>

		<scroll-view scroll-y type="list" class="page-scroll" @scrolltolower="loadMore" @refresherrefresh="onRefresh"
			refresher-enabled :refresher-triggered="refreshing">
			<view class="ev-list">
				<view v-for="(item, idx) in evaluateList" :key="item.id ?? idx" class="ev-card" list-item>
					<view class="ev-head">
						<view class="ev-user">
							<image class="ev-avatar" :src="imgPrefix + item.userLogo" mode="aspectFill" lazy-load />
							<text class="ev-name">{{ item.userName }}</text>
						</view>
						<view class="ev-score">
							<text class="ev-score__num">{{ item.score }}</text>
							<view class="ev-stars">
								<view v-for="s in 5" :key="s" class="ev-star">
									<image class="ev-star__img"
										:src="s - 1 < Math.round(Number(item.score)) ? STAR_ON : STAR_OFF"
										mode="aspectFit" />
								</view>
							</view>
						</view>
					</view>

					<text class="ev-content">{{ item.content }}</text>

					<view v-if="item.imageList?.length" class="ev-img-list">
						<view v-for="(image, imageIndex) in item.imageList" :key="imageIndex" class="ev-img-box">
							<image class="ev-img" :src="image" mode="aspectFill" lazy-load
								@click="previewImage(item.imageList, imageIndex)" />
						</view>
					</view>
				</view>

				<view v-if="!evaluateList.length && !loading" class="ev-empty">暂无评价</view>
			</view>
		</scroll-view>
	</view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { getEvaluationByProduct } from '@/api/order'
import { onLoad } from '@dcloudio/uni-app'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX

const STAR_OFF = imgPrefix + 'wxa4.0/other/evaluate-star.png'
const STAR_ON = imgPrefix + 'wxa4.0/other/evaluate-star-checked.png'

const productCode = ref('')
const evaluationLevel = ref('TOTAL')
const loading = ref(false)
const refreshing = ref(false)
const evaluate = ref({})
const evaluateList = ref([])
const pager = ref({ page: 0, pageSize: 10 })

const tabList = computed(() => [
	{ key: 'TOTAL', label: '全部', count: evaluate.value.totalCount ?? 0 },
	{ key: 'IMAGE', label: '有图', count: evaluate.value.imageCount ?? 0 },
	{ key: 'NEGATIVE', label: '最新', count: evaluate.value.reputablyCount ?? 0 },
])

onLoad((option) => {
	productCode.value = option.productCode
	fetchList()
})

const fetchList = async (append = false) => {
	if (loading.value) return
	loading.value = true
	try {
		const res = await getEvaluationByProduct({
			evaluationLevel: evaluationLevel.value,
			page: pager.value.page,
			pageSize: pager.value.pageSize,
			productCode: productCode.value,
		})
		evaluate.value = res
		const list = (res.evaluations?.content || []).map(transformItem)
		evaluateList.value = append && list.length
			? [...evaluateList.value, ...list]
			: list
		// 成功后才推进 page，防止请求失败跳页
		if (append) pager.value.page += 1
	} finally {
		loading.value = false
		if (refreshing.value) refreshing.value = false
	}
}

const transformItem = (item) => ({
	...item,
	score: formatScore(item.score),
	imageList: item.images ? item.images.split(',').map((s) => imgPrefix + s) : null,
})

const formatScore = (num) => {
	if (typeof num !== 'number' || isNaN(num)) return num
	const v = num / 10
	return v % 1 === 0 ? v.toFixed(1) : v.toString()
}

const hasMore = () => pager.value.page + 1 < (evaluate.value.evaluations?.totalPage ?? 0)

const loadMore = () => {
	if (!loading.value && hasMore()) fetchList(true)
}

const onRefresh = () => {
	refreshing.value = true
	pager.value.page = 0
	fetchList()
}

const changeTabs = (key) => {
	if (key === evaluationLevel.value) return
	evaluationLevel.value = key
	pager.value.page = 0
	fetchList()
}

const previewImage = (urls, current) => {
	uni.previewImage({ urls, current: urls[current] })
}
</script>

<style scoped>
/* ========== Skyline 页面骨架 ========== */
.flex-root {
	display: flex;
	flex-direction: column;
	height: 100%;
	background-color: #F5F5F5;
}

.page-scroll {
	flex: 1;
	min-height: 0;
	overflow: auto;
}

/* ========== Tab 胶囊按钮 ========== */
.tabs {
	display: flex;
	align-items: center;
	padding: 32rpx 32rpx 16rpx;
	background-color: #F5F5F5;
	gap: 24rpx;
}

.tab-btn {
	height: 48rpx;
	padding: 0 24rpx;
	font-size: 20rpx;
	font-weight: 500;
	color: #999;
	background-color: #F5F5F5;
	border: 2rpx solid #999;
	border-radius: 48rpx;
	display: flex;
	align-items: center;
}

.tab-btn--active {
	border-color: #241DC2;
	font-weight: 700;
	color: #241DC2;
}

/* ========== 列表容器 ========== */
.ev-list {
	padding: 0 32rpx 32rpx;
}

.ev-card {
	padding: 32rpx;
	background-color: #fff;
	border-radius: 12rpx;
	margin-bottom: 32rpx;
}

/* ========== 头部 ========== */
.ev-head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	height: 64rpx;
}

.ev-user {
	display: flex;
	align-items: center;
	gap: 16rpx;
}

.ev-avatar {
	width: 64rpx;
	height: 64rpx;
	background-color: #f5f5f5;
	border-radius: 50%;
}

.ev-name {
	font-size: 24rpx;
	font-weight: 500;
}

.ev-score {
	display: flex;
	align-items: center;
	gap: 8rpx;
}

.ev-score__num {
	font-size: 24rpx;
	font-weight: 500;
	color: #241DC2;
}

.ev-stars {
	display: flex;
	align-items: center;
	gap: 4rpx;
}

.ev-star {
	width: 24rpx;
	height: 24rpx;
}

.ev-star__img {
	width: 100%;
	height: 100%;
}

/* ========== 内容 ========== */
.ev-content {
	display: block;
	margin-top: 16rpx;
	line-height: 36rpx;
	font-size: 24rpx;
	color: #757575;
}

/* ========== 图片列表 (padding-top 百分比占位) ========== */
.ev-img-list {
	display: flex;
	flex-wrap: wrap;
	margin-top: 32rpx;
	gap: 16rpx;
}

.ev-img-box {
	position: relative;
	width: calc((100% - 48rpx) / 4);
	padding-top: calc((100% - 48rpx) / 4);
}

.ev-img {
	position: absolute;
	top: 0;
	left: 0;
	width: 100%;
	height: 100%;
}

/* ========== 空态 ========== */
.ev-empty {
	padding: 120rpx 0;
	text-align: center;
	font-size: 28rpx;
	color: #999;
}
</style>
