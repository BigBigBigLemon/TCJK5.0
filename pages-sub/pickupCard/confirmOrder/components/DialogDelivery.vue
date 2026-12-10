<template>
	<uni-popup class="common-popup" type="bottom" ref="popup" background-color="#fff" @change="changePopup">
		<uni-icons class="close" type="closeempty" @click="$refs.popup.close()"></uni-icons>
		<text class="popup-title">选择物流快递</text>



		<!------------------------------物流列表开始------------------------------>
		<view class="activitylist">

			<!----------物流列表的儿子开始---------->
			<view class="activity-child" :class="{active: item.expressCode===selectThirdDelivery.expressCode}" v-for="item in thirdDelivery" :key="item.expressCode" @click="selectThirdDelivery = item">
				<text class="label">{{item.expressName}}</text>
				<text class="price">{{$tools.moneyFormat(item.amount)}}</text>
			</view>
			<!----------物流列表的儿子结束---------->
		</view>
		<!------------------------------物流列表结束------------------------------>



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
			thirdDelivery:{
				type: Array,
				default: []
			},
			expressCode:{
				type: String,
				default: ''
			},
		},
		data() {
			return {
				selectThirdDelivery: {}
			}
		},


		created() {
		},



		methods: {
			open(){
				this.$refs.popup.open()
			},


			/*弹框打开或关闭*/
			changePopup(e){
				if (e.show){
					this.selectThirdDelivery = this.thirdDelivery.find(item => item.expressCode===this.expressCode) || {}
				}
			},


			confirm(){
				this.$refs.popup.close();
				if (!this.$tools.isEmptyObject(this.selectThirdDelivery)){this.$emit('confirm',this.selectThirdDelivery)}
			},

		}
	}
</script>
<style scoped>
	/*------------------------------物流列表开始------------------------------*/
	.activitylist{
		max-height: 850rpx;
		padding: 0 32rpx;
		overflow: auto;
	}


	/*----------物流列表的儿子开始----------*/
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
	.activity-child text.label{
		flex: 1;
		margin-right: 48rpx;
		line-height: 36rpx;
		font-size: 24rpx;
	}
	.activity-child text.price{
		margin-right: 16rpx;
		font-size: 32rpx;
		font-weight: 600;
		color: #241DC2;
	}
	.activity-child text.price::before{
		content: '￥';
		margin-right: 2rpx;
		font-size: 20rpx;
		font-weight: 700;
	}









</style>
