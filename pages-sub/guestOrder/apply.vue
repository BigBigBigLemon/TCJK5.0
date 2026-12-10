<template>
	<view class="flex-root">
		<!-- 自定义导航栏 -->
		<custom-navbar title="申请提货" />

		<!-- 可滚动主体区域 -->
		<scroll-view scroll-y type="list" class="page-scroll">
			<view class="pa-content">
				<!-- 配送方式切换 -->
				<view class="pa-tabs">
					<view :class="{ 'pa-tab--left': delivery === 'waisong', 'pa-tab--right': delivery === 'ziqu' }" class="pa-tabs__bg" />
					<view v-for="item in tabList" :key="item.type"
						:class="{ 'pa-tab--active': delivery === item.type }" class="pa-tab"
						@click="switchType(item.type)">
						{{ item.label }}
					</view>
				</view>

				<!-- 信息区域 -->
				<view class="pa-info">
					<!-- 外送 -->
					<view v-if="delivery === 'waisong'" class="pa-userbox">
						<view class="pa-userbox__top" @click="changeAddress">
							<text v-if="consignee.consigneeAddress" class="pa-addr">{{ consignee.consigneeAddress }}</text>
							<text v-else class="pa-addr--empty">请选择收货地址</text>
							<uni-icons type="right" size="18" color="#999" />
						</view>
						<view class="pa-userbox__bottom">
							<text v-if="consignee.consigneeName">{{ consignee.consigneeName }}</text>
							<text v-if="consignee.consigneeMobile">{{ consignee.consigneeMobile }}</text>
						</view>
					</view>
					<!-- 自提 -->
					<view v-if="delivery === 'ziqu'" class="pa-userbox">
						<view class="pa-userbox__top">{{ store.pickupInfo.depotServiceTitle }}</view>
						<view class="pa-userbox__bottom">
							<text class="pa-tel-label">手机号: </text>
							<input :value="mobile" class="pa-tel-input" type="number" maxlength="11" @input="onTelInput"
								@blur="verifyTel" />
						</view>
					</view>

					<!-- 时间 -->
					<view class="pa-timebox">
						<text class="pa-timebox__label">{{ delivery === 'ziqu' ? '自取' : '送达' }}时间</text>
						<!-- TODO: DeliverTime 组件待补充，暂时用 picker 占位 -->
						<picker mode="date" class="pa-timebox__picker" @change="onPickupTimeChange">
							<view>{{ pickupTime || '请选择时间' }}</view>
						</picker>
					</view>
				</view>

				<!-- 商品列表 -->
				<view class="pa-goods">
					<view class="pa-goods__depot">{{ store.pickupInfo.depotServiceTitle }}</view>
					<view v-for="item in store.pickupInfo.items" :key="item.productCode" class="pa-goods-item">
						<image class="pa-goods-item__img"
							:src="item.logo ? imgPrefix + item.logo : goFallbackImg" mode="aspectFill" />
						<view class="pa-goods-item__info">
							<view class="pa-goods-item__name">{{ item.productName }}</view>
							<view class="pa-goods-item__bottom">
								<text class="pa-goods-item__surplus">客留: {{ item.quantity }}</text>
								<uni-number-box class="pa-goods-item__amount" value="0" :min="0" :max="item.quantity"
									@change="onAmountChange($event, item)" />
							</view>
						</view>
					</view>
				</view>

				<!-- 备注 -->
				<view class="pa-remark">
					<text class="pa-remark__label">备注</text>
					<input class="pa-remark__input" v-model="remark" maxlength="20" placeholder="添加备注" />
				</view>
			</view>
		</scroll-view>

		<!-- 底部按钮 (fixed 相对视口, Skyline 下 flex-root 不是 fixed 祖先) -->
		<view class="pa-footer">
			<view class="pa-footer__btn" @click="handleSubmit">申请提货</view>
		</view>
	</view>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { onLoad, onShow, onUnload } from '@dcloudio/uni-app'
import { useGuestOrderStore } from '@/store'

const store = useGuestOrderStore()
const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const goFallbackImg = imgPrefix + 'wxa4.0/other/goods-default.png'

const tabList = [
	{ type: 'waisong', label: '配送上门' },
	{ type: 'ziqu', label: '门店自提' },
]

const delivery = ref('waisong')
const guestOrderCode = ref('')
const mobile = ref('')
const remark = ref('')
const pickupTime = ref('')
const phoneVerify = ref(true)
const pickUpItems = ref([])
const deliveryReq = ref({})

const consignee = reactive({
	consigneeId: null,
	consigneeMobile: null,
	consigneeName: null,
	consigneeAddress: null,
})

onLoad(async (option) => {
	guestOrderCode.value = option.guestOrderCode
	await store.firstSettle({ guestOrderCode: guestOrderCode.value })
	try {
		const userInfo = uni.getStorageSync('userInfo')
		if (userInfo?.mobile) mobile.value = userInfo.mobile
	} catch (_) {}
})

onShow(() => {
	const addr = store.guestAddress
	if (addr?.id) {
		consignee.consigneeId = addr.id
		consignee.consigneeMobile = addr.mobile
		consignee.consigneeName = addr.consigneeName
		consignee.consigneeAddress = addr.addressName_format
	}
})

onUnload(() => {
	store.clearGuestAddress()
	Object.assign(consignee, {
		consigneeId: null,
		consigneeMobile: null,
		consigneeName: null,
		consigneeAddress: null,
	})
})

const switchType = (type) => {
	if (delivery.value === type) return
	delivery.value = type
}

const onTelInput = (e) => {
	phoneVerify.value = /^1[3-9]\d{9}$/.test(e.detail.value)
	mobile.value = e.detail.value
}

const verifyTel = () => {
	if (!phoneVerify.value) uni.showToast({ title: '请填写正确手机号', icon: 'none' })
}

const onPickupTimeChange = (e) => {
	pickupTime.value = e.detail.value
}

const onAmountChange = (val, item) => {
	const idx = pickUpItems.value.findIndex((p) => p.productCode === item.productCode)
	if (val > 0) {
		if (idx >= 0) {
			pickUpItems.value[idx].quantity = val
		} else {
			pickUpItems.value.push({
				productCode: item.productCode,
				productId: item.productId,
				quantity: val,
				scale: item.scale,
				unitName: item.unitName,
			})
		}
	} else if (idx >= 0) {
		pickUpItems.value.splice(idx, 1)
	}
}

const changeAddress = () => {
	uni.navigateTo({ url: '/pages-sub/address/index' })
	store.setGuestDepot({
		depotCode: store.pickupInfo.depot.depotCode,
		lat: store.pickupInfo.depot.depotLatitude,
		lon: store.pickupInfo.depot.depotLongitude,
	})
}

const handleSubmit = async () => {
	if (delivery.value === 'waisong' && !consignee.consigneeId) {
		uni.showToast({ title: '请选择收货地址', icon: 'none' })
		return
	}
	if (delivery.value === 'ziqu' && !phoneVerify.value) {
		uni.showToast({ title: '请填写正确手机号', icon: 'none' })
		return
	}
	if (!pickUpItems.value.length) {
		uni.showToast({ title: '请选择提货商品', icon: 'none' })
		return
	}

	const isStore = delivery.value === 'waisong'
	deliveryReq.value = isStore
		? {
				deliverType: 'STORE_TRANSPORT',
				reserveTime: pickupTime.value,
			}
		: {
				deliverType: 'USER_TRANSPORT',
				selectedFetchTime: pickupTime.value,
			}

	await store.createOrder({
		consigneeMobile: mobile.value,
		depot: { depotCode: store.pickupInfo.depot.depotCode },
		deliveryReq: deliveryReq.value,
		guestOrderCode: guestOrderCode.value,
		userRemark: remark.value,
		items: pickUpItems.value,
		...consignee,
	})
	const pickupOrderCode = store.createResult.pickupOrderCode
	uni.redirectTo({
		url: `/pages-sub/guestOrder/success?pickupOrderCode=${pickupOrderCode}&guestOrderCode=${guestOrderCode.value}`,
	})
}
</script>

<style scoped>
/* ========== 可滚动内容 ========== */
.pa-content {
	padding: 30rpx;
	padding-bottom: 160rpx;
	background-color: #f5f5f5;
}

/* ========== tab ========== */
.pa-tabs {
	position: relative;
	display: flex;
	border-radius: 38rpx 38rpx 0 0;
	overflow: hidden;
	background-color: #F5F5F5;
	height: 100rpx;
	margin-bottom: -1rpx;
}

.pa-tabs__bg {
	position: absolute;
	top: 0;
	width: 50%;
	height: 100%;
	background: linear-gradient(to bottom, #fff, #fff);
	border-radius: 38rpx 38rpx 0 0;
	transition: transform 0.3s ease;
	z-index: 1;
}

.pa-tab--left {
	left: 0;
	transform: translateX(0);
}

.pa-tab--right {
	left: 50%;
	transform: translateX(0);
}

.pa-tab {
	flex: 1;
	display: flex;
	align-items: center;
	justify-content: center;
	height: 100rpx;
	position: relative;
	z-index: 2;
	font-size: 28rpx;
	color: #575757;
	font-weight: 500;
	transition: all 0.3s ease;
}

.pa-tab--active {
	color: #241DC2;
	font-weight: 700;
}

/* ========== 信息区 ========== */
.pa-info {
	padding: 30rpx;
	background-color: #fff;
	border-radius: 20rpx 20rpx 0 0;
	margin-bottom: 30rpx;
}

.pa-userbox {
	min-height: 100rpx;
}

.pa-userbox__top {
	display: flex;
	align-items: center;
	justify-content: space-between;
	font-size: 30rpx;
	font-weight: 700;
	margin-bottom: 20rpx;
}

.pa-addr--empty {
	font-weight: 400;
	color: #999;
}

.pa-userbox__bottom {
	display: flex;
	align-items: center;
	color: #999;
	font-size: 26rpx;
	gap: 10rpx;
}

.pa-tel-label {
	color: #999;
}

.pa-tel-input {
	flex: 1;
	font-size: 26rpx;
	color: #666;
}

.pa-timebox {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-top: 32rpx;
}

.pa-timebox__label {
	font-size: 28rpx;
	color: #757575;
}

.pa-timebox__picker {
	flex: 1;
	text-align: right;
	font-size: 28rpx;
	color: #241DC2;
}

/* ========== 商品 ========== */
.pa-goods {
	border-radius: 20rpx;
	background-color: #fff;
	margin-bottom: 30rpx;
}

.pa-goods__depot {
	padding: 30rpx;
	font-weight: 600;
}

.pa-goods-item {
	display: flex;
	gap: 30rpx;
	padding: 20rpx 30rpx;
	border-top: 1rpx solid #f0f0f0;
}

.pa-goods-item__img {
	width: 160rpx;
	height: 160rpx;
	border-radius: 12rpx;
	flex-shrink: 0;
}

.pa-goods-item__info {
	flex: 1;
	display: flex;
	flex-direction: column;
	justify-content: space-between;
	padding: 10rpx 0;
}

.pa-goods-item__name {
	font-size: 26rpx;
	font-weight: 600;
	line-height: 40rpx;
}

.pa-goods-item__bottom {
	display: flex;
	justify-content: space-between;
	align-items: center;
}

.pa-goods-item__surplus {
	font-size: 26rpx;
	color: #999;
}

/* ========== 备注 ========== */
.pa-remark {
	padding: 30rpx;
	border-radius: 20rpx;
	background-color: #fff;
	display: flex;
	align-items: center;
	gap: 40rpx;
}

.pa-remark__label {
	width: 50rpx;
	font-size: 26rpx;
	font-weight: 600;
}

.pa-remark__input {
	flex: 1;
	font-size: 28rpx;
	color: #333;
	text-align: right;
}

/* ========== 底部按钮 (fixed 相对视口) ========== */
.pa-footer {
	display: flex;
	justify-content: flex-end;
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	background-color: #fff;
	padding: 20rpx 30rpx;
	box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.1);
}

.pa-footer__btn {
	width: 192rpx;
	height: 80rpx;
	line-height: 80rpx;
	text-align: center;
	border-radius: 56rpx 48rpx 12rpx 56rpx;
	font-weight: 700;
	background-color: #FFD01C;
}
</style>
