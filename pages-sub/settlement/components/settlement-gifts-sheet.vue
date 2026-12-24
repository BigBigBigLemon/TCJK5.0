<template>
  <half-sheet v-model:show="visible" :title="''" :show-close="false" max-height="85vh">
    <view class="st-popup-close" @click="visible = false">
      <uni-icons type="closeempty" size="36" color="#111"></uni-icons>
    </view>
    <text class="st-popup-title">{{ title }}</text>
    <text class="st-max-buy-tip" v-if="tipText">{{ tipText }}</text>
    <text class="manjiantip" v-if="mode === 'specialPurchase' && purchaseContent">{{ purchaseContent }}</text>

    <scroll-view scroll-y type="list" class="product-scroll">
      <view
        class="product-child"
        v-for="(item, index) in productList"
        :key="item.productCode || item.id || index"
        :class="{ 'product-child--soldout': item.stockQuantity === 0 }"
      >
        <view
          class="st-checkbox st-checkbox--large product-checkbox"
          :class="{
            'st-checkbox--checked': item.checked,
            'st-checkbox--disabled': item.stockQuantity === 0 || (mode === 'specialPurchase' && !purchaseSecond),
          }"
          v-if="!isAllGift"
          @click="handleToggle(item)"
        ></view>

        <view class="st-product-imgbox">
          <image class="st-product-img" lazy-load :lazy-load-margin="0" :src="imgPrefix + (item.logo || 'wxaNew/tcjk_1.png')" mode="aspectFill"></image>
          <text class="st-product-soldout" v-if="item.stockQuantity === 0">售罄</text>
        </view>

        <view class="st-product-info">
          <text class="st-product-name">{{ item.giftName || item.productName }}</text>
          <text class="st-product-remaining">剩余：{{ item.stockQuantity }}</text>

          <template v-if="mode === 'specialPurchase'">
            <text class="st-product-price"><text class="st-product-yen">￥</text>{{ formatMoney(item.marketPrice) }}</text>
            <text class="jiagou-price">加购价<text class="jiagou-price-num"><text class="jiagou-price-yen">￥</text>{{ formatMoney(item.price) }}</text></text>
            <quantity-stepper
              class="product-stepper"
              v-if="item.stockQuantity > 0"
              :value="item.selectAmount || 0"
              :min="0"
              :max="item.stockQuantity"
              @change="(val) => handleNumber(item, val)"
            />
          </template>

          <template v-else-if="mode === 'raisePrice'">
            <view class="pricebox">
              <text class="st-product-price"><text class="st-product-yen">￥</text>{{ formatMoney(item.price) }}</text>
              <text class="original-price" v-if="item.price < item.memberPrice">￥{{ formatMoney(item.memberPrice) }}</text>
            </view>
          </template>

          <template v-else>
            <text class="st-product-price"><text class="st-product-yen">￥</text>{{ formatMoney(item.price) }}</text>
            <quantity-stepper
              class="product-stepper"
              v-if="!isAllGift && item.stockQuantity > 0"
              :value="item.selectAmount || 0"
              :min="0"
              :max="item.stockQuantity"
              @change="(val) => handleNumber(item, val)"
            />
          </template>
        </view>
      </view>
      <empty-data v-if="!productList.length" first-line="暂无可选商品" />
    </scroll-view>

    <view class="special-btnview" v-if="mode === 'specialPurchase'">
      <view class="st-btn st-btn--plain" @click="visible = false">取消</view>
      <view class="st-btn" @click="handleConfirm">继续提交订单</view>
    </view>
    <view class="st-bottom-bar" v-else>
      <text class="bar-summary">换购小记：共{{ checkedCount }}种</text>
      <view class="st-btn st-btn--fixed-width" @click="handleConfirm">确定</view>
    </view>
  </half-sheet>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { formatMoney, toast } from '@/utils'
import QuantityStepper from './quantity-stepper.vue'

/** 赠品 / 加价换购 / 特惠加价购统一选择弹层 (复用旧 DialogGifts / DialogJiaGouGoods / DialogTeHuiJiaJiaGou) */
const props = defineProps({
  show: { type: Boolean, default: false },
  mode: { type: String, default: 'gift' }, // gift | raisePrice | specialPurchase
  title: { type: String, default: '选择赠品' },
  list: { type: Array, default: () => [] },
  selected: { type: Array, default: () => [] },
  presentType: { type: String, default: 'LIMIT_NUM' }, // ALL | CYCLE | LIMIT_NUM
  maxNum: { type: Number, default: 0 },
  purchaseSecond: { type: Number, default: 0 },
  purchaseContent: { type: String, default: '' },
  isOverLimit: { type: Boolean, default: false },
})
const emit = defineEmits(['update:show', 'confirm'])

const visible = computed({
  get: () => props.show,
  set: (val) => emit('update:show', val),
})
const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const productList = ref([])

const isAllGift = computed(() => props.mode === 'gift' && props.presentType === 'ALL')
const maxLimit = computed(() => props.mode === 'specialPurchase'
  ? (Number(props.purchaseSecond) || 0)
  : (Number(props.maxNum) || 0)
)
const totalSelected = computed(() =>
  productList.value.reduce((sum, item) => sum + (Number(item.selectAmount) || 0), 0)
)
const checkedCount = computed(() => productList.value.filter((item) => item.checked).length)
const tipText = computed(() => {
  if (props.mode === 'specialPurchase') return `以下商品最多可选择 ${props.purchaseSecond} 件，特惠商品数量有限买到即省`
  if (props.mode === 'gift' && isAllGift.value) return '以下为活动赠品，赠品数量有限赠完为止'
  if (props.mode === 'gift' && props.isOverLimit) return '赠品已赠完，尽情期待下次活动哦~'
  if (props.mode === 'gift') return `请在以下商品中最多选择 ${props.maxNum} 件，赠品商品数量有限赠完为止`
  return '请选择一件加价换购商品'
})

const normalizeList = () => {
  productList.value = (props.list || []).map((item) => {
    const prev = (props.selected || []).find((s) => s.productCode === item.productCode)
    const checked = !!prev || isAllGift.value
    const selectAmount = isAllGift.value
      ? 1
      : (prev?.quantity ? prev.quantity / (item.complimentaryQuantityStep || 1) : (prev ? 1 : 0))
    return { ...item, checked, selectAmount }
  })
}

watch(() => props.show, (val) => {
  if (val) normalizeList()
})

const checkLimit = (nextTotal) => {
  if (maxLimit.value > 0 && nextTotal > maxLimit.value) {
    toast(`商品最多可选择${maxLimit.value}件`)
    return false
  }
  return true
}

const handleToggle = (item) => {
  if (item.stockQuantity === 0 || isAllGift.value) return
  if (props.mode === 'raisePrice') {
    productList.value.forEach((p) => { p.checked = p.productCode === item.productCode })
    return
  }
  if (props.mode === 'specialPurchase' && !props.purchaseSecond) return
  if (item.checked) {
    item.checked = false
    item.selectAmount = 0
    return
  }
  if (!checkLimit(totalSelected.value + 1)) return
  item.checked = true
  item.selectAmount = 1
}

const handleNumber = (item, amount) => {
  const others = totalSelected.value - (Number(item.selectAmount) || 0)
  if (!checkLimit(others + amount)) return
  item.selectAmount = amount
  item.checked = amount > 0
}

const handleConfirm = () => {
  let result = []
  if (props.mode === 'raisePrice') {
    result = productList.value.filter((item) => item.checked).map((item) => ({
      productCode: item.productCode,
      productName: item.productName,
      logo: item.logo,
    }))
  } else if (props.mode === 'specialPurchase') {
    result = productList.value.filter((item) => item.selectAmount > 0).map((item) => ({
      ...item,
      quantity: item.selectAmount,
    }))
  } else if (isAllGift.value) {
    result = productList.value.map((item) => ({
      ...item,
      quantity: item.complimentaryQuantityStep || 1,
    }))
  } else {
    result = productList.value.filter((item) => item.checked).map((item) => ({
      ...item,
      quantity: (item.selectAmount || 1) * (item.complimentaryQuantityStep || 1),
    }))
  }
  if (props.mode !== 'specialPurchase' && !result.length) {
    toast('请至少选择一个赠品')
    return
  }
  emit('confirm', result)
  visible.value = false
}
</script>

<style scoped>
.product-scroll {
  max-height: 650rpx;
  padding: 0 32rpx 32rpx;
  margin-top: 8rpx;
}
.product-child {
  display: flex;
  margin-top: 24rpx;
  overflow: hidden;
}
.product-child--soldout .st-product-img,
.product-child--soldout .st-product-info {
  opacity: 0.5;
}
.manjiantip {
  display: block;
  margin-top: 24rpx;
  line-height: 36rpx;
  text-align: center;
  font-size: 24rpx;
  color: #999;
}
.pricebox {
  display: flex;
  align-items: center;
  margin-top: 32rpx;
}
.original-price {
  margin-left: 4rpx;
  text-decoration: line-through;
  font-size: 20rpx;
  color: #757575;
}
.jiagou-price {
  display: flex;
  align-items: center;
  height: 30rpx;
  margin-top: 16rpx;
  font-size: 20rpx;
  color: #ff581b;
}
.jiagou-price-num {
  font-size: 24rpx;
  font-weight: 600;
  color: #ff581b;
}
.jiagou-price-yen {
  font-size: 20rpx;
  font-weight: 700;
}
.product-checkbox {
  margin-top: 68rpx;
}
.product-stepper {
  position: absolute;
  right: 0;
  bottom: 0;
}
.bar-summary {
  font-size: 24rpx;
  font-weight: 500;
  color: #999;
}
.special-btnview {
  display: flex;
  padding: 24rpx 64rpx 0;
  gap: 22rpx;
}
</style>
