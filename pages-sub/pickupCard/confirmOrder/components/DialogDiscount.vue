<template>
	<uni-popup class="common-popup" type="bottom" ref="popup" background-color="#fff" @maskClick="$emit('close')">
		<uni-icons class="close" type="closeempty" @click="$emit('close')"></uni-icons>
		<text class="popup-title">优惠明细</text>

		<!------------------------------优惠明细开始------------------------------>

		<view class="count">
			<view class="countchild">
				<text class="label">商品总额</text>
				<view class="rightbox">
					<text class="price">{{$tools.moneyFormat(firstSettlementData.normalTotalAmount)}}</text>
				</view>
			</view>
			<view class="countchild">
				<text class="label">优惠金额</text>
				<view class="rightbox" :class="showDiscountAmount?'arrowtop':'arrowbottom'"
					@click="showDiscountAmount=!showDiscountAmount">
					<text class="minus ff581B">-</text>
					<text class="price ff581B">{{$tools.moneyFormat(firstSettlementData.discountMoneyTotal)}}</text>
				</view>
			</view>


			<template v-if="showDiscountAmount">
				<view class="countchild">
					<text class="label disable">优惠券</text>
					<view class="rightbox">
						<text class="minus ff581B">-</text>
						<text class="price ff581B">{{$tools.moneyFormat(firstSettlementData.discountCouponMoneyTotal)}}</text>
					</view>
				</view>
				<view class="countchild">
					<text class="label disable">会员折扣</text>
					<view class="rightbox">
						<text class="minus ff581B">-</text>
						<text class="price ff581B">{{$tools.moneyFormat(firstSettlementData.discountPriceMoneyTotal)}}</text>
					</view>
				</view>
				<view class="countchild">
					<text class="label disable">优惠活动</text>
					<view class="rightbox">
						<text class="minus ff581B">-</text>
						<text
							class="price ff581B">{{$tools.moneyFormat(firstSettlementData.discountPromotionMoneyTotal)}}</text>
					</view>
				</view>
			</template>
			<view class="countchild">
				<text class="label">积分</text>
				<view class="rightbox">
					<text class="minus ff581B">-</text>
					<text
						class="price ff581B">{{firstSettlementData.integralConsumePromotionInfo ? $tools.moneyFormat(firstSettlementData.integralConsumePromotionInfo.discountIntegralConsume) : 0}}</text>
				</view>
			</view>
			<view class="countchild">
				<text class="label">包装费<text class="common-help"></text></text>
				<view class="rightbox">
					<text class="price">{{$tools.moneyFormat(firstSettlementData.packingFee)}}</text>
				</view>
			</view>

			<view class="counttotal">
				<text>共优惠：<text class="ff581B">{{$tools.moneyFormat(firstSettlementData.discountMoneyTotal)}}</text></text>
				<text>合计<text>{{$tools.moneyFormat(firstSettlementData.payableTotalAmount)}}</text></text>
			</view>
		</view>

		<!------------------------------优惠明细结束------------------------------>

	</uni-popup>
</template>

<script>
	export default {
		props: {
			show: {
				type: Boolean,
				default: false
			},
			firstSettlementData: {
				type: Object,
				default: {}
			},
			from: {
				type: String,
				default: 'ziqu'
			}
		},
		data() {
			return {
				showDiscountAmount: false,
			}
		},

		watch: {
			show: {
				handler(val) {
					if (val) {
						this.$refs.popup.open();
					} else {
						this.$refs.popup.close();
					}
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
	text.ff581B{color: #FF581B!important;}
	/*------------------------------计算区域开始------------------------------*/
	.count {
		position: relative;
		padding: 16rpx 32rpx 0 32rpx;
		margin-top: 32rpx;
		background-color: #fff;
		border-radius: 12rpx;
		overflow: hidden;
	}


	/*----------计算区域的儿子开始----------*/
	.countchild {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: flex-end;
		min-height: 68rpx;
	}

	.countchild .label {
		display: flex;
		align-items: center;
		flex-shrink: 0;
		font-size: 24rpx;
		font-weight: 500;
	}

	.countchild .label.disable {
		color: #757575
	}

	/*计算区域儿子的右边区域*/
	.countchild .rightbox {
		flex: 1;
		display: flex;
		justify-content: flex-end;
		align-items: center;
		position: relative;
		margin-left: 32rpx;
		overflow: hidden;
	}

	.countchild .rightbox text.minus {
		margin-right: 4rpx;
		font-size: 28rpx;
		font-weight: 700;
	}

	.countchild .rightbox .price {
		line-height: 68rpx;
		font-size: 32rpx;
		font-weight: 600;
		color: #241DC2;
	}

	.countchild .rightbox .price:before {
		content: '￥';
		margin-right: 2rpx;
		font-size: 20rpx;
		font-weight: 700;
	}

	.countchild .rightbox.arrowright:after,
	.countchild .rightbox.arrowright7:after,
	.countchild .rightbox.arrowtop:after,
	.countchild .rightbox.arrowbottom:after {
		content: '';
		width: 40rpx;
		height: 40rpx;
		background-position: center;
		background-size: 100%;
	}

	.countchild .rightbox.arrowright:after {
		background-image: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/right2.png");
	}

	.countchild .rightbox.arrowright7:after {
		background-image: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/right7.png");
	}

	.countchild .rightbox.arrowtop:after {
		background-image: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/priceT.png");
	}

	.countchild .rightbox.arrowbottom:after {
		background-image: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/priceB.png");
	}
	
	.deliveryFeeTips {
		font-size: 22rpx;
		color: #FF573E;
	}
	.actualDeliveryFee {
		display: inline-block;
		padding: 0 10rpx;
		font-size: 22rpx;
		color: #999;
		text-decoration: line-through;
	}

	/*----------总额开始----------*/
	.counttotal {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		border-top: 2rpx dotted #ccc;
		padding-top: 32rpx;
		margin-top: 16rpx;
	}

	.counttotal>text {
		margin-left: 32rpx;
		line-height: 40rpx;
		font-size: 24rpx;
		font-weight: 500;
	}

	.counttotal text:first-child text {
		font-size: 32rpx;
		font-weight: 600;
	}

	.counttotal text:first-child text:before {
		content: '￥';
		margin-right: 2rpx;
		font-size: 20rpx;
		font-weight: 700;
	}

	.counttotal text:nth-child(2) text {
		margin-left: 16rpx;
		font-size: 40rpx;
		font-weight: 600;
	}

	.counttotal text:nth-child(2) text:before {
		content: '￥';
		margin-right: 2rpx;
		font-size: 24rpx;
		font-weight: 700;
	}
</style>
