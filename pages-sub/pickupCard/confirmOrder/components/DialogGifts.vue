<template>
	<uni-popup class="common-popup" type="bottom" ref="popup" background-color="#fff" @maskClick="$emit('close')">
		<uni-icons class="close" type="closeempty" @click="$emit('close')"></uni-icons>
		<text class="popup-title">选择赠品</text>
		<text class="maxbuytip">
			<template v-if="popupType==='order'"><!--选择订单商品赠品的弹框-->
				<template v-if="presentType==='ALL'">以下为活动赠品，赠品数量有限赠完为止</template>
				<template v-else>
					<template v-if="firstSettlementData.orderPromotion.isOverLimit">赠品已赠完，尽情期待下次活动哦~</template>
					<template v-else>请在以下商品中最多选择<text>{{maxNum}}件</text>，赠品商品数量有限赠完为止</template>
				</template>
			</template>
			<template v-else><!--选择促销活动商品赠品的弹框-->
				<template v-if="presentType==='ALL'">以下为活动赠品，赠品数量有限赠完为止</template>
				<template v-else>请在以下商品中最多选择<text>{{maxNum}}件</text>，赠品商品数量有限赠完为止</template>
			</template>
		</text>



		<!------------------------------商品列表开始------------------------------>
		<view class="productlist">
			<!----------商品列表的儿子开始---------->
			<view class="product-child" :class="{shixiao: item.stockQuantity===0}" v-for="item in productList">
				<view class="checkbox" v-if="presentType!=='ALL'" :class="{checked: item.checked,disable: item.stockQuantity===0}" @click="changeCheckbox(item)"></view>

				<!--商品列表儿子的图片区域开始-->
				<view class="imgbox">
					<image lazy-load :lazy-load-margin="0" class="goodsimg" :src="imgPrefix+item.logo" mode="aspectFill"></image>
					<text v-if="item.stockQuantity===0">售罄</text>
				</view>
				<!--商品列表儿子的图片区域结束-->

				<!--商品列表儿子的右边开始-->
				<view class="productchild-right">
					<text class="name">{{item.giftName}}</text>
					<text class="remaining">剩余：{{item.stockQuantity}}</text>
					<text class="price">{{$tools.moneyFormat(item.price)}}</text>
					<uni-number-box v-if="item.stockQuantity>0 && presentType!=='ALL'" v-model="item.selectAmount" :min="0" :max="item.stockQuantity" @change="changeNumber($event,item)"></uni-number-box>
				</view>
				<!--商品列表儿子的右边结束-->

			</view>
			<!----------商品列表的儿子结束---------->
		</view>
		<!------------------------------商品列表结束------------------------------>



		<!------------------------------底部区域开始------------------------------>
		<view class="bottomview">
			<text>换购小记：
				<text v-if="popupType==='order'">
					共{{presentType==='ALL' ? firstSettlementData.orderOptionalComplimentaryGifts.length : checkedNum}}种
				</text>
				<text v-else>
					共{{(presentType==='ALL') ? firstSettlementData.storeOrder.selectedComplimentaryGifts.length : checkedNum}}种
				</text>
			</text>
			<button @click="confirm">确定</button>
		</view>
		<!------------------------------底部区域结束------------------------------>
	</uni-popup>
</template>

<script>
	import { imgPrefix } from '../../../../utils/conText';
	export default {
		props:{
			show:{
				type: Boolean,
				default: false
			},
			popupType:{//弹框类型，order：选择订单商品赠品的弹框
				type: String,
				default: ''
			},
			optionalComplimentaryGifts:{
				type: Object,
				default: {}
			},
			firstSettlementData:{
				type: Object,
				default: {}
			},
		},
		data() {
			return {
				imgPrefix,
				Big: this.$Big,//精度计算三方库
				productList: [],
				presentType: '',//CYCLE:循环赠送  LIMIT_NUM:限制选择数量, ALL: 全部赠送
				maxNum: 0,//最多选择几件商品
			}
		},


		computed: {
			checkedNum(){
				let num = this.productList.filter(item => item.checked).length;
				return num
			}
		},


		watch: {
			show: {
				handler(val) {
					if (val){
						this.$refs.popup.open();
						this.maxNum = this.popupType==='order' ? this.firstSettlementData.orderPromotion.giftUsableNum : this.firstSettlementData.storeOrder.promotion.giftUsableNum;
						this.presentType = this.popupType==='order' ? this.firstSettlementData.orderProductsPresentType : this.firstSettlementData.storeOrder.productsPresentType;
					}else {
						this.$refs.popup.close()
					}
				},
			},
			optionalComplimentaryGifts: {
				handler(val) {
					if (val){
						this.productList = JSON.parse(JSON.stringify(val));
						this.productList.forEach(item => {this.$set(item,'checked',false)})
					}
				},
			},
		},



		created() {

		},



		methods: {
			/*切换选中状态*/
			changeCheckbox(item){
				if (item.stockQuantity===0){return}
				let length = this.productList.filter(item => item.checked).length;
				if (!item.checked && length>=this.maxNum){
					uni.showToast({ title: `商品最多可选择${this.maxNum}件`, icon: "none"});
					return;
				}
				if (item.checked){
					item.checked = false;
					item.selectAmount = 0;
				}else {
					item.checked = true;
					item.selectAmount = 1;
				}
			},


			/*改变数量*/
			changeNumber(e,item){
				let num = 0;
				let selectAmount = item.selectAmount;
				this.$nextTick(()=>{
					let productListFilter = this.productList.forEach(product => {
						if (product.selectAmount){num += product.selectAmount}
					});
					if (num>this.maxNum){
						this.$nextTick(()=>{item.selectAmount = selectAmount;})
						uni.showToast({ title: `商品最多可选择${this.maxNum}件`, icon: "none"});
						return;
					}
					item.checked = item.selectAmount>0?true:false;
				})
			},


			/*确认*/
			confirm(){
				let checkedProduct = [];
				this.productList.forEach(item => {
					if (item.checked){
						item.quantity = item.selectAmount * item.complimentaryQuantityStep
						checkedProduct.push(item)
					}
				})
				if (!checkedProduct.length){
					uni.showToast({ title: '请至少选择一个赠品', icon: "none" });
					return
				}
				this.$emit('close');
				this.$emit('confirm',checkedProduct)
			},

		}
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
	.maxbuytip text{
		font-weight: 700rpx;
		color: #FF581B;
	}



	/*------------------------------商品列表开始------------------------------*/
	.productlist{
		max-height: 650rpx;
		padding: 0 32rpx 32rpx;
		margin-top: 8rpx;
		overflow-y: auto;
	}


	/*----------商品列表的儿子开始----------*/
	.product-child{
		display: flex;
		margin-top: 24rpx;
		overflow: hidden;
	}
	.product-child+.product-child{margin-top: 48rpx;}

	/*复选框*/
	.product-child .checkbox{
		flex-shrink: 0;
		transform: translateY(68rpx);
		width: 48rpx;
		height: 48rpx;
		background: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/checkbox.png") center;
		background-size: 100%;
	}
	.product-child .checkbox.checked{background-image: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/checkbox-checked.png");}
	.product-child .checkbox.disable{background-image: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/checkbox-disable.png");}

	/*商品列表儿子的图片区域*/
	.product-child .imgbox{
		flex-shrink: 0;
		position: relative;
		width: 184rpx;
		height: 184rpx;
		margin: 0 16rpx;
		background-color: #F6F6F6;
		border-radius: 8rpx;
		overflow: hidden;
	}
	.product-child .imgbox image{
		width: 100%;
		height: 100%;
	}
	.shixiao .product-child .imgbox image{opacity: .5}
	.product-child .imgbox text{
		position: absolute;
		z-index: 1;
		bottom: 0;
		left: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 100%;
		height: 44rpx;
		font-size: 24rpx;
		color: #fff;
		background-color: rgba(17, 17, 17, 0.60);
	}

	/*商品列表儿子的右边*/
	.productchild-right{
		flex: 1;
		position: relative;
		overflow: hidden;
	}
	.shixiao .productchild-right{opacity: .5}
	.productchild-right>.name{
		line-height: 36rpx;
		font-size: 24rpx;
		font-weight: 500;
	}
	.productchild-right>.remaining{
		display: block;
		line-height: 36rpx;
		font-size: 24rpx;
		color: #999;
	}
	.productchild-right>.price{
		display: block;
		margin-top: 32rpx;
		color: #241DC2;
		line-height: 32rpx;
		font-size: 32rpx;
		font-weight: 600;
	}
	.productchild-right>.price:before{
		content: '￥';
		margin-right: 2rpx;
		font-size: 20rpx;
		font-weight: 700;
	}
	.productchild-right>.jiagou-price{/*加购价*/
		display: flex;
		align-items: center;
		height: 30rpx;
		margin-top: 16rpx;
		font-size: 20rpx;
		color: #FF581B;
	}
	.productchild-right>.jiagou-price text{
		font-size: 24rpx;
		font-weight: 600;
		color: #FF581B;
	}
	.productchild-right>.jiagou-price text:before{
		content: '￥';
		font-size: 20rpx;
		font-weight: 700;
	}
	.productchild-right uni-number-box{
		position: absolute;
		right: 0;
		bottom: 0;
	}



	/*------------------------------底部区域开始------------------------------*/
	.bottomview{
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 24rpx 32rpx 0;
		box-shadow: 0 -10rpx 40rpx 0 rgba(31, 40, 51, 0.05);
	}
	.bottomview>text{
		font-size: 24rpx;
		font-weight: 500;
		color: #999;
	}
	.bottomview>text text{color: #241DC2}
	.bottomview>button{
		width: 164rpx;
		height: 88rpx;
		font-size: 28rpx;
		border-radius: 88rpx;
	}





</style>
