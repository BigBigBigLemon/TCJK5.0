<template>
  <!-- 结算栏 -->
  <view class="shop-cart-bar">
    <view class="jiesuan">
      <!-- 购物车图标 + 角标 -->
      <view class="shopping-cart" @click="toggleCart">
        <text class="num-icon">{{ cartNum }}</text>
      </view>

      <!-- 价格 + 配送费 -->
      <view class="price-count">
        <text class="totalprice num-font">
          <text class="yen">￥</text>{{ formatMoney(normalBundle?.totalPrice || 0) }}
        </text>
        <view class="describe" v-if="deliveryMode !== 'pickup'">
          <text class="deliveryFeeTip" v-if="normalItems.deliveryFeeTip">
            {{ normalItems.deliveryFeeTip }}
          </text>
          <text>{{ deliveryFeeText }}</text>
        </view>
      </view>

      <!-- 去结算 / 起送提示 -->
      <view class="btn-settlement" @click="settlement" :class="{ disabled: btnDisabled }">去结算</view>
    </view>
  </view>

  <!-- 购物车弹层 (同级, 不在 shop-cart-bar 内, 避免被 fixed 祖先约束) -->
  <half-sheet v-model:show="sheetVisible" :showClose="false" mask-closable>
    <view class="cart-root">
      <!-- 弹层头部 -->
      <view class="cart-head">
        <view class="head-left">
          <text class="title">购物车</text>
          <text v-if="deliveryTimeDesc" class="delivery-desc">{{ deliveryTimeDesc }}</text>
        </view>
        <text v-if="cartList.length" class="clear-btn" @click="clearCart('GROUP_DEPOT')">清空购物车</text>
      </view>

      <!-- 内容区 -->
      <scroll-view scroll-y class="cart-scroll">
        <!-- 有数据 -->
        <template v-if="cartList.length || invalidList.length">
          <!-- 正常商品 -->
          <uni-swipe-action class="product-list" v-if="cartList.length">
            <uni-swipe-action-item v-for="item in cartList" :key="item.productCode" class="product-child">
              <view class="product-content">
                <view class="checkbox" :class="{ selected: item.selected }" @click="selectProduct(item)"></view>

                <view class="imgbox">
                  <image class="goods-img" :src="imgPrefix + item.logo" mode="aspectFill" />
                  <text v-if="item.stockDesc">{{ item.stockDesc }}</text>
                </view>

                <view class="product-right">
                  <text class="goods-name">{{ item.name }}</text>
                  <view class="sku-info" @click="openSku(item)">
                    <template v-if="item.showIce">
                      <text v-if="item.iceQuantity === 0">全常温</text>
                      <template v-else-if="item.iceQuantity < item.amount">
                        <text>冰镇*{{ item.iceQuantity }}</text>
                        <text>常温*{{ item.amount - item.iceQuantity }}</text>
                      </template>
                      <text v-else>冰镇*{{ item.amount }}</text>
                    </template>
                    <text>1{{ item.unitName }}</text>
                  </view>
                  <view class="price-box">
                    <image v-if="memberIconSrc" class="price-label" :src="memberIconSrc" mode="heightFix" />
                    <text class="price nun-font"><text class="yen">￥</text>{{ formatMoney(item.finalPrice) }}</text>
                    <view class="sku-stepper">
                      <view class="stepper-btn" :class="{ disabled: item.amount <= 0 }"
                        @click="item.amount > 0 && changeAmount(item, item.amount - 1)">
                        −
                      </view>
                      <text class="stepper-num">{{ item.amount }}</text>
                      <view class="stepper-btn" @click="changeAmount(item, item.amount + 1)">
                        +
                      </view>
                    </view>
                  </view>
                  <view v-if="item.showMarketPrice" class="original-price">
                    ￥{{ formatMoney(item.normalFinalPrice) }}
                  </view>
                </view>
              </view>
              <template #right>
                <text class="btn-del" @click="delProduct(item.productCode)"></text>
              </template>
            </uni-swipe-action-item>
          </uni-swipe-action>

          <!-- 失效商品 -->
          <view v-if="invalidList.length" class="invalid-section">
            <view class="invalid-header">
              <text class="title">失效商品</text>
              <text class="clear-btn" @click="clearCart('GROUP_INVALIDATE')">清空购物车</text>
            </view>
            <uni-swipe-action class="product-list">
              <uni-swipe-action-item v-for="item in invalidList" :key="item.productCode" class="product-child">
                <view class="product-content disabled">
                  <view class="checkbox disable"></view>
                  <view class="imgbox">
                    <image class="goods-img" :src="imgPrefix + item.logo" mode="aspectFill" />
                    <text class="invalid-msg" v-if="item.message">{{ item.message }}</text>
                  </view>
                  <view class="product-right">
                    <text class="goods-name">{{ item.name }}</text>
                    <view class="sku-info">
                      <template v-if="item.amount === item.iceQuantity">
                        <text class="iced">冰镇</text>
                      </template>
                      <template v-else>
                        <text>冰镇*{{ item.iceQuantity }}</text>
                        <text>常温*{{ item.amount - item.iceQuantity }}</text>
                      </template>
                      <text>1{{ item.unitName }}</text>
                    </view>
                    <view class="price-box">
                      <text class="price">{{ formatMoney(item.finalPrice) }}</text>
                    </view>
                  </view>
                </view>
                <template #right>
                  <text class="btn-del" @click="delProduct(item.productCode, true)"></text>
                </template>
              </uni-swipe-action-item>
            </uni-swipe-action>
          </view>
        </template>

        <!-- 空状态 -->
        <empty-data v-else first-line="您的购物车还没有商品" :img-url="imgPrefix + 'wxa4.0/noData.png'" />
      </scroll-view>
    </view>
    <view class="cart-bottom" />
  </half-sheet>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import { formatMoney, toast } from '@/utils'
import { setCommonParams } from '@/utils/request'
import { useCartStore } from '@/store/cart'
import { useUserStore } from '@/store/user'
import emptyData from '@/components/empty-data/empty-data.vue'

const cartStore = useCartStore()
const userStore = useUserStore()

const normalBundle = computed(() => cartStore.normalBundle) // 正常商品信息
const invalidBundle = computed(() => cartStore.invalidBundle) // 失效商品信息
const nomatchBundle = computed(() => cartStore.notMatchBundle) // 未匹配商品信息
const normalItems = computed(() => cartStore.normalItems) // 正常商品列表
const invalidItems = computed(() => cartStore.invalidItems) // 失效商品列表
const nomatchItems = computed(() => cartStore.notMatchItems) // 正常商品列表 + 失效商品列表 + 未匹配商品列表
const cartNum = computed(() => cartStore.cartNum) // 已选中商品的数量 (按 item 计数, 不按 amount)



const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const props = defineProps({
  deliveryMode: { type: String, default: 'delivery' },  // delivery / pickup
  cartModel: { type: String, default: 'MALL' },   // MALL / PICKUP_CARD 等
  commonParams: { type: Object, default: () => ({}) },
})

const emit = defineEmits(['checkout', 'change', 'openSku'])

// ====== 内部状态 ======
const sheetVisible = ref(false)

// ====== 派生 computed ======
const cartList = computed(() => cartStore.normalItems.map(item => formatPriceItem(item)))
const invalidList = computed(() => cartStore.invalidItems.map(item => formatPriceItem(item)))
const vipType = computed(() => userStore.userInfo?.type || 'NORMAL_MEMBER')

/** 根据会员类型映射 icon — 非会员返回空 */
const memberIconSrc = computed(() => {
  const t = vipType.value
  const p = `${imgPrefix}wxa4.0/other/`
  if (t === 'PAID_MEMBER') return `${p}plusIcon2.png`
  if (t === 'FRANCHISEE_MEMBER' || t === 'VIP_MEMBER') return `${p}vipIcon.png`
  if (t === 'SVIP_MEMBER') return `${p}svipIcon-black.png`
  return ''
})
const deliveryTimeDesc = computed(() => cartStore.bundles[0]?.deliveryTimeDesc || '')
const deliveryFeeText = computed(() => {
  const fee = cartStore.cartInfo.deliveryFee
  if (fee === 0) return '免配送费'
  if (fee === undefined) return ''
  return `配送费¥${formatMoney(fee)}`
})
const btnDisabled = computed(() => {
  if (cartNum.value === 0) return true
  return false
})

/** 价格展示: 旧组件里 priceLogic 的精简版 */
const formatPriceItem = (item) => {
  const copy = { ...item }
  // 折扣价 finalPrice — 优先取会员档, 否则取 normalFinalTPrice
  const type = userStore.userInfo?.type
  const svipOrFranchisee = type === 'SVIP_MEMBER' || type === 'FRANCHISEE_MEMBER'
  copy.finalPrice = svipOrFranchisee
    ? (item.svipFinalPrice ?? item.vipFinalPrice ?? item.normalFinalTPrice ?? item.normalFinalPrice ?? 0)
    : (item.finalPrice ?? item.normalFinalTPrice ?? item.normalFinalPrice ?? 0)
  // 划线价: 当前价 < 原价才显示
  copy.showMarketPrice = item.showMarketPrice ?? (copy.normalFinalPrice > copy.finalPrice)
  return copy
}

// ====== 生命周期 ======
onMounted(() => {
  // 仅同步 depotCode 到全局 request 层
  if (props.commonParams.depotCode) setCommonParams({ depotCode: props.commonParams.depotCode })
})

// ====== 方法 ======
const toggleCart = () => {
  sheetVisible.value = !sheetVisible.value
}
const openSku = (item) => {
  sheetVisible.value = false
  emit('openSku', item)
}

const settlement = () => {
  if (btnDisabled.value) { toast('请选择商品'); return }
  emit('checkout')
}

const selectProduct = async (product) => {
  product.selected = !product.selected
  const data = {
    depotProduct: false, fastMode: true, cartModel: props.cartModel, channel: 'WXA',
    products: [{ productCode: product.productCode, group: 'GROUP_DEPOT' }],
    selected: product.selected,
  }
  await cartStore.selectItem(data, { commonParams: props.commonParams })
  emit('change')
}

const changeAmount = async (item, nextAmount) => {
  // 降到 0 → 删商品
  if (nextAmount <= 0) {
    uni.showModal({
      title: '提示', content: '是否删除该商品？',
      success: async (res) => {
        if (!res.confirm) { item.amount = 1; return }
        try {
          await cartStore.deleteItems({
            depotProduct: false, fastMode: true, cartModel: props.cartModel, channel: 'WXA',
            items: [{ productCode: item.productCode, group: 'GROUP_DEPOT' }],
          }, { commonParams: props.commonParams })
          toast('删除成功')
          emit('change')
        } catch (_) { /* Toast 已弹 */ }
      },
    })
    return
  }
  // 减到 amount 超过原库存时 store 会覆盖并 Toast
  try {
    await cartStore.changeItem({
      depotProduct: false, cartModel: props.cartModel, channel: 'WXA',
      productCode: item.productCode,
      quantity: nextAmount,
      scale: 'SINGLE',
      iceQuantity: Math.min(nextAmount, item.iceQuantity || 0),
      fastMode: true,
    }, { commonParams: props.commonParams })
    emit('change')
  } catch (err) {
    // 库存不足时恢复
    if (err?.data?.msg) item.amount = Number(err.data.msg.replace(/\D+/g, '')) || item.amount
  }
}

const delProduct = (productCode, isInvalid = false) => {
  const group = isInvalid ? 'GROUP_INVALIDATE' : 'GROUP_DEPOT'
  uni.showModal({
    title: '提示', content: '是否确定删除该商品',
    success: async (res) => {
      if (!res.confirm) return
      try {
        await cartStore.deleteItems({
          depotProduct: false, fastMode: true, cartModel: props.cartModel, channel: 'WXA',
          items: [{ productCode, group }],
        }, { commonParams: props.commonParams })
        toast('删除成功')
        emit('change')
      } catch (_) { /* Toast 已弹 */ }
    },
  })
}

const clearCart = async (group = 'GROUP_DEPOT') => {
  const list = group === 'GROUP_DEPOT' ? cartList.value : invalidList.value
  if (!list.length) return
  const items = list.map(item => ({ productCode: item.productCode, group }))
  try {
    await cartStore.deleteItems({
      depotProduct: false, fastMode: true, cartModel: props.cartModel, channel: 'WXA', items,
    }, { commonParams: props.commonParams })
    sheetVisible.value = false
    toast('清除成功')
    emit('change')
  } catch (_) { /* Toast 已弹 */ }
}
</script>

<style scoped>
/* ====== 结算栏 (position:fixed bottom) ====== */
.shop-cart-bar {
  position: fixed;
  bottom: 42rpx;
  left: 0;
  right: 0;
  z-index: 101;
  width: 100%;
  height: 120rpx;
  padding: 0 24rpx;
  box-sizing: border-box;
  transition: bottom 0.6s ease-in-out;
}

.jiesuan {
  display: flex;
  align-items: center;
  height: 120rpx;
  padding: 0 16rpx 0 32rpx;
  background-color: #fff;
  border-radius: 56rpx 56rpx 12rpx 56rpx;
  box-shadow: 0 12rpx 32rpx 0 rgba(18, 47, 178, 0.12);
}

/* 购物车图标 */
.shopping-cart {
  position: relative;
  width: 61rpx;
  height: 65rpx;
  flex-shrink: 0;
  background: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/takeout/settleAccounts-shopping-cart.png") center;
  background-size: cover;
}

.shopping-cart .num-icon {
  position: absolute;
  top: -8rpx;
  right: -13rpx;
  min-width: 30rpx;
  height: 30rpx;
  padding: 0 4rpx;
  line-height: 30rpx;
  text-align: center;
  font-size: 22rpx;
  font-weight: 700;
  color: #FFD01C;
  background-color: #241DC2;
  border-radius: 15rpx;
}

/* 价格区 */
.price-count {
  flex: 1;
  min-width: 0;
  margin-left: 18rpx;
}

.price-count .totalprice {
  display: block;
  line-height: 40rpx;
  font-size: 40rpx;
  font-weight: 600;
  color: #241DC2;
}

.yen {
  font-size: 24rpx;
}

.price-count .describe {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6rpx;
  margin-top: 6rpx;
  font-size: 20rpx;
  color: #666;
}

.price-count .deliveryFeeTip {
  position: relative;
  padding-right: 10rpx;
  margin-right: 4rpx;
}

.price-count .deliveryFeeTip::after {
  content: '';
  position: absolute;
  right: 0;
  top: 2rpx;
  width: 1rpx;
  height: 20rpx;
  background-color: #666;
}

/* 结算按钮 */
.btn-settlement {
  flex-shrink: 0;
  width: 164rpx;
  height: 88rpx;
  line-height: 88rpx;
  text-align: center;
  font-size: 0;
  background: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/takeout/settleAccounts-qujiesuan.png") center;
  background-size: 100% 100%;
  border: none;
  border-radius: 56rpx 56rpx 12rpx 56rpx;
}

.btn-settlement.disabled {
  font-size: 28rpx;
  font-weight: 700;
  color: #fff;
  background-image: none;
  background-color: #CCC;
  padding: 0 12rpx;
}

/* ====== 购物车弹层 ====== */
.cart-root {
  max-height: 75vh;
}

.cart-bottom {
  height: 140rpx;
}

/* 弹层头部 */
.cart-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 88rpx;
  padding: 0 32rpx;
}

.head-left {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.head-left .title {
  font-size: 32rpx;
  font-weight: 500;
  line-height: 48rpx;
}

.delivery-desc {
  font-size: 24rpx;
  font-weight: 500;
  color: #999;
  padding-left: 12rpx;
}

.clear-btn {
  font-size: 24rpx;
  font-weight: 500;
  color: #757575;
}

/* 内容滚动区 */
.cart-scroll {
  max-height: 750rpx;
  padding: 12rpx 32rpx;
}

/* 商品列表 */
.product-list .product-child+.product-child {
  margin-top: 32rpx;
}

.product-content {
  display: flex;
  align-items: flex-start;
  padding: 10rpx 0;
}

/* 复选框 */
.checkbox {
  flex-shrink: 0;
  transform: translateY(68rpx);
  width: 48rpx;
  height: 48rpx;
  margin-right: 16rpx;
  background: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/checkbox.png") center / 100%;
}

.checkbox.selected {
  background-image: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/checkbox-checked.png");
}

.checkbox.disable {
  background-image: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/checkbox-disable.png");
}

/* 商品图 */
.imgbox {
  flex-shrink: 0;
  position: relative;
  width: 184rpx;
  height: 184rpx;
  background-color: #F6F6F6;
  border-radius: 8rpx;
  overflow: hidden;
}

.goods-img {
  width: 100%;
  height: 100%;
}

.imgbox .invalid-msg {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 44rpx;
  line-height: 44rpx;
  text-align: center;
  font-size: 24rpx;
  color: #fff;
  background-color: rgba(17, 17, 17, 0.6);
}

/* 商品右侧信息 */
.product-right {
  flex: 1;
  min-width: 0;
  margin-left: 16rpx;
}

.goods-name {
  display: block;
  line-height: 36rpx;
  font-size: 24rpx;
  font-weight: 500;
}

.sku-info {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-top: 8rpx;
  font-size: 24rpx;
  color: #999;
}

.sku-info .iced {
  font-weight: 500;
  color: #241DC2;
}

.price-box {
  display: flex;
  align-items: center;
  gap: 4rpx;
  margin-top: 16rpx;
}

.price-label {
  height: 32rpx;
}

.price {
  font-size: 32rpx;
  font-weight: 600;
  color: #241DC2;
}

.original-price {
  display: flex;
  align-items: center;
  margin-top: 4rpx;
  font-size: 20rpx;
  color: #999;
  text-decoration: line-through;
}

/* stepper */
.sku-stepper {
  display: flex;
  align-items: center;
  margin-left: auto;
}

.stepper-btn {
  width: 52rpx;
  height: 52rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2rpx solid #ddd;
  background: #fff;
  font-size: 32rpx;
  color: #111;
  line-height: 1;
}

.stepper-btn:first-child {
  border-radius: 8rpx 0 0 8rpx;
}

.stepper-btn:last-child {
  border-radius: 0 8rpx 8rpx 0;
}

.stepper-btn.disabled {
  opacity: 0.3;
}

.stepper-num {
  width: 72rpx;
  height: 52rpx;
  line-height: 48rpx;
  text-align: center;
  font-size: 26rpx;
  font-weight: 600;
  border-top: 2rpx solid #ddd;
  border-bottom: 2rpx solid #ddd;
  background: #fff;
}

/* 滑动删除 */
.btn-del {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 136rpx;
  height: 100%;
  margin-left: 32rpx;
  background-color: #FF1B1B;
  border-radius: 0 12rpx 12rpx 0;
  font-size: 0;
}

.btn-del::after {
  content: '';
  width: 32rpx;
  height: 32rpx;
  background: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/delete.png") center / 100%;
}

/* 失效商品 */
.invalid-section {
  margin-top: 24rpx;
  padding-top: 24rpx;
  border-top: 1rpx solid #f5f5f5;
}

.invalid-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
}

.invalid-header .title {
  font-size: 24rpx;
  font-weight: 500;
}

.product-content.disabled .goods-img {
  opacity: 0.5;
}

.product-content.disabled .product-right {
  opacity: 0.5;
}
</style>
