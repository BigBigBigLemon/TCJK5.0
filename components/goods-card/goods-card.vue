<template>
  <view class="goods-card" @click="handleTap">
    <view class="goods-card__img-box" :class="{ 'goods-card__img-box--fixed': fixedImgHeight }">
      <image class="goods-card__img" :src="imgPrefix + (item.logo || FALLBACK_IMG)" mode="aspectFill" lazy-load />
    </view>
    <view class="goods-card__info">
      <text class="goods-card__name" max-lines="2" overflow="ellipsis">{{ item.name }}</text>
      <view v-if="showTags && (item.showIce || item.productPromotionTag?.length)" class="goods-card__tags">
        <text v-if="item.showIce" class="goods-card__iced">冰镇</text>
        <text v-for="(tag, i) in item.productPromotionTag.slice(0, 3)" :key="i" class="goods-card__promo-tag">{{ tag
          }}</text>
      </view>
      <view class="goods-card__price-row">
        <text class="goods-card__price"><text class="yen">￥</text><text class="num-font">{{
          formatMoney(item.normalFinalTPrice) }}</text></text>
        <text v-if="item.normalFinalPrice > item.normalFinalTPrice" class="goods-card__original"><text
            class="yen">￥</text><text class="num-font">{{ formatMoney(item.normalFinalPrice) }}</text></text>
      </view>
      <member-price :item="item" />
      <view v-if="hasDiscount" class="goods-card__discount">
        <text v-if="item.showPlusFinalTPrice" class="discount-badge discount-badge--plus num-font">￥{{
          formatMoney(item.plusFinalTPrice) }}</text>
        <text v-if="item.showVipFinalTPrice" class="discount-badge discount-badge--vip num-font">￥{{
          formatMoney(item.vipFinalTPrice) }}</text>
        <text v-if="item.showSvipFinalTPrice" class="discount-badge discount-badge--svip num-font">￥{{
          formatMoney(item.svipFinalPrice) }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { formatMoney } from '@/utils'

const props = defineProps({
  item: { type: Object, required: true },
  showTags: { type: Boolean, default: true },
  fixedImgHeight: { type: Boolean, default: true },
})

const emit = defineEmits(['click'])

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const FALLBACK_IMG = 'wxaNew/tcjk_1.png'

const hasDiscount = computed(() =>
  props.item.showPlusFinalTPrice || props.item.showVipFinalTPrice || props.item.showSvipFinalTPrice
)

const handleTap = () => emit('click', props.item)
</script>

<style scoped>
.goods-card {
  background-color: #fff;
  border-radius: 10rpx;
  overflow: hidden;
  border: 1rpx solid rgba(0, 0, 0, 0.06);
  min-height: 410rpx;
}

.goods-card__img-box {
  position: relative;
  width: 100%;
  padding-top: 100%;
  background-color: #fff;
}

.goods-card__img-box--fixed {
  padding-top: 0;
  height: 218rpx;
}

.goods-card__img {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.goods-card__img-box--fixed .goods-card__img {
  position: static;
}

.goods-card__info {
  padding: 12rpx 16rpx 0;
}

.goods-card__name {
  font-size: 24rpx;
  line-height: 36rpx;
  color: #111;
  overflow: hidden;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
}

.goods-card__tags {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  margin-top: 8rpx;
  gap: 8rpx;
}

.goods-card__iced {
  font-size: 20rpx;
  color: #fff;
  padding: 0 10rpx;
  height: 32rpx;
  line-height: 32rpx;
  background: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/iced.png") center no-repeat;
  background-size: 100% 100%;
  text-indent: -999rpx;
  width: 68rpx;
}

.goods-card__promo-tag {
  font-size: 18rpx;
  color: #fff;
  background-image: url('/static/images/other/tab-bg.png');
  background-size: 100% 100%;
  padding: 2rpx 12rpx;
  height: 32rpx;
  line-height: 32rpx;
  border-radius: 4rpx;
}

.goods-card__price-row {
  display: flex;
  align-items: baseline;
  margin-top: 8rpx;
}

.goods-card__price {
  font-size: 32rpx;
  font-weight: 700;
  color: #241DC2;
}

.goods-card__original {
  margin-left: 4rpx;
  font-size: 20rpx;
  color: #999;
  text-decoration: line-through;
}

.goods-card__discount {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6rpx;
  margin-top: 8rpx;
}

.discount-badge {
  display: inline-flex;
  align-items: center;
  font-size: 18rpx;
  font-weight: 700;
  height: 32rpx;
  padding: 0 12rpx;
  border-radius: 16rpx;
  box-sizing: border-box;
}

.discount-badge--plus {
  color: #4B2600;
  background-color: #FFD293;
}

.discount-badge--vip {
  color: #FFD293;
  background-color: #373944;
}

.discount-badge--svip {
  color: #C4CFF6;
  background-color: #2A354F;
}
</style>
