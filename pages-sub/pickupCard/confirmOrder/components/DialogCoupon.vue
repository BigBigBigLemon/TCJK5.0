<template>
	<uni-popup class="common-popup" type="bottom" ref="popup" background-color="#fff" @maskClick="$emit('close')">
		<uni-icons class="close" type="closeempty" @click="$emit('close')"></uni-icons>
		<text class="popup-title">选择优惠券</text>



		<!------------------------------优惠券列表开始------------------------------>
		<view class="couponlist" v-if="couponList && couponList.length">
			<!----------优惠券列表的儿子开始---------->
			<view class="couponlist-child" :class="{checked: item.couponId===selectCoupon.couponId,disable: item.userType===0,notUsed: item.couponId==='-1'}" v-for="item in couponList" @click="changeCheckbox(item)">
				<!--可用金额开始-->
				<view class="moneybox">
					<text v-if="item.promotionTypeCode==='MONEY_OFF'" class="money nf700">{{item.faceValue/100}}</text>
					<text v-if="item.promotionTypeCode==='DISCOUNT'" class="discount nf700">{{Number(item.faceValue*10)}}</text>
					<!--<text class="describe">全品类可用</text>-->
				</view>
				<!--可用金额结束-->

				<!--优惠券列表儿子的右边开始-->
				<view class="rightbox">
					<text class="name">{{promotionTypeCode[item.promotionTypeCode]}} | {{item.couponName}}</text>
					<text class="lifespan" v-if="item.validityEdate">有效期至{{item.validityEdate}}</text>
				</view>
				<!--优惠券列表儿子的右边结束-->
			</view>
			<!----------优惠券列表的儿子结束---------->
		</view>
		<!------------------------------优惠券列表结束------------------------------>



		<noData v-else :imgUrl="`${imgPrefix}wxa4.0/noData2.png`" textData="暂无优惠券"></noData>



		<!------------------------------按钮区域开始------------------------------>
		<view class="btn-view">
			<button v-if="couponList && couponList.length" @click="save">确定</button>
			<button v-else @click="$emit('close')">关闭</button>
		</view>
		<!------------------------------按钮区域结束------------------------------>
	</uni-popup>
</template>

<script>
	import { imgPrefix } from '../../../../utils/conText'
	export default {
		props:{
			show:{
				type: Boolean,
				default: false
			},
			firstSettlementData:{
				type: Object,
				default: {}
			},
			coupons:{
				type: Array,
				default: [] || null,
			},
		},
		data() {
			return {
				imgPrefix,
				selectCoupon: {},//当前选中的优惠券
				couponList: [],
				promotionTypeCode: {
					"FACE_VALUE": '面值券',
					"DISCOUNT": '折扣券',
					"MONEY_OFF": '满减券',
					"GIFT": '礼品券',
				}
			}
		},



		watch: {
			show: {
				handler(val) {
					if (val){
						this.$refs.popup.open();
						if (this.firstSettlementData.storeOrder.coupon && this.firstSettlementData.storeOrder.coupon.couponId){
							this.selectCoupon = this.firstSettlementData.storeOrder.coupon;
						}
					}else {
						this.$refs.popup.close();
						this.selectCoupon = {};
					}
				},
			},
			coupons: {
				handler(val) {
					if (val){
						this.couponList = JSON.parse(JSON.stringify(val));
						this.couponList.forEach(item => {this.$set(item,'checked',false)})
					}
				},
			},
		},



		created() {

		},



		methods: {
			/*切换选中状态*/
			changeCheckbox(item){
				if (item.userType===0){return}
				this.selectCoupon = item;
			},


			save(){
				this.$emit('close')
				this.$emit('confirm',this.selectCoupon)
			}
		}
	}
</script>
<style scoped>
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
	}
	.couponlist-child+.couponlist-child{margin-top: 48rpx}
	.couponlist-child.notUsed{align-items: center;height: 80rpx}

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
	.couponlist-child.notUsed .moneybox{display: none}
	.couponlist-child .moneybox .money,
	.couponlist-child .moneybox .discount{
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
	.couponlist-child .moneybox .discount:after{
		content: '折';
		position: relative;
		top: 14rpx;
		font-size: 24rpx;
		font-weight: 500;
		margin-left: 4rpx;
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
		margin-left: 24rpx;
		overflow: hidden;
	}
	.couponlist-child.notUsed .rightbox{margin-left: 0}
	.couponlist-child .rightbox .name{
		display: block;
		margin-top: 13rpx;
		font-size: 24rpx;
		font-weight: 500;
		white-space: nowrap;
		text-overflow: ellipsis;
		overflow: hidden;
	}
	.couponlist-child .rightbox .lifespan{
		display: block;
		margin-top: 8rpx;
		font-size: 20rpx;
		color: #999;
	}
	.couponlist-child:after{
		content: '';
		position: absolute;
		top: 0;
		right: 0;
		bottom: 0;
		width: 48rpx;
		height: 48rpx;
		margin: auto 0;
		background: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/checkbox.png") center;
		background-size: 100%;
	}
	.couponlist-child.checked:after{background-image: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/checkbox-checked.png");}


</style>
