<template>
	<view class="flex-root">
		<!-- 自定义导航栏 -->
		<custom-navbar title="客留详情" />

		<!-- 可滚动主体区域 -->
		<scroll-view scroll-y type="list" class="page-scroll">
			<view class="gd-content">
				<!-- 客留状态 -->
				<view class="gd-state">
					<image class="gd-state__icon" src="/static/image/other/PART_PICKUP.png" />
					{{ store.detail.stateStr }}
				</view>

				<!-- 客留信息 -->
				<view class="gd-info">
					<view class="gd-info__row">
						<view class="gd-info__label">订单编号: </view>
						<view class="gd-info__val gd-info__val--clip">
							{{ store.detail.orderCode }}
							<view class="gd-clip" @click="clip(store.detail.orderCode)">复制</view>
						</view>
					</view>
					<view class="gd-info__row">
						<view class="gd-info__label">客留单号: </view>
						<view class="gd-info__val gd-info__val--clip">
							{{ store.detail.guestOrderCode }}
							<view class="gd-clip" @click="clip(store.detail.guestOrderCode)">复制</view>
						</view>
					</view>
					<view v-if="store.detail.guestEndTime" class="gd-info__row">
						<view class="gd-info__label">截止日期: </view>
						<view>{{ formatDate(store.detail.guestEndTime) }}</view>
					</view>
				</view>

				<!-- 客留商品详情 -->
				<view class="gd-products">
					<view class="gd-depot">
						{{ store.detail.depotName }}
						<text v-if="store.detail.depotCode" class="gd-depot__tag">
							{{ parseInt(store.detail.depotCode.slice(1), 10) }}号库
						</text>
					</view>
					<view v-for="item in store.detail.items" :key="item.productCode" class="gd-pick">
						<image class="gd-pick__img"
							:src="item.logo ? imgPrefix + item.logo : goFallbackImg" mode="aspectFill" />
						<view class="gd-pick__info">
							<view class="gd-pick__name">{{ item.productName }}</view>
							<view class="gd-pick__qty">单{{ item.unitName || '瓶' }}*{{ item.remainQuantity }}</view>
						</view>
					</view>
				</view>

				<!-- 提货状态 -->
				<view v-if="store.detail.pickupOrderRespVos?.length" class="gd-pickups">
					<view v-for="item in store.detail.pickupOrderRespVos" :key="item.pickupOrderCode"
						class="gd-pickup">
						<!-- 提货码 -->
						<view v-if="item.pickupCode && item.state === 'WAIT_PICKUP' && item.delivery?.deliverType === 'USER_TRANSPORT'"
							class="gd-barcode">
							<umi-barcode :value="item.pickupCode" format="code128" :margin="0" :background="'#FFFFFF'" :size="120" />
							<view class="gd-barcode__txt">自提码: <text class="gd-barcode__code">{{ item.pickupCode }}</text></view>
							<view class="gd-barcode__tip">凭自提码提货</view>
						</view>
						<!-- 自提门店 -->
						<view v-if="item.pickupCode && item.delivery?.deliverType === 'USER_TRANSPORT'" class="gd-pickup-depot">
							<view class="gd-pickup-depot__addr">{{ item.depot?.address || '' }}</view>
							<view class="gd-pickup-depot__mobile">{{ item.consigneeMobile || '' }}</view>
						</view>
						<!-- 配送信息 -->
						<view v-if="item.state === 'WAIT_PICKUP' && item.delivery?.deliverType === 'STORE_TRANSPORT'"
							class="gd-delivery-info">
							<view class="gd-delivery-info__time">
								预计<text class="gd-delivery-info__big">{{ getHHmm(item.delivery.expectDeliveryTimestamp) }}-{{ getHHmm(item.delivery.expectDeliveryTimestampRight) }}</text>送达
							</view>
							<view class="gd-delivery-info__addr">
								{{ item.consignee?.consigneeAddress?.replace('&&', '') || '' }}
							</view>
							<view class="gd-delivery-info__contact">
								{{ item.consignee?.consigneeName || '' }} {{ item.consignee?.consigneeMobile || '' }}
							</view>
						</view>
						<!-- 配送员 -->
						<view v-if="item.delivery?.deliveryState && item.delivery?.deliverType === 'STORE_TRANSPORT'"
							class="gd-delivery-man">
							<image class="gd-delivery-man__avatar"
								src="https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/portrait-default.png" />
							<view class="gd-delivery-man__info">
								<view>{{ item.delivery.shipMan || '' }}</view>
								<view class="gd-delivery-man__score">评分: <text class="gd-delivery-man__score-val">
									{{ ((item.delivery.shipScore || 45) / 10).toFixed(1) }}</text></view>
							</view>
							<view class="gd-delivery-man__call"
								@click="item.delivery?.shipMobile && uni.makePhoneCall({ phoneNumber: item.delivery.shipMobile })">
								联系配送员
								<image class="gd-delivery-man__tel"
									src="https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/icon-tel.png" />
							</view>
						</view>
						<!-- 商品信息 -->
						<view v-for="product in item.items" :key="product.productCode" class="gd-pickup-product">
							<image class="gd-pickup-product__img"
								:src="product.logo ? imgPrefix + product.logo : goFallbackImg" mode="aspectFill" />
							<view class="gd-pickup-product__info">
								<view class="gd-pickup-product__name">{{ product.productName }}</view>
								<view class="gd-pickup-product__qty">单{{ product.unitName || '瓶' }}*{{ product.quantity }}</view>
							</view>
						</view>
						<!-- 状态 / 编号 / 地址等 -->
						<view class="gd-line"><text class="gd-line__label">提货状态:</text><text class="gd-line__val">{{ item.stateStr }}</text></view>
						<view class="gd-line"><text class="gd-line__label">提货单号:</text><text class="gd-line__val">{{ item.pickupOrderCode }}</text></view>
						<view v-if="item.consignee" class="gd-line"><text class="gd-line__label">配送地址:</text><text class="gd-line__val">{{ item.consignee.consigneeAddress?.replace('&&', '') || '' }}</text></view>
						<view v-if="item.delivery?.expectDeliveryTime" class="gd-line"><text class="gd-line__label">提货时间:</text><text class="gd-line__val">{{ item.delivery.expectDeliveryTime }}</text></view>
						<view v-if="item.userRemark" class="gd-line"><text class="gd-line__label">买家留言:</text><text class="gd-line__val">{{ item.userRemark }}</text></view>
						<view v-if="item.cause && (item.state === 'CANCELED' || item.state === 'FAIL_PICKUP')" class="gd-line"><text class="gd-line__label">取消原因:</text><text class="gd-line__val">{{ item.cause }}</text></view>
						<view v-if="item.cancelButton" class="gd-pickup-cancel">
							<view class="gd-pickup-cancel__btn" @click="cancelPickup(item)">撤销提货</view>
						</view>
					</view>
				</view>
			</view>
		</scroll-view>

		<!-- 底部按钮 (fixed 相对视口, Skyline 下 flex-root 不是 fixed 祖先) -->
		<view v-if="store.detail.buttons?.length" class="gd-footer">
			<view v-for="btn in store.detail.buttons" :key="btn.action"
				:class="{ 'gd-footer__btn--primary': btn.action === 'confirm' }" class="gd-footer__btn"
				@click="handleBottomBtn(btn.action, store.detail.guestOrderCode)">
				{{ btn.title }}
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad, onBackPress } from '@dcloudio/uni-app'
import { useGuestOrderStore } from '@/store'

const store = useGuestOrderStore()
const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const goFallbackImg = imgPrefix + 'wxa4.0/other/goods-default.png'

const fromPage = ref('')

onLoad(async (option) => {
	if (option.guestOrderCode) {
		await store.fetchByCode({ guestOrderCode: option.guestOrderCode })
	}
	if (option.from) fromPage.value = option.from
})

onBackPress(() => {
	if (fromPage.value === 'pickupSuccess') {
		uni.redirectTo({ url: '/pages-sub/guestOrder/list' })
		return true
	}
	return false
})

const clip = (data) => uni.setClipboardData({ data })
const formatDate = (ts) => {
	const d = new Date(ts)
	return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`
}
const getHHmm = (ts) => {
	const d = new Date(ts)
	return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

const cancelPickup = (item) => {
	uni.showModal({
		title: '确定要撤销本次提货吗?',
		success: async ({ confirm }) => {
			if (!confirm) return
			await store.cancelOrder({ pickupOrderCode: item.pickupOrderCode })
			if (store.cancelResult === 'success') {
				uni.showToast({ title: '撤销成功', icon: 'none' })
			}
			await store.fetchByCode({ guestOrderCode: store.detail.guestOrderCode })
		},
	})
}

const handleBottomBtn = async (action, code) => {
	if (action === 'apply_pickup') {
		uni.navigateTo({ url: `/pages-sub/guestOrder/apply?guestOrderCode=${code}` })
	} else if (action === 'cancel') {
		const { confirm } = await new Promise((resolve) =>
			uni.showModal({ title: '确定要取消客留申请吗?', success: resolve })
		)
		if (confirm) {
			await store.confirmOrder({ guestOrderCode: code, guestOrderStateTypes: 'CANCELED' })
			uni.navigateBack()
		}
	} else if (action === 'confirm') {
		await store.confirmOrder({ guestOrderCode: code, guestOrderStateTypes: 'CONFIRM' })
		uni.showToast({ title: '已确认', icon: 'none' })
		uni.navigateBack()
	}
}
</script>

<style scoped>
/* ========== 可滚动内容 ========== */
.gd-content {
	background-color: #F5F5F5;
	padding: 30rpx 30rpx 180rpx;
	box-sizing: border-box;
}

/* ========== 状态 ========== */
.gd-state {
	background-color: #fff;
	border-radius: 20rpx;
	height: 122rpx;
	line-height: 122rpx;
	padding-left: 34rpx;
	color: #241DC2;
	font-size: 30rpx;
	font-weight: 700;
	margin-bottom: 30rpx;
}

.gd-state__icon {
	width: 60rpx;
	height: 60rpx;
	margin-right: 16rpx;
	transform: translateY(10rpx);
}

/* ========== 客留信息 ========== */
.gd-info {
	background-color: #fff;
	border-radius: 20rpx;
	padding: 20rpx 40rpx;
	margin-bottom: 30rpx;
}

.gd-info__row {
	display: flex;
	justify-content: space-between;
	align-items: center;
	height: 60rpx;
	line-height: 60rpx;
	font-size: 26rpx;
}

.gd-info__label {
	font-weight: 600;
}

.gd-info__val {
	display: flex;
	align-items: center;
	gap: 20rpx;
}

.gd-clip {
	color: #fff;
	background-color: #241DC2;
	border-radius: 16rpx 12rpx 4rpx 16rpx;
	font-size: 24rpx;
	padding: 6rpx 10rpx;
}

/* ========== 客留商品 ========== */
.gd-products {
	background-color: #fff;
	border-radius: 20rpx;
	padding: 30rpx;
	margin-bottom: 30rpx;
}

.gd-depot {
	font-weight: 600;
	padding: 20rpx 0;
}

.gd-depot__tag {
	display: inline-block;
	background-color: #FFD01C;
	border-radius: 24rpx 12rpx 2rpx 24rpx;
	font-size: 24rpx;
	font-weight: 600;
	padding: 8rpx 14rpx;
	margin-left: 20rpx;
}

.gd-pick {
	display: flex;
	gap: 20rpx;
	padding: 10rpx 0;
}

.gd-pick__img {
	width: 140rpx;
	height: 140rpx;
	border-radius: 12rpx;
	flex-shrink: 0;
}

.gd-pick__info {
	flex: 1;
	display: flex;
	flex-direction: column;
	justify-content: space-between;
	padding: 10rpx 0;
}

.gd-pick__name {
	font-weight: 600;
	line-height: 46rpx;
	font-size: 26rpx;
}

.gd-pick__qty {
	color: #999;
	font-weight: 500;
	font-size: 26rpx;
}

/* ========== 提货状态 ========== */
.gd-pickup {
	background-color: #fff;
	border-radius: 20rpx;
	padding: 30rpx;
	margin-bottom: 30rpx;
}

.gd-barcode {
	height: 240rpx;
	display: flex;
	flex-direction: column;
	justify-content: center;
	align-items: center;
	border-bottom: 4rpx dotted #ddd;
	padding-bottom: 20rpx;
	margin-bottom: 20rpx;
}

.gd-barcode__txt {
	padding: 20rpx 0;
	font-size: 26rpx;
}

.gd-barcode__code {
	color: #241DC2;
	font-size: 30rpx;
	font-weight: 600;
}

.gd-barcode__tip {
	font-size: 24rpx;
	color: #666;
}

.gd-pickup-depot {
	border-bottom: 4rpx dotted #ddd;
	padding: 20rpx;
	margin-bottom: 20rpx;
}

.gd-pickup-depot__addr {
	line-height: 50rpx;
	font-weight: 600;
	margin-bottom: 20rpx;
}

.gd-pickup-depot__mobile {
	font-size: 26rpx;
	color: #666;
}

.gd-delivery-info {
	border-bottom: 4rpx dotted #ddd;
	padding: 20rpx 0;
	margin-bottom: 20rpx;
	font-size: 26rpx;
}

.gd-delivery-info__time {
	font-weight: 600;
}

.gd-delivery-info__big {
	color: #241DC2;
	font-size: 46rpx;
	padding: 16rpx;
}

.gd-delivery-info__addr,
.gd-delivery-info__contact {
	font-weight: 500;
	color: #999;
	padding-top: 10rpx;
}

.gd-delivery-man {
	display: flex;
	align-items: center;
	border-bottom: 4rpx dotted #ddd;
	padding: 20rpx 0;
	margin-bottom: 20rpx;
}

.gd-delivery-man__avatar {
	width: 80rpx;
	height: 80rpx;
	border-radius: 50%;
}

.gd-delivery-man__info {
	flex: 1;
	padding: 6rpx 0 6rpx 20rpx;
	font-size: 26rpx;
	display: flex;
	flex-direction: column;
	gap: 6rpx;
}

.gd-delivery-man__score {
	color: #999;
}

.gd-delivery-man__score-val {
	color: #241DC2;
	font-size: 30rpx;
	font-weight: 700;
	margin-left: 14rpx;
}

.gd-delivery-man__call {
	color: #241DC2;
	font-size: 26rpx;
}

.gd-delivery-man__tel {
	width: 40rpx;
	height: 40rpx;
	transform: translateY(10rpx);
	margin-left: 8rpx;
}

.gd-pickup-product {
	display: flex;
	gap: 20rpx;
	border-bottom: 4rpx dotted #ddd;
	padding-bottom: 20rpx;
	margin-bottom: 20rpx;
}

.gd-pickup-product__img {
	width: 100rpx;
	height: 100rpx;
	border-radius: 12rpx;
	flex-shrink: 0;
}

.gd-pickup-product__info {
	flex: 1;
	display: flex;
	flex-direction: column;
	gap: 10rpx;
}

.gd-pickup-product__name {
	font-size: 26rpx;
	font-weight: 600;
}

.gd-pickup-product__qty {
	font-size: 24rpx;
	color: #999;
}

/* ========== 通用 label/val 行 ========== */
.gd-line {
	display: flex;
	justify-content: space-between;
	padding: 14rpx 0;
	gap: 40rpx;
	font-size: 26rpx;
}

.gd-line__label {
	font-weight: 600;
}

.gd-line__val {
	flex: 1;
	text-align: right;
	line-height: 36rpx;
	font-weight: 500;
	color: #333;
}

.gd-pickup-cancel {
	border-top: 4rpx dotted #ddd;
	padding-top: 20rpx;
	display: flex;
	justify-content: flex-end;
}

.gd-pickup-cancel__btn {
	width: 150rpx;
	height: 60rpx;
	color: #241DC2;
	border: 1rpx solid #241DC2;
	border-radius: 30rpx;
	line-height: 56rpx;
	text-align: center;
	font-size: 24rpx;
	font-weight: 600;
}

/* ========== 底部按钮 (fixed 相对视口) ========== */
.gd-footer {
	display: flex;
	justify-content: flex-end;
	gap: 40rpx;
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	background-color: #fff;
	padding: 30rpx;
	box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.1);
}

.gd-footer__btn {
	font-size: 24rpx;
	font-weight: 700;
	color: #241DC2;
	width: 144rpx;
	height: 64rpx;
	text-align: center;
	line-height: 62rpx;
	border: 1px solid #241DC2;
	border-radius: 32rpx;
}

.gd-footer__btn--primary {
	color: #fff;
	border-radius: 32rpx 32rpx 8rpx 32rpx;
	background-color: #241DC2;
}
</style>
