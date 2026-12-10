<template>
	<uni-popup class="common-popup DialogShopCart" type="bottom" ref="popup" background-color="#fff" @maskClick="$emit('close')">
		<view class="dialogShopCart-header">
			<view class="leftbox">
				<text v-if="cardType === `LUXURY_GOODS_CARD`">名品</text><text v-else>茅台</text><text>提货卡购物车</text>
			</view>
			<text v-if="productList.length" class="clearproduct" @click="clearShopCart('GROUP_DEPOT')">清除购物车</text>
		</view>

		<view class="main" v-if="productList.length || shixiaoProductList.length || notMatchList.length">
			<uni-swipe-action class="productlist" v-if="productList.length">
				<uni-swipe-action-item class="product-child" v-for="item in productList">
					<view class="product-content">
						<view class="checkbox" :class="{ selected: item.selected }" @click="selectProduct(item)"></view>

						<view class="imgbox">
							<image lazy-load :lazy-load-margin="0" class="goodsimg" :src="imgPrefix + item.logo"
								mode="aspectFill"></image>
						</view>

						<view class="productchild-right">
							<text class="name">{{ item.name }}</text>
							<view class="skubox">
								<template v-if="item.showIce">
									<text v-if="item.iceQuantity === 0">全常温</text>
									<text v-else-if="item.iceQuantity === item.amount">全冰镇</text>
									<template v-else-if="item.iceQuantity < item.amount">
										<text>冰镇*{{ item.iceQuantity }}</text>
										<text>常温*{{ item.amount - item.iceQuantity }}</text>
									</template>
									<text v-else>冰镇*{{ item.amount }}</text>
								</template>
								<text>1{{ item.unitName }}</text>
							</view>
							<view class="pricebox">
								<image lazy-load :lazy-load-margin="0" v-if="vipType === 'plus'" class="price-label"
									:src="`${imgPrefix}wxa4.0/other/plusIcon2.png`" mode="heightFix"></image>
								<image lazy-load :lazy-load-margin="0" v-if="userInfo.type === 'FRANCHISEE_MEMBER'"
									class="price-label" :src="`${imgPrefix}wxa4.0/other/vipIcon.png`" mode="heightFix">
								</image>
								<image lazy-load :lazy-load-margin="0" v-if="vipType === 'svip'" class="price-label"
									:src="`${imgPrefix}wxa4.0/other/svipIcon-black.png`" mode="heightFix"></image>
								<text class="price">{{ Big(item.finalPrice).div(100).toNumber() }}</text>
							</view>
							<text class="original-price" v-if="item.showMarketPrice">￥{{ item.normalFinalPrice /
								100 }}</text>
							<uni-number-box v-model="item.amount" :min="0" :max="999"
								@change="changeAmount($event, item)"></uni-number-box>
						</view>
					</view>
					<template v-slot:right>
						<text class="btn-del" @click="delProduct(item.productCode)"></text>
					</template>

				</uni-swipe-action-item>
			</uni-swipe-action>

			<uni-swipe-action class="productlist" v-if="notMatchList.length">
				<view class="shixiao-header">
					<text class="title">非<text v-if="cardType === `LUXURY_GOODS_CARD`">名品</text><text v-else>茅台</text>提货卡商品</text>
					<text class="clearproduct" @click="clearShopCart('GROUP_PICKUP_INVALIDATE')">清除购物车</text>
				</view>
				<uni-swipe-action-item class="product-child" v-for="item in notMatchList">
					<view class="product-content">
						<view class="checkbox disable"></view>

						<view class="imgbox">
							<image lazy-load :lazy-load-margin="0" class="goodsimg" :src="imgPrefix + item.logo"
								mode="aspectFill">
							</image>
						</view>

						<view class="productchild-right">
							<text class="name">{{ item.name }}</text>
							<view class="skubox">
								<text v-if="item.amount === item.iceQuantity" class="iced">冰镇</text>
								<template v-else>
									<text>冰镇*{{ item.iceQuantity }}</text>
									<text>常温*{{ item.amount - item.iceQuantity }}</text>
								</template>
								<text>1{{ item.unitName }}</text>
							</view>
							<view class="pricebox">
								<image lazy-load :lazy-load-margin="0" v-if="vipType === 'plus'" class="price-label"
									:src="`${imgPrefix}wxa4.0/other/plusIcon2.png`" mode="heightFix"></image>
								<image lazy-load :lazy-load-margin="0" v-if="userInfo.type === 'FRANCHISEE_MEMBER'"
									class="price-label" :src="`${imgPrefix}wxa4.0/other/vipIcon.png`" mode="heightFix">
								</image>
								<image lazy-load :lazy-load-margin="0" v-if="vipType === 'svip'" class="price-label"
									:src="`${imgPrefix}wxa4.0/other/svipIcon-black.png`" mode="heightFix"></image>
								<text class="price">{{ Big(userInfo.type === 'FRANCHISEE_MEMBER' ? item.svipFinalPrice :
									item.finalPrice).div(100).toNumber() }}</text>
							</view>
						</view>
					</view>
					<template v-slot:right>
						<text class="btn-del" @click="delProduct(item.productCode)"></text>
					</template>
				</uni-swipe-action-item>
			</uni-swipe-action>

			<view class="shixiao" v-if="shixiaoProductList.length">
				<view class="shixiao-header">
					<text class="title">失效商品</text>
					<text class="clearproduct" @click="clearShopCart('GROUP_INVALIDATE')">清除购物车</text>
				</view>

				<uni-swipe-action class="productlist">
					<uni-swipe-action-item class="product-child" v-for="item in shixiaoProductList">
						<view class="product-content">
							<view class="checkbox disable"></view>

							<view class="imgbox">
								<image lazy-load :lazy-load-margin="0" class="goodsimg" :src="imgPrefix + item.logo"
									mode="aspectFill"></image>
							</view>

							<view class="productchild-right">
								<text class="name">{{ item.name }}</text>
								<view class="skubox">
									<text v-if="item.amount === item.iceQuantity" class="iced">冰镇</text>
									<template v-else>
										<text>冰镇*{{ item.iceQuantity }}</text>
										<text>常温*{{ item.amount - item.iceQuantity }}</text>
									</template>
									<text>1{{ item.unitName }}</text>
								</view>
								<view class="pricebox">
									<image lazy-load :lazy-load-margin="0" v-if="vipType === 'plus'" class="price-label"
										:src="`${imgPrefix}wxa4.0/other/plusIcon2.png`" mode="heightFix"></image>
									<image lazy-load :lazy-load-margin="0" v-if="userInfo.type === 'FRANCHISEE_MEMBER'"
										class="price-label" :src="`${imgPrefix}wxa4.0/other/vipIcon.png`"
										mode="heightFix"></image>
									<image lazy-load :lazy-load-margin="0" v-if="vipType === 'svip'" class="price-label"
										:src="`${imgPrefix}wxa4.0/other/svipIcon-black.png`" mode="heightFix"></image>
									<text class="price">{{ Big(userInfo.type === 'FRANCHISEE_MEMBER' ?
										item.svipFinalPrice :
										item.finalPrice).div(100).toNumber()}}</text>
								</view>
							</view>
						</view>
						<template v-slot:right>
							<text class="btn-del" @click="delProduct(item.productCode)"></text>
						</template>
					</uni-swipe-action-item>
				</uni-swipe-action>
			</view>

			<!------------------------------Plus会员升级广告开始（二期做）------------------------------>
			<view v-if="vipType === 'plus'" class="plusbanner" style="display: none">
				开通<text class="Plus">Plus</text>会员，
				<template v-if="false">立享专属权益</template>
				<template>本单立省¥<text class="amount">6.4</text></template>
			</view>
			<!------------------------------Plus会员升级广告结束------------------------------>
		</view>



		<noData v-else :imgUrl="`${imgPrefix}wxa4.0/noData2.png`" textData="您的购物车内还没有商品"></noData>
	</uni-popup>
</template>

<script>
import { mapState, mapActions } from "vuex";
import { imgPrefix } from "../../../utils/conText.js"
export default {
	options: {
		styleIsolation: 'shared',//解除样式隔离
	},
	props: {
		show: {
			type: Boolean,
			default: false
		},
		commonParams: {//公共参数
			type: Object,
			default: {}
		},
		from: {//来自哪个页面（ziqu自取，waisong外送）
			type: String,
			default: ''
		},
		couponCode: {//优惠券购物车
			type: String,
			default: ''
		},
		cardType: { // 卡类型
			type: String,
			default: 'LUXURY_GOODS_CARD'
		},
	},
	data() {
		return {
			imgPrefix,
			Big: this.$Big,//精度计算三方库
			productList: [],//商品列表
			shixiaoProductList: [],//失效的商品列表
			notMatchList: [], // 非当前提货卡类型商品列表
		}
	},

	computed: {
		...mapState(['hasLogin', 'userInfo', 'vipType']),
		...mapState('shopCartData', ['shopCartInfo']),
	},

	watch: {
		show: {
			handler(val) {
				if (val) {
					this.$refs.popup.open();
					// 添加安全检查，防止 bundles 为 undefined
					if (this.shopCartInfo?.bundles) {
						let productBundle = this.shopCartInfo.bundles.find(item => item.idx === 0);
						let shixiaoBundle = this.shopCartInfo.bundles.find(item => item.idx === 2);
						let notMatchBundle = this.shopCartInfo.bundles.find(item => item.idx === 3);
						let productList = productBundle?.items || [];
						let shixiaoProductList = shixiaoBundle?.items || [];
						let notMatchList = notMatchBundle?.items || [];
						productList.forEach((item, index) => { productList[index] = this.priceLogic(item); })
						shixiaoProductList.forEach((item, index) => { shixiaoProductList[index] = this.priceLogic(item); })
						notMatchList.forEach((item, index) => { notMatchList[index] = this.priceLogic(item); })
						this.productList = productList;
						this.shixiaoProductList = shixiaoProductList;
						this.notMatchList = notMatchList;
					} else {
						// 如果购物车数据不存在，设置为空数组
						this.productList = [];
						this.shixiaoProductList = [];
					}

				} else {
					this.$refs.popup.close();
				}
			},
		},
	},


	created() {

	},


	mounted() {
		this.initShopCart()
	},



	methods: {
		...mapActions('shopCartData', ['getShopCartInfo', 'deleteShopCartItem', 'changeShopCartItem', 'selectedItem']),
		/*获取购物车商品信息*/
		async initShopCart() {
			if (!this.hasLogin) return
			let params = {
				depotProduct: false,
				fastMode: true,
				cartModel: 'PICKUP_CARD',
				cardType: this.cardType,
				channel: 'WXA',
			}
			await this.getShopCartInfo({ data: params, commonParams: this.commonParams })
			let productBundle = this.shopCartInfo.bundles.find(item => item.idx === 0);
			let shixiaoBundle = this.shopCartInfo.bundles.find(item => item.idx === 2);
			let notCurrentBundle = this.shopCartInfo.bundles.find(item => item.idx === 3);
			let productList = productBundle?.items || [];
			let shixiaoProductList = shixiaoBundle?.items || [];
			let notCurrentList = notCurrentBundle?.items || [];
			productList.forEach((item, index) => { productList[index] = this.priceLogic(item); })
			shixiaoProductList.forEach((item, index) => { shixiaoProductList[index] = this.priceLogic(item); })
			notCurrentList.forEach((item, index) => { notCurrentList[index] = this.priceLogic(item); })
			this.productList = productList;
			this.shixiaoProductList = shixiaoProductList;
			this.notCurrentList = notCurrentList;
		},


		/*删除/批量删除选中商品*/
		async clearShopCart(group) {
			let items = [];
			if (group === 'GROUP_DEPOT') {
				items = this.productList.map(item => {
					return { productCode: item.productCode, group: group }
				})
			}
			if (group === 'GROUP_PICKUP_INVALIDATE') {
				items = this.notMatchList.map(item => {
					return { productCode: item.productCode, group: group }
				})
			}
			if (group === 'GROUP_INVALIDATE') {
				items = this.shixiaoProductList.map(item => {
					return { productCode: item.productCode, group: group }
				})
			}
			let params = {
				depotProduct: false,//固定传false
				fastMode: true, //固定传true
				cartModel: "PICKUP_CARD",//固定传MALL。购物车类别,MALL 商城(常用),PRE_SELL:预售(本期不涉及)
				cardType: this.cardType,
				channel: "WXA",//APP  或 WXA
				items: items
			}
			await this.deleteShopCartItem(params)
			this.$emit('close');
			uni.showToast({ title: '清除成功', icon: 'success' });
		},


		/*勾选/取消勾选购物车商品*/
		async selectProduct(product) {
			product.selected = !product.selected;
			let items = [];
			items = this.productList.map(item => {
				return { productCode: item.productCode, group: 'GROUP_DEPOT' }
			})
			let params = {
				depotProduct: false,//固定传false
				fastMode: true, //固定传true
				cartModel: "PICKUP_CARD",//固定传PICKUP_CARD。购物车类别,MALL 商城(常用),PRE_SELL:预售(本期不涉及)
				cardType: this.cardType,
				channel: "WXA",//APP  或 WXA
				products: [{ productCode: product.productCode, group: 'GROUP_DEPOT' }],
				selected: product.selected
			}
			await this.selectedItem({ data: params})
		},


		/*打开sku规格的弹框*/
		openDialogSku(item) {
			this.$emit('getSku', item);
			this.emit('close');
			setTimeout(() => {
				uni.$emit('changeShopCartItem', item);
			}, 10)
		},


		/*改变数量*/
		async changeAmount(e, item) {
			// 当数量为0时，弹出删除确认对话框
			if (e === 0) {
				uni.showModal({
					title: '提示',
					content: '是否删除该商品？',
					success: async (res) => {
						if (res.confirm) {
							// 用户确认删除，直接执行删除逻辑
							try {
								// 判断商品是否在失效商品列表中
								let isInvalidProduct = this.shixiaoProductList.some(product => product.productCode === item.productCode);
								let group = isInvalidProduct ? 'GROUP_INVALIDATE' : 'GROUP_DEPOT';

								let items = [{
									productCode: item.productCode,
									group: group
								}];
								let params = {
									depotProduct: false,
									fastMode: true,
									cartModel: "PICKUP_CARD",
									cardType: this.cardType,
									channel: "WXA",
									items: items
								};
								await this.deleteShopCartItem(params);
								// 重新获取购物车数据
								await this.initShopCart();
								uni.showToast({
									title: '删除成功',
									icon: 'success'
								});
							} catch (error) {
								console.error('删除商品失败:', error);
								uni.showToast({
									title: '删除失败',
									icon: 'none'
								});
							}
						} else {
							// 用户取消删除，将数量恢复为1
							item.amount = 1;
						}
					}
				});
				return; // 直接返回，不执行后续的接口调用
			}

			// 保存原始数量，用于接口失败时恢复
			const originalAmount = item.amount;
			let params = {
				depotProduct: false,//固定传false
				cartModel: 'PICKUP_CARD',//固定传MALL。购物车类别,MALL 商城(常用),PRE_SELL:预售(本期不涉及)
				cardType: this.cardType,
				channel: 'WXA',//APP 或 WXA
				productCode: item.productCode,//商品code
				quantity: e,//购买数量
				scale: 'SINGLE',//商品规格枚举SINGLE（单瓶）PACKAGE（整箱），目前都按单瓶走，如果用户选择了整箱（如：1瓶*24），也是按照传SINGLE给接口，数量quantity传24
				iceQuantity: item.iceQuantity,//冰镇数量
				fastMode: true,//固定传true
				// delProductCode: this.delProductCode//旧商品code。替换后会从购物车删除
			}
			try {
				await this.changeShopCartItem({ data: params, commonParams: this.commonParams });
				// 更新stockDesc
				const productBundle = this.shopCartInfo?.bundles?.find(b => b.idx === 0);
				const updated = productBundle?.items?.find(p => p.productCode === item.productCode);
				if (updated && typeof updated.stockDesc !== 'undefined') {
					this.$set(item, 'stockDesc', updated.stockDesc);
				}
			} catch (error) {
				// 根据错误信息进行处理
				if (error.data && error.data.code === 7836) {
					// 数量超出库存时恢复原始数量
					item.amount = Number(error.data.msg.replace(/\D+/g, ''));
					uni.showToast({
						title: error.data.msg,
						icon: 'none'
					});
				}
			}
		},


		/**价格展示逻辑
		 * @param product需要处理价格的商品
		 * */
		priceLogic(product) {
			return this.$tools.formatProductPrice(product, this.vipType, this.userInfo);
		},

		// 删除单个商品
		async delProduct(productCode) {
			uni.showModal({
				title: '提示',
				content: '是否确定删除该商品',
				success: async (res) => {
					if (res.confirm) {
						try {
							// 判断商品是否在失效商品列表中
							let isInvalidProduct = this.shixiaoProductList.some(item => item.productCode === productCode);
							let group = isInvalidProduct ? 'GROUP_INVALIDATE' : 'GROUP_DEPOT';

							let items = [{
								productCode: productCode,
								group: group
							}];
							let params = {
								depotProduct: false,
								fastMode: true,
								cartModel: "PICKUP_CARD",
								cardType: this.cardType,
								channel: "WXA",
								items: items
							};
							await this.deleteShopCartItem(params);
							// 重新获取购物车数据
							await this.initShopCart();
							uni.showToast({
								title: '删除成功',
								icon: 'success'
							});
						} catch (error) {
							console.error('删除商品失败:', error);
							uni.showToast({
								title: '删除失败',
								icon: 'none'
							});
						}
					}
				}
			});
		},
	}
}
</script>
<style lang="scss" scoped>
.common-popup {
	background: #fff;
}

.DialogShopCart {
	background: #fff;

	.close {
		position: absolute;
		top: 32rpx;
		right: 32rpx;
		width: 48rpx;
		height: 48rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 12;

		text {
			font-size: 48rpx;
			color: #333;
			line-height: 1;
		}
	}

	.uni-popup__wrapper.bottom {
		width: 100%;
		padding: 40rpx 0;
		background-color: #fff;
		border-radius: 32rpx 32rpx 0 0;
		overflow: hidden;
	}

	.uni-popup {
		z-index: 11;
	}

}

.close {
	position: absolute;
	top: 32rpx;
	right: 32rpx;
	width: 48rpx;
	height: 48rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 40rpx;
	color: #333;
	z-index: 12;
}

.uni-numbox {
	height: 68rpx;
	border: 2rpx solid #111;
	border-radius: 68rpx;

	.uni-numbox__value {
		width: 60rpx;
		height: 100%;
		margin: 0;
		font-size: 30rpx;
		font-weight: 700;
		background-color: transparent;
	}

	.uni-numbox-btns {
		width: 80rpx;
		height: 68rpx;
		padding: 0;
		margin-top: -2rpx;
		background-color: transparent;

		.uni-numbox--text {
			font-size: 38rpx;
			font-weight: 700;
		}
	}
}

.main {
	max-height: 750rpx;
	padding: 0 32rpx 120rpx;
	overflow-y: auto;
}

.dialogShopCart-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	height: 48rpx;
	padding: 0 32rpx;
	margin-bottom: 40rpx;

	.leftbox {
		display: flex;
		align-items: center;
		font-size: 30rpx;
		height: 48rpx;
	}
}

.clearproduct {
	display: flex;
	align-items: center;
	font-size: 24rpx;
	font-weight: 500;
	color: #757575;

	&:before {
		content: '';
		width: 32rpx;
		height: 32rpx;
		margin-right: 4rpx;
		background: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/delete2.png") center;
		background-size: 100%;
	}
}

.product-child {
	overflow: hidden;

	& + & {
		margin-top: 48rpx;
	}

	.checkbox {
		flex-shrink: 0;
		transform: translateY(68rpx);
		width: 48rpx;
		height: 48rpx;
		background: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/checkbox.png") center;
		background-size: 100%;

		&.selected {
			background-image: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/checkbox-checked.png");
		}

		&.disable {
			background-image: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/checkbox-disable.png");
		}
	}

	.imgbox {
		flex-shrink: 0;
		position: relative;
		width: 184rpx;
		height: 184rpx;
		margin: 0 16rpx;
		background-color: #F6F6F6;
		border-radius: 8rpx;
		overflow: hidden;

		image {
			width: 100%;
			height: 100%;
		}

		text {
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
	}
}

.productchild-right {
	flex: 1;
	position: relative;
	overflow: hidden;

	.name {
		line-height: 36rpx;
		font-size: 24rpx;
		font-weight: 500;
	}

	.skubox {
		display: flex;
		align-items: center;

		&:after {
			content: '';
			width: 32rpx;
			height: 32rpx;
			margin-left: 4rpx;
			background: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/bottom2.png") center;
			background-size: 100%;
		}

		text {
			line-height: 36rpx;
			font-size: 24rpx;
			color: #999;
			white-space: nowrap;

			&:after {
				content: '|';
				margin: 0 12rpx;
			}

			&:last-child:after {
				display: none;
			}

			&.iced {
				display: flex;
				align-items: center;
				font-weight: 500;
				color: #241DC2;

				&:before {
					content: '';
					width: 24rpx;
					height: 24rpx;
					margin-right: 4rpx;
					background: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/takeout/icon-iced.png") center;
					background-size: 100%;
				}
			}
		}
	}

	.pricebox {
		display: flex;
		height: 32rpx;
		align-items: center;
		margin-top: 24rpx;

		.price-label {
			height: 32rpx;
			margin-right: 4rpx;
		}

		.price {
			color: #241DC2;
			line-height: 32rpx;
			font-size: 32rpx;
			font-weight: 600;

			&:before {
				content: '￥';
				margin-right: 2rpx;
				font-size: 20rpx;
				font-weight: 700;
			}
		}
	}

	.original-price {
		display: block;
		margin-top: 8rpx;
		font-size: 20rpx;
		color: #999;
		text-decoration: line-through;
	}

	uni-number-box {
		position: absolute;
		right: 0;
		bottom: 0;
	}
}

.shixiao {
	border-top: 1rpx solid #f5f5f5;
	padding-top: 24rpx;
	margin-top: 24rpx;

	.product-child .imgbox image {
		opacity: 0.5;
	}

	.productchild-right {
		opacity: 0.5;
	}

	.shixiao-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		height: 36rpx;
		margin-bottom: 24rpx;

		.title {
			line-height: 36rpx;
			font-weight: 500;
			font-size: 24rpx;
		}
	}
}

.productlist .btn-del {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 136rpx;
	height: 100%;
	margin-left: 32rpx;
	font-size: 0;
	background-color: #FF1B1B;
	border-radius: 0 12rpx 12rpx 0;

	&:after {
		content: '';
		width: 32rpx;
		height: 32rpx;
		background: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/delete.png") center;
		background-size: 100%;
	}
}

	.product-content{
		display: flex;
		overflow: hidden;
		margin: 10rpx 0;
	}
</style>
