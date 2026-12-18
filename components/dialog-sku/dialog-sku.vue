<template>
  <half-sheet v-model:show="sheetVisible" :show-close="true" mask-closable>
    <view class="sku-root">
      <!-- 商品信息 -->
      <view class="productinfo">
        <image class="productimg" :src="imgPrefix + (detail.logo || 'wxaNew/tcjk_1.png')" mode="aspectFill" />
        <view class="productchild-right">
          <text class="name">{{ detail.name }}</text>
          <view class="pricebox">
            <text class="price">￥{{ formatMoney(detail.normalFinalTPrice || 0) }}/{{ detail.unitName || '' }}</text>
            <text class="original-price" v-if="detail.showMarketPrice">￥{{ formatMoney(detail.normalFinalPrice || 0) }}</text>
          </view>
          <view class="discount">
            <text v-if="detail.showPlusFinalTPrice" class="discount-chip plus">PLUS ￥{{ formatMoney(detail.plusFinalTPrice || 0) }}</text>
            <text v-if="detail.showVipFinalTPrice" class="discount-chip vip">VIP ￥{{ formatMoney(detail.vipFinalTPrice || 0) }}</text>
            <text v-if="detail.showSvipFinalTPrice" class="discount-chip svip">SVIP ￥{{ formatMoney(detail.svipFinalPrice || 0) }}</text>
          </view>
        </view>
      </view>

      <!-- 规格 / 温度 / 数量 (中间滚动区) -->
      <scroll-view scroll-y class="sku-scroll">
        <view v-if="!detail.isCombo" class="sku-child">
          <view class="header"><text>规格</text></view>
          <view class="optionlist">
            <text class="name" :class="{ active: !isSelectPackage }" @click="isSelectPackage = false">
              1{{ detail.unitName || '' }} ¥{{ formatMoney(detail.actualPrice || 0) }}
            </text>
            <text v-if="detail.packageNumber" class="name" :class="{ active: isSelectPackage }" @click="isSelectPackage = true">
              1{{ detail.unitName || '' }}×{{ detail.packageNumber }}<text v-if="detail.singlePrice"> ¥{{ formatMoney(detail.singlePrice || 0) }}</text>
            </text>
          </view>
        </view>

        <view v-if="detail.showIce" class="sku-child">
          <view class="header"><text>温度</text></view>
          <view class="optionlist">
            <text class="name" :class="{ active: iceMode === 'all' }" @click="iceMode = 'all'">全冰镇</text>
            <text class="name" :class="{ active: iceMode === 'none' }" @click="iceMode = 'none'">全常温</text>
            <text class="name" :class="{ active: iceMode === 'half' }" @click="iceMode = 'half'">一半冰一半常</text>
          </view>
        </view>

        <view class="sku-child">
          <view class="header"><text>数量</text></view>
          <view class="stepper">
            <view class="stepper-btn" :class="{ disabled: quantity <= 1 }" @click="quantity > 1 && quantity--">
              <text>-</text>
            </view>
            <text class="stepper-num">{{ quantity }}</text>
            <view class="stepper-btn" :class="{ disabled: quantity >= maxQuantity }" @click="quantity < maxQuantity && quantity++">
              <text>+</text>
            </view>
          </view>
        </view>
      </scroll-view>

      <!-- 底部按钮 -->
      <view class="bottombox" v-if="!isBuyNow">
        <button class="btn-add-shop" @click="onAddToCart">{{ btnAddShopText }}</button>
        <button class="btn-buy-now" @click="onBuyNow">立即购买</button>
      </view>
      <view class="bottombox" v-else>
        <button class="btn-buy-now btn-buy-now-full" @click="onBuyNow">立即购买</button>
      </view>
    </view>
  </half-sheet>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { formatMoney, toast } from '@/utils'
import { useCartStore } from '@/store'

const cartStore = useCartStore()
const imgPrefix = import.meta.env.VITE_IMG_PREFIX

const props = defineProps({
  show: { type: Boolean, default: false },
  skuDetail: { type: Object, default: () => ({}) },
  skuClassify: { type: Array, default: () => [] },
  commonParams: { type: Object, default: () => ({}) },
  btnAddShopText: { type: String, default: '加入购物车' },
  isBuyNow: { type: Boolean, default: false },
  canBuyNow: { type: Boolean, default: true },
  buyNowUrl: { type: String, default: '/pages-sub/takeout/confirmOrder/index' },
})

const emit = defineEmits(['update:show', 'close', 'addSuccess'])

const sheetVisible = computed({
  get: () => props.show,
  set: (val) => emit('update:show', val),
})

const detail = ref({})
const isSelectPackage = ref(false)
const iceMode = ref('all')
const quantity = ref(1)
const maxQuantity = ref(99)

watch(() => props.skuDetail, (val) => {
  if (val && Object.keys(val).length) {
    detail.value = val
    isSelectPackage.value = false
    iceMode.value = val.showIce ? 'all' : 'none'
    quantity.value = 1
    maxQuantity.value = val.buyLimit || val.maxBuy || 99
  }
}, { immediate: true })

/** 组装 cart/addShopCartItem 入参 — 保持和旧接口契约一致 */
const buildCartPayload = () => ({
  productCode: detail.value.productCode,
  amount: quantity.value,
  isCombo: detail.value.isCombo || false,
  singlePackage: isSelectPackage.value ? (detail.value.packageNumber || 0) : 0,
  isShowIce: iceMode.value === 'all' ? 1 : iceMode.value === 'none' ? 0 : 2,
  depotCode: detail.value.depotCode || props.commonParams.depotCode,
  // commonParams 里的经纬度由 request 拦截器自动注入
})

const onAddToCart = async () => {
  try {
    await cartStore.addItem(buildCartPayload())
    toast('已加入购物车')
    emit('addSuccess')
    emit('update:show', false)
  } catch (_) { /* request 拦截器已弹 Toast */ }
}

const onBuyNow = async () => {
  try {
    await cartStore.addItem(buildCartPayload())
    emit('addSuccess')
    emit('update:show', false)
    uni.navigateTo({ url: props.buyNowUrl })
  } catch (_) { }
}
</script>

<style scoped>
.sku-root { padding: 32rpx 32rpx 16rpx; display: flex; flex-direction: column; }

/* 商品信息 */
.productinfo { display: flex; gap: 24rpx; }
.productimg { width: 160rpx; height: 160rpx; border-radius: 12rpx; background: #f5f5f5; flex-shrink: 0; }
.productchild-right { display: flex; flex-direction: column; justify-content: space-between; min-width: 0; flex: 1; }
.name { font-size: 28rpx; font-weight: 600; line-height: 1.4; }
.pricebox { display: flex; align-items: baseline; gap: 12rpx; flex-wrap: wrap; }
.price { font-size: 32rpx; color: #241DC2; font-weight: 700; }
.original-price { font-size: 24rpx; color: #999; text-decoration: line-through; }
.discount { display: flex; gap: 8rpx; flex-wrap: wrap; margin-top: 4rpx; }
.discount-chip { font-size: 20rpx; padding: 2rpx 12rpx; border-radius: 4rpx; }
.discount-chip.plus { color: #265EF9; background: #EFF4FE; }
.discount-chip.vip { color: #493420; background: #E0CAB4; }
.discount-chip.svip { color: #050A11; background: linear-gradient(113.94deg, #E2E0FC 23.48%, #C4CFF6 56.16%, #FBF2E0 81.59%); }

/* 中间滚动 */
.sku-scroll { flex: 1; margin-top: 32rpx; max-height: 480rpx; }
.sku-child + .sku-child { margin-top: 24rpx; }
.header { font-size: 26rpx; font-weight: 600; margin-bottom: 16rpx; }
.optionlist { display: flex; gap: 16rpx; flex-wrap: wrap; }
.name { font-size: 24rpx; padding: 12rpx 24rpx; border-radius: 8rpx; background: #f5f5f5; color: #333; }
.name.active { background: #241DC2; color: #fff; }

/* 数量步进器 */
.stepper { display: flex; align-items: center; gap: 0; }
.stepper-btn {
  width: 60rpx; height: 60rpx; display: flex; align-items: center; justify-content: center;
  border: 2rpx solid #ddd; color: #333; font-size: 32rpx; font-weight: 500;
}
.stepper-btn:first-child { border-radius: 8rpx 0 0 8rpx; }
.stepper-btn:last-child { border-radius: 0 8rpx 8rpx 0; }
.stepper-btn.disabled { opacity: 0.3; }
.stepper-num {
  width: 80rpx; height: 60rpx; line-height: 60rpx; text-align: center;
  border-top: 2rpx solid #ddd; border-bottom: 2rpx solid #ddd; font-size: 26rpx;
}

/* 底部按钮 */
.bottombox { display: flex; gap: 24rpx; padding-top: 24rpx; }
.bottombox button { flex: 1; height: 80rpx; line-height: 80rpx; font-size: 28rpx; font-weight: 700; border: none; border-radius: 40rpx; padding: 0; }
.bottombox button::after { border: none; }
.btn-add-shop { color: #241DC2; background: #fff; border: 2rpx solid #241DC2 !important; }
.btn-buy-now { color: #fff; background: #241DC2; }
.btn-buy-now-full { width: 100%; flex: none; }
</style>
