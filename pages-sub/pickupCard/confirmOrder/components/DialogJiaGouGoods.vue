<template>
	<uni-popup class="common-popup" type="bottom" ref="popup" background-color="#fff" @maskClick="$emit('close')">
		<uni-icons class="close" type="closeempty" @click="$emit('close')"></uni-icons>
		<text class="popup-title">选择加购商品</text>



		<!------------------------------商品列表开始------------------------------>
		<view class="productlist">
			<!----------商品列表的儿子开始---------->
			<view class="product-child" :class="{shixiao: item.stockQuantity===0}" v-for="item in productList">
				<view class="checkbox" :class="{checked: item.checked,disable: item.stockQuantity===0}" @click="changeCheckbox(item)"></view>

				<!--商品列表儿子的图片区域开始-->
				<view class="imgbox">
					<image lazy-load :lazy-load-margin="0" class="goodsimg" :src="imgPrefix+item.logo" mode="aspectFill"></image>
					<text v-if="item.stockQuantity===0">售罄</text>
				</view>
				<!--商品列表儿子的图片区域结束-->

				<!--商品列表儿子的右边开始-->
				<view class="productchild-right">
					<text class="name">{{item.productName}}</text>
					<text class="remaining">剩余：{{item.stockQuantity}}</text>
					<view class="pricebox">
						<text class="price">{{$tools.moneyFormat(item.price)}}</text>
						<text v-if="item.price<item.memberPrice" class="original-price">￥{{$tools.moneyFormat(item.memberPrice)}}</text>
					</view>
				</view>
				<!--商品列表儿子的右边结束-->

			</view>
			<!----------商品列表的儿子结束---------->
		</view>
		<!------------------------------商品列表结束------------------------------>



		<!------------------------------底部区域开始------------------------------>
		<view class="bottomview">
			<text>换购小记：<text>共{{checkedNum}}种</text></text>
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
			optionalRaisePriceProducts:{//商品列表
				type: Array,
				default: []
			},
			purchaseSecond: {//加价购次数
				type: Number,
				default: 0
			}
		},
		data() {
			return {
				imgPrefix,
				Big: this.$Big,//精度计算三方库
				productList: [],
			}
		},


		computed: {
			checkedNum(){
				let num = this.productList.filter(item => item.checked).length
				return num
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
			optionalRaisePriceProducts: {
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
				this.productList.forEach(product => {
					if (product.productCode===item.productCode){
						item.checked = true
					}else {
						product.checked = false
					}
				})
			},


			/*确认*/
			confirm(){
				let checkedProduct = [];
				this.productList.forEach(item => {
					if (item.checked){
						checkedProduct.push({
							productCode: item.productCode,
							productName: item.productName,
							logo: item.productName,
						})
					}
				})
				// if (checkedProduct.length>this.purchaseSecond){uni.showToast({ title: `最多可以选择${this.purchaseSecond}件商品`, icon: "none" });return;}
				this.$emit('close');
				this.$emit('confirm',checkedProduct)
			},

		}
	}
</script>
<style scoped>
	/*------------------------------商品列表开始------------------------------*/
	.productlist{
		max-height: 650rpx;
		padding: 0 32rpx;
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
	.productchild-right .pricebox{
		display: flex;
		align-items: center;
		margin-top: 32rpx;
	}
	.productchild-right .pricebox .price{
		display: block;
		color: #241DC2;
		line-height: 32rpx;
		font-size: 32rpx;
		font-weight: 600;
	}
	.productchild-right .pricebox .price:before{
		content: '￥';
		margin-right: 2rpx;
		font-size: 16rpx;
		color: #241DC2;
	}
	.productchild-right .pricebox .original-price{
		margin-left: 4rpx;
		text-decoration: line-through;
		font-size: 20rpx;
		color: #757575;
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
