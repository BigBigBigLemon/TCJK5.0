<template>
	<half-sheet v-model:show="visible" title="优惠" max-height="70vh">
		<view class="dp-body flex-col">
			<!-- ====== 促销活动 ====== -->
			<view v-if="promotionList.length" class="dp-section">
				<text class="dp-title">促销活动</text>
				<view class="dp-promo-list">
					<view v-for="(item, i) in promotionList" :key="i" class="dp-promo-item">
						<text class="dp-promo-tag">{{ item.tag }}</text>
						<text class="dp-promo-name">{{ item.name }}</text>
					</view>
				</view>
			</view>

			<!-- ====== 优惠券 ====== -->
			<view v-if="couponList.length" class="dp-section">
				<text class="dp-title">优惠券</text>
				<view class="dp-coupon-list">
					<view v-for="(item, i) in couponList" :key="i" class="dp-coupon-item">
						<view class="dp-coupon-face">
							<text v-if="item.promotionTypeCode === 'MONEY_OFF'" class="dp-coupon-value">
								<text class="dp-coupon-symbol">￥</text>{{ formatCouponValue(item.faceValue) }}
							</text>
							<text v-else class="dp-coupon-value">
								{{ Number(item.faceValue) * 10 }}<text class="dp-coupon-symbol">折</text>
							</text>
						</view>
						<view class="dp-coupon-info">
							<text class="dp-coupon-name">{{ item.couponName }}</text>
							<text class="dp-coupon-date">有效期至{{ item.validityEdate }}</text>
							<button class="dp-coupon-btn" @click="handleReceive(item)">领取</button>
						</view>
					</view>
				</view>
			</view>
		</view>
	</half-sheet>
</template>

<script setup>
import { computed } from 'vue'
import { receiveCoupon } from '@/api/coupon'
import { toast } from '@/utils'

const props = defineProps({
	show: { type: Boolean, default: false },
	promotionList: { type: Array, default: () => [] },
	couponList: { type: Array, default: () => [] },
})

const emit = defineEmits(['update:show', 'receive'])

const visible = computed({
	get: () => props.show,
	set: (val) => emit('update:show', val),
})

const formatCouponValue = (val) => Number(val).toFixed(2).replace(/\.00$/, '')

const handleReceive = async (item) => {
	try {
		await receiveCoupon({ eventId: item.couponId })
		toast('领取成功', 'success')
	} catch (_) {
		// request 层已 toast
	}
}
</script>

<style scoped>
.dp-body {
	min-height: 0;
}

/* ====== 区块 ====== */
.dp-section {
	padding: 32rpx;
}

.dp-title {
	display: block;
	font-size: 32rpx;
	font-weight: 500;
	line-height: 46rpx;
	margin-bottom: 24rpx;
}

/* ====== 促销活动 ====== */
.dp-promo-list {
	display: flex;
	flex-direction: column;
	gap: 24rpx;
}

.dp-promo-item {
	display: flex;
	align-items: center;
	height: 40rpx;
}

.dp-promo-tag {
	flex-shrink: 0;
	position: relative;
	height: 36rpx;
	line-height: 36rpx;
	padding: 0 8rpx;
	margin: 0 16rpx 0 6rpx;
	font-size: 20rpx;
	font-weight: 500;
	color: #FF581B;
	border-top: 1rpx solid #FF581B;
	border-bottom: 1rpx solid #FF581B;
}

.dp-promo-name {
	flex: 1;
	font-size: 24rpx;
	font-weight: 500;
}

/* ====== 优惠券 ====== */
.dp-coupon-list {
	display: flex;
	flex-direction: column;
	gap: 32rpx;
}

.dp-coupon-item {
	display: flex;
	height: 148rpx;
}

.dp-coupon-face {
	flex-shrink: 0;
	width: 156rpx;
	height: 148rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	background: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/takeout/confirmOrder/yhq-bgimg.png") center / cover;
}

.dp-coupon-value {
	font-size: 64rpx;
	font-weight: 700;
	color: #241DC2;
	line-height: 64rpx;
}

.dp-coupon-symbol {
	font-size: 24rpx;
	font-weight: 500;
	vertical-align: top;
}

.dp-coupon-info {
	flex: 1;
	position: relative;
	margin-left: 16rpx;
	padding-top: 7rpx;
}

.dp-coupon-name {
	display: block;
	font-size: 24rpx;
	font-weight: 500;
	line-height: 34rpx;
}

.dp-coupon-date {
	display: block;
	margin-top: 8rpx;
	font-size: 20rpx;
	color: #999;
	line-height: 28rpx;
}

.dp-coupon-btn {
	position: absolute;
	right: 0;
	bottom: 7rpx;
	width: 120rpx;
	height: 48rpx;
	padding: 0;
	border: none;
	border-radius: 48rpx;
	font-size: 20rpx;
	font-weight: 500;
	background-color: #241DC2;
	color: #fff;
}

.dp-coupon-btn::after {
	border: none;
}
</style>
