<template>
	<uni-popup class="common-popup" type="bottom" ref="popup">
		<uni-icons class="close" type="closeempty" @click="$refs.popup.close()"></uni-icons>
		<text class="popup-title">产品参数</text>


		<!------------------------------产品参数列表开始------------------------------>
		<view class="params-list">
			<view class="params-list-item" v-for="item in extendProducts">
				<image lazy-load :lazy-load-margin="0" :src="imgPrefix+item.picUrlName" mode="scaleToFill"></image>
				<text class="label">{{item.label}}</text>
				<text class="text">{{item.value}}</text>
			</view>
		</view>
		<!------------------------------产品参数列表结束------------------------------>



		<!------------------------------按钮区域开始------------------------------>
		<view class="btn-view">
			<button @click="$refs.popup.close()">我知道了</button>
		</view>
		<!------------------------------按钮区域结束------------------------------>
	</uni-popup>
</template>

<script>
	import { imgPrefix } from '../../../../utils/conText.js';
	export default {
		props:{
			extendProducts: {
				type: Array,
				default: []
			}
		},
		data() {
			return {
				imgPrefix,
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

		}
	}
</script>
<style scoped>
	/*------------------------------产品参数列表开始------------------------------*/
	.params-list{
		padding: 0 32rpx;
		max-height: 650rpx;
		overflow-y: auto;
	}


	/*----------产品参数列表的儿子----------*/
	.params-list-item{
		display: flex;
		align-items: center;
		border-bottom: 2rpx solid #F5F5F5;
		padding: 32rpx 0;
	}
	.params-list-item+.params-list-item{border-bottom: none}
	.params-list-item image{
		flex-shrink: 0;
		width: 56rpx;
		height: 56rpx;
		margin-right: 48rpx;
	}
	.params-list-item .label{
		flex-shrink: 0;
		line-height: 36rpx;
		font-size: 24rpx;
		color: #757575;
	}
	.params-list-item .text{
		margin-left: 68rpx;
		line-height: 36rpx;
		font-size: 22rpx;
		font-weight: 700;
	}
	.btn-view{display: block}
</style>
