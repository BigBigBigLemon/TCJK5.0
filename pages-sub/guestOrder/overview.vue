<template>
	<view class="flex-root">
		<!-- 自定义导航栏 -->
		<custom-navbar title="客留明细" />

		<!-- 筛选栏 (flex 流中固定高度区, 不滚动) -->
		<view class="ov-filter">
			<view :class="{ 'ov-filter--active': filter.depotCode }" class="ov-filter-item" @click="openFilter('depot')">
				{{ filter.depotName }}
				<view class="ov-filter-caret" />
			</view>
			<view :class="{ 'ov-filter--active': filter.productCode }" class="ov-filter-item" @click="openFilter('goods')">
				{{ filter.productName }}
				<view class="ov-filter-caret" />
			</view>
		</view>

		<!-- 可滚动主体区域 -->
		<scroll-view scroll-y type="list" class="page-scroll">
			<!-- 明细列表 -->
			<view v-if="store.overview.length" class="ov-list">
				<view v-for="item in store.overview" :key="item.orderCode" class="ov-card">
					<view class="ov-top">
						<text class="ov-top__depot">{{ item.depotName }}</text>
						<text class="ov-top__qty">{{ stayDict[item.guestStayType] }}: {{ item.quantity }}</text>
					</view>
					<view class="ov-body">
						<image class="ov-body__img"
							:src="item.logo ? imgPrefix + item.logo : goFallbackImg" mode="aspectFill" />
						<view class="ov-body__info">
							<view class="ov-body__title">{{ item.productName }}</view>
							<view class="ov-body__meta">
								<text>{{ stayDict[item.guestStayType] }}单号: {{ item.orderCode }}</text>
								<text>申请日期: {{ item.createTimestamp }}</text>
							</view>
						</view>
					</view>
				</view>
			</view>
			<view class="empty-center" v-else>
				<empty-data text="暂无明细记录" />
			</view>
		</scroll-view>
	</view>

	<!-- 筛选弹窗 -->
	<half-sheet :show="showFilter" :show-close="false" title="选择" @update:show="showFilter = $event">
		<view v-if="filterType === 'depot'" class="ov-filter-list">
			<view v-for="item in store.depotRespVos" :key="item.depotCode" class="ov-filter-row"
				@click="chooseFilter(item, 'depot')">{{ item.depotName }}</view>
		</view>
		<view v-if="filterType === 'goods'" class="ov-filter-list">
			<view v-for="item in store.productRespVos" :key="item.productCode" class="ov-filter-row"
				@click="chooseFilter(item, 'product')">{{ item.productName }}</view>
		</view>
		<view class="ov-filter-close" @click="showFilter = false">关闭</view>
	</half-sheet>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { onMounted } from 'vue'
import { useGuestOrderStore } from '@/store'

const store = useGuestOrderStore()
const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const goFallbackImg = imgPrefix + 'wxa4.0/other/goods-default.png'

const stayDict = { PICK_UP: '提货', GUEST_STAY: '客留' }

const filter = reactive({
	depotName: '全部门店',
	depotCode: '',
	productName: '全部商品',
	productCode: '',
})

const filterType = ref('')
const showFilter = ref(false)

onMounted(async () => {
	await store.fetchDepotAndProduct()
	await store.fetchOverview()
})

const openFilter = (type) => {
	filterType.value = type
	showFilter.value = true
}

const chooseFilter = async (item, type) => {
	filter[type + 'Name'] = item[type + 'Name']
	filter[type + 'Code'] = item[type + 'Code']
	await store.fetchOverview({ depotCode: filter.depotCode, productCode: filter.productCode })
	showFilter.value = false
}
</script>

<style scoped>
/* ========== 筛选栏 (flex 流中固定高度区) ========== */
.ov-filter {
	display: flex;
	gap: 16rpx;
	padding: 20rpx 32rpx;
	background-color: #fff;
}

.ov-filter-item {
	flex: 1;
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 8rpx;
	height: 70rpx;
	font-size: 24rpx;
	color: #757575;
	background-color: #F5F5F5;
	border-radius: 8rpx;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.ov-filter--active {
	color: #241DC2;
	background-color: #EFF4FE;
}

.ov-filter-caret {
	width: 0;
	height: 0;
	border-width: 8rpx;
	border-style: solid;
	border-color: #ccc transparent transparent transparent;
}

.ov-filter--active .ov-filter-caret {
	border-color: transparent transparent #241DC2 transparent;
}

/* ========== 筛选弹窗 ========== */
.ov-filter-list {
	padding: 0 40rpx;
}

.ov-filter-row {
	padding: 34rpx 0;
	border-bottom: 1rpx solid #efefef;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	font-size: 28rpx;
}

.ov-filter-close {
	padding: 40rpx;
	text-align: center;
	color: #241DC2;
	font-size: 28rpx;
}

/* ========== 列表 ========== */
.ov-list {
	margin: 20rpx 30rpx;
	background-color: #fff;
	border-radius: 20rpx;
	padding: 20rpx;
}

.ov-card {
	padding: 26rpx 0;
	margin: 0 20rpx;
	border-bottom: 1rpx solid #ddd;
}

.ov-card:last-child {
	border-bottom: none;
}

.ov-top {
	display: flex;
	justify-content: space-between;
	font-size: 28rpx;
	padding: 10rpx 0;
}

.ov-top__depot {
	font-weight: 600;
}

.ov-top__qty {
	font-size: 26rpx;
	color: #999;
}

.ov-body {
	display: flex;
	flex-direction: row;
	gap: 20rpx;
}

.ov-body__img {
	width: 180rpx;
	height: 180rpx;
	border-radius: 12rpx;
	flex-shrink: 0;
}

.ov-body__info {
	flex: 1;
	display: flex;
	flex-direction: column;
	justify-content: space-between;
	padding: 10rpx 0;
}

.ov-body__title {
	font-size: 26rpx;
	line-height: 40rpx;
	font-weight: 600;
}

.ov-body__meta {
	display: flex;
	flex-direction: column;
	font-size: 24rpx;
	gap: 12rpx;
	color: #999;
}
</style>
