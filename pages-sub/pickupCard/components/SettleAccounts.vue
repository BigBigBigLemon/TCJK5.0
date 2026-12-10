<template>
	<view class="settleAccounts" v-if="showSettleAccounts">

		<!------------------------------结算区域开始------------------------------>
		<view class="jiesuan">
			<view class="shopping-cart" @click="$emit('showDialogShopCart')">
				<text class="nf700" v-if="cartNum > 0">{{cartNum}}</text>
			</view>
			<view class="total-price">
				<text class="nf700 total-price-text" >{{$tools.moneyFormat(shopCartInfo.totalPrice)}}</text>
			</view>
			<view class="settlement-btn" :class="{'disabled': cartNum === 0}" :disabled="cartNum === 0" @click="settlement" ></view>
		</view>
		<!------------------------------结算区域结束------------------------------>

	</view>
</template>

<script>
	import { mapState, mapGetters } from "vuex";
	export default {
		props:{
			showSettleAccounts: {
				type: Boolean,
				default: true
			},
			cardType: { // 卡类型
				type: String,
				default: ''
			},
		},
		
		computed: {
			...mapState('shopCartData', ['shopCartInfo']),
			...mapGetters('shopCartData', ['cartNum']),
		},
		
		data() {
			return {
				Big: this.$Big,//精度计算三方库
			}
		},


		methods: {
			/*点击“去结算”按钮*/
			settlement(){
				if (this.cartNum === 0 || !this.shopCartInfo.totalPrice){
					uni.showToast({title: '请选择商品', icon: "none"});
					return;
				}
				this.$navigate.to(`/pages-sub/pickupCard/confirmOrder/index?cardType=${this.cardType}`)
			},


		}
	}
</script>
<style scoped>
	.settleAccounts{
		display: flex;
		justify-content: center;
		position: fixed;
		bottom: 20rpx;
		z-index: 120;
		width: 100%;
		height: 120rpx;
	}

	/*------------------------------结算区域开始------------------------------*/
	.jiesuan{
		display: flex;
		align-items: center;
		justify-content: flex-start;
		width: 100%;
		height: 120rpx;
		margin: 0 26rpx;
		padding: 0 20rpx 0 32rpx;
		background-color: #fff;
		border-radius: 56rpx 56rpx 12rpx 56rpx;
		box-shadow: 0 12rpx 32rpx 0 rgba(18, 47, 178, 0.12);
	}
	
	/*----------总价区域开始----------*/
	.total-price {
		margin-left: 40rpx;
	}

	/*----------购物车开始----------*/
	.shopping-cart{
		position: relative;
		width: 61rpx;
		height: 65rpx;
		background: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/takeout/settleAccounts-shopping-cart.png") center;
		background-size: cover;
	}
	.shopping-cart text{
		display: flex;
		align-items: center;
		justify-content: center;
		position: absolute;
		top: -8rpx;
		right: -8rpx;
		width: 30rpx;
		height: 30rpx;
		font-size: 22rpx;
		font-weight: 700;
		color: #FFD01C;
		background-color: #241DC2;
		border-radius: 50%;
	}
	.total-price-text{
		font-size: 42rpx;
		font-weight: 800;
		font-family: 'Noto Sans SC';
		color: #241DC2;
	}	
	.total-price-text::before{
		content: '¥';
		font-size: 30rpx;
		font-family: 'Noto Sans SC';
	}
	/*----------结算按钮开始----------*/
	.settlement-btn {
		flex-shrink: 0;
		width: 164rpx;
		height: 88rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 28rpx;
		font-weight: 700;
		color: #fff;
		background: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/takeout/settleAccounts-qujiesuan.png") center;
		background-size: 100% 100%;
		margin-left: auto;
	}
	.settlement-btn.disabled {
		filter: grayscale(1);
	}
</style>