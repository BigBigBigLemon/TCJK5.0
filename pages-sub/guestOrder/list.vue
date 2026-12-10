<template>
	<page-meta :page-style="'overflow:' + (showProtocol ? 'hidden' : 'visible')" />
	<view class="flex-root">
		<!-- 自定义导航栏 (fixed + placeholder 在 flex 流中) -->
		<custom-navbar title="客留订单" />

		<!-- tabs 切换 (flex 流中固定高度区, 不滚动) -->
		<scroll-view class="go-tabs" scroll-x :show-scrollbar="false">
			<view v-for="item in orderType" :key="item.type"
				:class="{ 'go-tab--active': tabsActive === item.type }" class="go-tab"
				@click="changeTab(item.type)">
				{{ item.name }}
			</view>
		</scroll-view>

		<!-- 可滚动主体区域 -->
		<scroll-view scroll-y type="list" class="page-scroll">
			<!-- 客留列表 -->
			<view v-if="store.list.length" class="go-list">
				<view v-for="item in store.list" :key="item.guestOrderCode" class="go-card"
					@click="goDetail(item.guestOrderCode)">
					<view class="go-top">
						<view class="go-name">{{ item.depotName }}</view>
						<view :class="{ 'go-state--warn': item.state === 'WAIT_CONFIRM' }" class="go-state">
							{{ item.stateStr }}
						</view>
					</view>
					<view class="go-code">客留单号: {{ item.guestOrderCode }}</view>
					<view class="go-images">
						<image v-for="(img, i) in item.guestOrderItems" :key="i"
							class="go-img" :src="img.logo ? imgPrefix + img.logo : goFallbackImg" mode="aspectFill" />
						<view class="go-remaining">剩余{{ getRemaining(item.guestOrderItems) }}件</view>
					</view>
					<view v-if="item.buttons?.length" class="go-actions">
						<view v-for="btn in item.buttons" :key="btn.action"
							:class="{ 'go-btn--primary': btn.action === 'confirm' }" class="go-btn"
							@click.stop="handleAction(btn.action, item.guestOrderCode)">
							{{ btn.title }}
						</view>
					</view>
				</view>
			</view>
			<view class="empty-center" v-else>
				<empty-data img-url="wxa4.0/noData3.png" text="暂无客留订单" />
			</view>
		</scroll-view>

		<!-- 客留明细入口 (fixed 相对视口, Skyline 下 flex-root 不是 fixed 祖先) -->
		<view class="go-entry" @click="goOverview">
			<image class="go-entry__icon" src="/static/images/other/icon-keliu.png" />
			<text class="go-entry__txt">客留明细</text>
		</view>
	</view>

	<!-- 客留协议 -->
	<half-sheet :show="showProtocol" :show-close="false" :mask-click="false" title="客留服务协议">
		<scroll-view scroll-y class="go-protocol-list">
			<view v-for="(line, i) in store.guestProtocols" :key="i" class="go-protocol-item">{{ i + 1 }}.
				{{ line }}</view>
		</scroll-view>
		<view class="go-protocol-btns">
			<view class="go-protocol-btn go-protocol-btn--ghost" @click="handleQuit">不同意并退出</view>
			<view class="go-protocol-btn go-protocol-btn--primary" @click="handleAgree">同意并进入</view>
		</view>
	</half-sheet>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useGuestOrderStore } from '@/store'

const store = useGuestOrderStore()
const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const goFallbackImg = imgPrefix + 'wxa4.0/other/goods-default.png'

const orderType = [
	{ type: 'ALL', name: '全部客留' },
	{ type: 'WAIT_CONFIRM', name: '未确认' },
	{ type: 'WAIT_PICKUP', name: '未提货' },
	{ type: 'ALREADY_PICKUP', name: '已提货' },
	{ type: 'CANCELED', name: '已取消' },
]

const tabsActive = ref('ALL')
const showProtocol = ref(false)

onLoad(async () => {
	await store.fetchProtocol()
	if (!store.isAgree) {
		showProtocol.value = true
	} else {
		await store.fetchList()
	}
})

const getRemaining = (items) => {
	if (!items?.length) return 0
	return items.reduce((sum, i) => sum + (i.remainQuantity || 0), 0)
}

const changeTab = async (type) => {
	tabsActive.value = type
	await store.fetchList({ page: 0, size: 10, view: type })
}

const goDetail = (code) => uni.navigateTo({ url: `/pages-sub/guestOrder/detail?guestOrderCode=${code}` })
const goOverview = () => uni.navigateTo({ url: '/pages-sub/guestOrder/overview' })

const handleAction = async (action, code) => {
	if (action === 'apply_pickup') {
		uni.navigateTo({ url: `/pages-sub/guestOrder/apply?guestOrderCode=${code}` })
	} else if (action === 'cancel') {
		const { confirm } = await new Promise((resolve) => {
			uni.showModal({ title: '确定要取消客留申请吗?', success: resolve })
		})
		if (confirm) {
			await store.confirmOrder({ guestOrderCode: code, guestOrderStateTypes: 'CANCELED' })
			await store.fetchList({ page: 0, size: 10, view: tabsActive.value })
		}
	} else if (action === 'confirm') {
		await store.confirmOrder({ guestOrderCode: code, guestOrderStateTypes: 'CONFIRM' })
		uni.showToast({ title: '已确认', icon: 'none' })
		await store.fetchList({ page: 0, size: 10, view: tabsActive.value })
	}
}

const handleQuit = () => uni.navigateBack()
const handleAgree = async () => {
	showProtocol.value = false
	await store.agreeProtocol()
	await store.fetchList()
}
</script>

<style scoped>
/* ========== 根容器: flex-root 全局已定义 ========== */

/* ========== tabs (flex 流中固定高度区, 不再 fixed 定位) ========== */
.go-tabs {
	width: 100%;
	height: 86rpx;
	padding: 0 12rpx;
	background-color: #fff;
	box-shadow: 0rpx 10rpx 40rpx 0rpx rgba(31, 40, 51, 0.05);
	white-space: nowrap;
	gap: 10rpx;
	display: flex;
	align-items: center;
}

.go-tab {
	display: inline-block;
	width: 160rpx;
	text-align: center;
	line-height: 86rpx;
	position: relative;
	font-size: 26rpx;
}

.go-tab--active {
	font-weight: 700;
	color: #241DC2;
}

/* ========== 列表 ========== */
.go-list {
	padding: 30rpx 30rpx 180rpx;
	background-color: #F5F5F5;
}

.go-card {
	position: relative;
	border-radius: 12rpx;
	padding: 30rpx 30rpx 20rpx;
	margin-bottom: 26rpx;
	background-color: #fff;
	box-shadow: 0rpx 0rpx 40rpx 0rpx rgba(10, 10, 10, 0.05);
}

.go-top {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 20rpx;
}

.go-name {
	font-weight: 700;
	color: #111;
}

.go-state {
	font-size: 26rpx;
	color: #999;
}

.go-state--warn {
	color: #FF581B;
}

.go-code {
	font-size: 26rpx;
	color: #999;
	margin-bottom: 20rpx;
}

.go-images {
	display: flex;
	gap: 20rpx;
	position: relative;
	height: 144rpx;
}

.go-img {
	width: 144rpx;
	height: 144rpx;
	border: 1rpx solid #efefef;
	border-radius: 12rpx;
	flex-shrink: 0;
}

.go-remaining {
	position: absolute;
	right: 0;
	top: 0;
	height: 144rpx;
	line-height: 144rpx;
	font-size: 24rpx;
	color: #999;
	padding-left: 60rpx;
	background: linear-gradient(to right, #FFFFFF00 0%, #FFFFFFFF 30%, #FFFFFFFF 100%);
}

/* ========== 按钮 ========== */
.go-actions {
	display: flex;
	justify-content: flex-end;
	gap: 20rpx;
	height: 90rpx;
	align-items: center;
}

.go-btn {
	font-size: 24rpx;
	font-weight: 700;
	color: #241DC2;
	width: 144rpx;
	height: 64rpx;
	line-height: 62rpx;
	text-align: center;
	border: 1px solid #241DC2;
	border-radius: 32rpx;
}

.go-btn--primary {
	color: #fff;
	border-radius: 32rpx 32rpx 8rpx 32rpx;
	background-color: #241DC2;
}

/* ========== 明细入口 (fixed 相对视口) ========== */
.go-entry {
	display: flex;
	flex-direction: column;
	justify-content: center;
	align-items: center;
	position: fixed;
	right: 50rpx;
	bottom: 120rpx;
	width: 100rpx;
	height: 120rpx;
	background: #FFFFFF;
	box-shadow: 0rpx 0rpx 26rpx 0rpx rgba(0, 0, 0, 0.2);
	border-radius: 12rpx;
}

.go-entry__icon {
	width: 50rpx;
	height: 50rpx;
}

.go-entry__txt {
	margin-top: 16rpx;
	font-size: 20rpx;
}

/* ========== 协议弹窗 ========== */
.go-protocol-list {
	max-height: 1000rpx;
}

.go-protocol-item {
	padding: 10rpx;
	margin-bottom: 20rpx;
	line-height: 40rpx;
}

.go-protocol-btns {
	display: flex;
	justify-content: space-around;
	padding: 20rpx 40rpx 40rpx;
	box-shadow: 0rpx -10rpx 50rpx 0rpx rgba(31, 40, 51, 0.05);
}

.go-protocol-btn {
	width: 280rpx;
	height: 88rpx;
	line-height: 84rpx;
	text-align: center;
	border-radius: 44rpx;
	border: 1px solid #241DC2;
	font-size: 28rpx;
}

.go-protocol-btn--ghost {
	color: #241DC2;
}

.go-protocol-btn--primary {
	color: #fff;
	background-color: #241DC2;
}
</style>
