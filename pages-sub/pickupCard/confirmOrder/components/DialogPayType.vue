<template>
	<uni-popup class="common-popup" type="bottom" ref="popup" background-color="#fff" @maskClick="$emit('close')">
		<uni-icons class="close" type="closeempty" @click="$emit('close')"></uni-icons>
		<text class="popup-title">选择支付方式</text>



		<!------------------------------支付方式列表开始------------------------------>
		<view class="paytypelist">
			<!----------支付方式列表的儿子开始---------->
			<view class="paytypelist-child active">
				<!--支付方式列表的儿子的左边开始-->
				<view class="leftbox">
					<text class="label">第三方支付</text>
					<text class="tip">（微信、支付宝、银行卡）</text>
				</view>
				<!--支付方式列表的儿子的左边结束-->

				<!--支付方式列表的儿子的右边开始-->
				<view class="rightbox">
					<!--<text class="price">1280.99</text>-->
				</view>
				<!--支付方式列表的儿子的右边结束-->
			</view>
			<!----------支付方式列表的儿子结束---------->
		</view>
		<!------------------------------支付方式列表结束------------------------------>



		<!------------------------------按钮区域开始------------------------------>
		<view class="btn-view">
			<button @click="$emit('close')">确定</button>
		</view>
		<!------------------------------按钮区域结束------------------------------>
	</uni-popup>
</template>

<script>
	export default {
		props:{
			show:{
				type: Boolean,
				default: false
			},
		},
		data() {
			return {

			}
		},



		watch: {
			show: {
				handler(val) {
					val ? this.$refs.popup.open() : this.$refs.popup.close()
				},
			},
		},



		created() {

		},



		methods: {

		}
	}
</script>
<style scoped>
	/*------------------------------支付方式列表开始------------------------------*/
	.paytypelist{
		max-height: 750rpx;
		padding: 0 32rpx;
		overflow-y: auto;
	}


	/*----------支付方式列表的儿子开始----------*/
	.paytypelist-child{
		display: flex;
		justify-content: space-between;
		align-items: center;
		border-bottom: 1rpx solid #F5F5F5;
		padding: 32rpx 0;
	}
	.paytypelist-child:last-child{border-bottom: none}

	/*支付方式列表的儿子的左边*/
	.paytypelist-child>.leftbox{
		display: flex;
		align-items: center;
	}
	.paytypelist-child>.leftbox .label{
		font-size: 24rpx;
		font-weight: 500;
	}
	.paytypelist-child>.leftbox .tip{
		font-size: 24rpx;
		color: #999;
	}

	/*支付方式列表的儿子的右边*/
	.paytypelist-child>.rightbox{
		display: flex;
		align-items: center;
	}
	.paytypelist-child>.rightbox:after{
		content: '';
		width: 48rpx;
		height: 48rpx;
		margin-left: 8rpx;
		background: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/checkbox.png") center;
		background-size: 100%;
	}
	.paytypelist-child.active>.rightbox:after{background-image: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/checkbox-checked.png")}
	.paytypelist-child>.rightbox .price{
		font-size: 32rpx;
		font-weight: 600;
		color: #241DC2;
	}
	.paytypelist-child>.rightbox .price:before{
		content: '￥';
		font-size: 20rpx;
		font-weight: 700;
	}
</style>
