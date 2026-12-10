<template>
	<uni-popup class="common-popup" type="bottom" ref="popup" background-color="#fff">
		<uni-icons class="close" type="closeempty" @click="$refs.popup.close()"></uni-icons>
		<text class="popup-title">优惠</text>


		<view class="main">
			<!------------------------------促销活动开始------------------------------>
			<view class="promotion">
				<text class="title">促销活动</text>
				<view class="promotion-list">
					<view class="promotion-list-item" v-for="(item, index) in promotionList" :key="index">
						<text class="label">{{item.tag}}</text>
						<text class="text">{{item.name}}</text>
					</view>
				</view>
			</view>
			<!------------------------------促销活动结束------------------------------>



			<!------------------------------优惠券开始------------------------------>
			<view class="coupon">
				<text class="title">优惠券</text>


				<!----------优惠券列表开始---------->
				<view class="couponlist">
					<view class="couponlist-child" v-for="item in couponList">
						<!--可用金额开始-->
						<view class="moneybox">
							<text v-if="item.promotionTypeCode==='MONEY_OFF'" class="money nf700">{{$tools.moneyFormat(item.faceValue)}}</text>
							<text v-if="item.promotionTypeCode==='DISCOUNT'" class="discount nf700">{{Number(item.faceValue)*10}}</text>
							<text class="describe">全品类可用</text>
						</view>
						<!--可用金额结束-->

						<!--优惠券列表儿子的右边开始-->
						<view class="rightbox">
							<text class="name">{{item.couponName}}</text>
							<text class="lifespan">有效期至{{item.validityEdate}}</text>
							<button @click="receiveCoupon(item.couponId)">领取</button>
						</view>
						<!--优惠券列表儿子的右边结束-->
					</view>
					<!----------优惠券列表结束---------->
				</view>
			</view>
			<!------------------------------优惠券结束------------------------------>
		</view>



		<!------------------------------按钮区域开始------------------------------>
		<view class="btn-view">
			<button @click="$refs.popup.close()">我知道了</button>
		</view>
		<!------------------------------按钮区域结束------------------------------>
	</uni-popup>
</template>

<script>
	export default {
		props:{
			promotionList: {//促销列表
				type: Array,
				default: []
			},
			couponList: {//优惠券列表
				type: Array,
				default: []
			}
		},
		data() {
			return {
				
			}
		},



		watch: {

		},



		created() {

		},



		methods: {
			open(orderCode){
				this.$refs.popup.open()
			},


			/*点击“领取”*/
			receiveCoupon(couponId){
				this.$request.post(`/coupon/receiveCoupon`, {eventId: couponId}).then(res => {
					uni.showToast({ title: '领取成功' });
					this.$emit('receive')
					// 订阅消息: 优惠券到账通知 & 优惠券到期提醒
					uni.requestSubscribeMessage({
					  tmplIds: [this.$tools.messageSubscribe('优惠券到账通知'), this.$tools.messageSubscribe('优惠券到期提醒')],
					  success (res) {}
					})
				})
			},
		}
	}
</script>
<style scoped>
	.title{
		display: block;
		margin-bottom: 24rpx;
		line-height: 46rpx;
		font-size: 32rpx;
		font-weight: 500;
	}
	.main{
		max-height: 700rpx;
		overflow-y: auto;
	}


	/*------------------------------促销活动开始------------------------------*/
	.promotion{margin: 0 32rpx}


	/*----------促销列表开始----------*/
	.promotion-list{margin-top: 32rpx;}

	/*促销列表的儿子*/
	.promotion-list-item{
		display: flex;
		align-items: center;
		height: 40rpx;
	}
	.promotion-list-item+.promotion-list-item{margin-top: 24rpx}
	.promotion-list-item .label{
		display: flex;
		flex-shrink: 0;
		align-items: center;
		justify-content: center;
		position: relative;
		height: 36rpx;
		border-top: 1rpx solid #FF581B;
		border-bottom: 1rpx solid #FF581B;
		padding: 0 8rpx;
		margin: 0 16rpx 0 6rpx;
		line-height: 36rpx;
		font-size: 20rpx;
		font-weight: 500;
		color: #FF581B;
	}
	.promotion-list-item .label:before,
	.promotion-list-item .label:after{
		content: '';
		position: absolute;
		top: -1rpx;
		width: 12rpx;
		height: 36rpx;
		background-position: center;
		background-size: 100% 100%;
	}
	.promotion-list-item .label:before{left: -6rpx;background-image: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/takeout/promotionTag-before.png")}
	.promotion-list-item .label:after{right: -6rpx;background-image: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/takeout/promotionTag-after.png")}
	.promotion-list-item .text{flex: 1;font-size: 24rpx;font-weight: 500;}
	.btn-view{display: block}



	/*------------------------------优惠券开始------------------------------*/
	.coupon{
		margin: 32rpx 32rpx 0;
	}


	/*----------优惠券列表的儿子开始----------*/
	.couponlist-child{
		display: flex;
		position: relative;
		height: 148rpx;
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
	.couponlist-child .moneybox .money{
		display: block;
		line-height: 64rpx;
		font-size: 64rpx;
		font-weight: 700;
		color: #241DC2;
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
	.couponlist-child .moneybox .describe{
		display: block;
		margin-top: 3rpx;
		line-height: 30rpx;
		font-size: 20rpx;
		color: #241DC2;
	}

	/*优惠券列表儿子的右边*/
	.couponlist-child .rightbox{
		flex: 1;
		position: relative;
		margin-left: 16rpx;
	}
	.couponlist-child .rightbox .name{
		display: block;
		margin-top: 7rpx;
		line-height: 34rpx;
		font-size: 24rpx;
		font-weight: 500;
	}
	.couponlist-child .rightbox .lifespan{
		display: block;
		margin-top: 8rpx;
		line-height: 28rpx;
		font-size: 20rpx;
		color: #999;
	}
	.couponlist-child .rightbox button{
		position: absolute;
		right: 0;
		bottom: 7rpx;
		width: 120rpx;
		height: 48rpx;
		font-size: 20rpx;
		font-weight: 500;
		border-radius: 48rpx;
	}

</style>
