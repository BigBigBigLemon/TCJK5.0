<template>
	<view class="flex-root">
		<!-- 自定义导航栏 (从 redirectTo 进入, 无返回意义) -->
		<custom-navbar title="提货成功" :showBack="false" />

		<!-- 成功页主体 (flex:1 撑满剩余空间, 不需要滚动) -->
		<view class="ps-content">
			<image class="ps-icon" :src="imgPrefix + 'wxa4.0/other/pickup-success.png'" mode="aspectFit" />
			<view class="ps-text">提交成功</view>
			<view class="ps-code">提货单号: {{ pickupOrderCode }}</view>
			<view class="ps-btn" @click="toDetail">查看详情</view>
		</view>
	</view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX

const pickupOrderCode = ref('')
const guestOrderCode = ref('')

onLoad((option) => {
	pickupOrderCode.value = option.pickupOrderCode || ''
	guestOrderCode.value = option.guestOrderCode || ''
})

const toDetail = () => {
	uni.redirectTo({
		url: `/pages-sub/guestOrder/detail?guestOrderCode=${guestOrderCode.value}&from=pickupSuccess`,
	})
}
</script>

<style scoped>
/* ========== 成功页主体 (flex:1 撑满 flex-root 剩余空间) ========== */
.ps-content {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	background-color: #F5F5F5;
	gap: 30rpx;
}

.ps-icon {
	width: 160rpx;
	height: 160rpx;
}

.ps-text {
	font-weight: 700;
	font-size: 40rpx;
}

.ps-code {
	font-size: 26rpx;
	color: #666;
	margin: 20rpx 0;
}

.ps-btn {
	width: 320rpx;
	height: 80rpx;
	line-height: 80rpx;
	text-align: center;
	color: #241DC2;
	border: 1rpx solid #241DC2;
	border-radius: 40rpx;
	font-size: 28rpx;
}
</style>
