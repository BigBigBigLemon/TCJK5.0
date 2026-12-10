<template>
	<uni-popup class="common-popup" type="bottom" ref="popup" background-color="#fff" @maskClick="$emit('close')">
		<uni-icons class="close" type="closeempty" @click="$emit('close')"></uni-icons>
		<text class="popup-title">优惠券</text>
		<text class="maxbuytip">以下为券礼包中赠送的优惠券</text>



		<!------------------------------优惠券列表开始------------------------------>
		<view class="couponlist">
			<!----------优惠券列表的儿子开始---------->
			<view class="couponlist-child" v-for="item in couponList">
				<!--可用金额开始-->
				<view class="moneybox">
					<text v-if="item.promotionTypeCode==='MONEY_OFF'" class="money nf700">{{item.faceValue}}</text>
					<text v-if="item.promotionTypeCode==='DISCOUNT'" class="discount nf700">{{Number(item.faceValue)*10}}</text>
				</view>
				<!--可用金额结束-->

				<!--优惠券列表儿子的右边开始-->
				<view class="rightbox">
					<text class="name">{{item.promotionTypeName}} | {{item.typeName}}</text>
				</view>
				<!--优惠券列表儿子的右边结束-->
			</view>
			<!----------优惠券列表的儿子结束---------->
		</view>
		<!------------------------------优惠券列表结束------------------------------>



		<!------------------------------底部区域开始------------------------------>
		<view class="bottomview">
			<button @click="$emit('close')">确定</button>
		</view>
		<!------------------------------底部区域结束------------------------------>
	</uni-popup>
</template>

<script>
	export default {
		props:{
			show:{
				type: Boolean,
				default: false
			},
			couponList:{
				type: Array,
				default: [] || null,
			},
		},
		data() {
			return {
				Big: this.$Big,//精度计算三方库
			}
		},



		watch: {
			show: {
				handler(val) {
					if (val){
						this.$refs.popup.open()
					}else {
						this.$refs.popup.close()
					}
				},
			},
		},

	}
</script>
<style scoped>
	.maxbuytip{
		display: flex;
		align-items: center;
		justify-content: center;
		height: 68rpx;
		font-size: 24rpx;
		color: #241DC2;
		background-color: #EFF4FE;
	}



	/*------------------------------优惠券列表开始------------------------------*/
	.couponlist{
		max-height: 650rpx;
		padding: 0 32rpx;
		overflow-y: auto;
	}


	/*----------优惠券列表的儿子开始----------*/
	.couponlist-child{
		display: flex;
		position: relative;
		height: 148rpx;
		margin-top: 24rpx;
	}
	.couponlist-child+.couponlist-child{margin-top: 48rpx}

	/*可用金额*/
	.couponlist-child .moneybox{
		flex-shrink: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		width: 156rpx;
		height: 148rpx;
		background: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/takeout/confirmOrder/yhq-bgimg.png") center;
		background-size: cover;
	}
	.couponlist-child .moneybox .money,
	.couponlist-child .moneybox .discount{
		display: block;
		line-height: 64rpx;
		font-size: 64rpx;
		font-weight: 700;
		color: #241DC2;
		white-space: nowrap;
	}
	.couponlist-child .moneybox .money:before{
		content: '¥';
		position: relative;
		top: 14rpx;
		font-size: 24rpx;
		font-weight: 500;
		margin-right: 4rpx;
		vertical-align: top;
	}
	.couponlist-child .moneybox .discount:after{
		content: '折';
		position: relative;
		top: 14rpx;
		font-size: 24rpx;
		font-weight: 500;
		margin-left: 4rpx;
		vertical-align: top;
	}

	/*优惠券列表儿子的右边*/
	.couponlist-child .rightbox{
		flex: 1;
		margin-left: 24rpx;
	}
	.couponlist-child .rightbox .name{
		display: block;
		margin-top: 13rpx;
		font-size: 24rpx;
		font-weight: 500;
	}



	/*------------------------------底部区域开始------------------------------*/
	.bottomview{
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 24rpx 32rpx 0;
		box-shadow: 0 -10rpx 40rpx 0 rgba(31, 40, 51, 0.05);
	}
	.bottomview>button{
		flex: 1;
		height: 88rpx;
		font-size: 28rpx;
		border-radius: 88rpx;
	}
</style>
