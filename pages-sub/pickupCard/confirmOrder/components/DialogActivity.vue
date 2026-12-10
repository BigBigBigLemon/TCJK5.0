<template>
	<uni-popup class="common-popup" type="bottom" ref="popup" background-color="#fff" @maskClick="$emit('close')">
		<uni-icons class="close" type="closeempty" @click="$emit('close')"></uni-icons>
		<text class="popup-title">{{popupTitle}}</text>



		<!------------------------------活动列表开始------------------------------>
		<view class="activitylist">
			<!--&lt;!&ndash;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;活动列表的儿子开始&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&ndash;&gt;-->
			<!--<view class="activity-child active">-->
			<!--	<text>APP每月首单 <text class="colorff581B">立减10元</text><text class="color999">（不叠加其他优惠）</text></text>-->
			<!--</view>-->
			<!--&lt;!&ndash;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;活动列表的儿子结束&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&ndash;&gt;-->


			<!----------活动列表的儿子开始---------->
			<view class="activity-child" :class="{active: item.id===selectActivity.id}" v-for="item in activityList" :key="item.id" @click="selectActivity = item">
				<text>{{item.name}}</text>
			</view>
			<!----------活动列表的儿子结束---------->
		</view>
		<!------------------------------活动列表结束------------------------------>



		<!------------------------------按钮区域开始------------------------------>
		<view class="btn-view">
			<button @click="confirm">确定</button>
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
			popupTitle:{
				type: String,
				default: '选择促销活动'
			},
			firstSettlementData:{
				type: Object,
				default: {}
			},
		},
		data() {
			return {
				selectActivity: {},//当前选中的促销活动
				activityList: []
			}
		},



		watch: {
			show: {
				handler(val) {
					if (val){
						this.$refs.popup.open();
						if (this.popupTitle==='选择订单活动'){
							this.activityList = this.firstSettlementData.orderPromotionGifts;
							if (this.firstSettlementData.orderPromotion && this.firstSettlementData.orderPromotion.id){
								this.selectActivity = this.firstSettlementData.orderPromotion;
							}
						}else {
							this.activityList = this.firstSettlementData.storeOrder.optionalPromotions;
							if (this.firstSettlementData.storeOrder.promotion && this.firstSettlementData.storeOrder.promotion.id){
								this.selectActivity = this.firstSettlementData.storeOrder.promotion;
							}
						}
					}else {
						this.$refs.popup.close();
						this.selectActivity = {};
					}
				},
			},
		},



		created() {

		},



		methods: {
			confirm(){
				this.$emit('close')
				this.$emit('change',this.selectActivity)
			}
		}
	}
</script>
<style scoped>
	/*------------------------------活动列表开始------------------------------*/
	.activitylist{
		max-height: 650rpx;
		padding: 0 32rpx;
		overflow: auto;
	}


	/*----------活动列表的儿子开始----------*/
	.activity-child{
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 26rpx 0;
	}
	.activity-child+.activity-child{border-top: 1rpx solid #f5f5f5}
	.activity-child:after{
		content: '';
		width: 48rpx;
		height: 48rpx;
		background: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/checkbox.png") center;
		background-size: 100%;
	}
	.activity-child.active:after{background-image: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/checkbox-checked.png");}
	.activity-child text{
		flex: 1;
		margin-right: 48rpx;
		line-height: 36rpx;
		font-size: 24rpx;
	}
	.activity-child text.colorff581B{color: #FF581B}
	.activity-child text.color999{color: #999}











</style>
