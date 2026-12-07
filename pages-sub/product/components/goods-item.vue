<template>
  <view class="goods-item" @click="onClick">
    <view class="goods-item-img-box flex-shrink-0">
      <image class="goods-item-img" lazy-load :lazy-load-margin="1"
        :src="imgPrefix + (item.logo || 'wxaNew/tcjk_1.png')" mode="aspectFill" />
      <view v-if="item.specialQuantityText" class="goods-item-badge flex-center">
        {{ item.specialQuantityText }}
      </view>
    </view>
    <view class="goods-item-info flex-1">
      <text class="goods-item-title">{{ item.name }}</text>
      <view class="goods-item-tag-row">
        <text v-if="item.showIce" class="goods-item-ice-tag">冰镇</text>
        <text v-if="item.subTitle" class="goods-item-sub">{{ item.subTitle }}</text>
      </view>
      <view v-if="promoTags.length" class="goods-item-promo-row">
        <view v-for="(tag, i) in promoTags" :key="tag + i" class="goods-item-promo-tag">
          <image class="goods-item-promo-edge" :src="imgPrefix + 'wxa4.0/takeout/promotionTag-before.png'"
            mode="scaleToFill" />
          <text class="goods-item-promo-text">{{ tag }}</text>
          <image class="goods-item-promo-edge" :src="imgPrefix + 'wxa4.0/takeout/promotionTag-after.png'"
            mode="scaleToFill" />
        </view>
      </view>
      <view class="goods-item-price-row">
        <text class="goods-item-price num-font">
          <text class="goods-item-price-yuan">￥</text><text>{{ formatMoney(item.normalFinalTPrice) }}</text>
        </text>
        <text v-if="item.showMarketPrice" class="goods-item-original">￥{{ formatMoney(item.normalFinalPrice) }}</text>
      </view>
      <member-price :item="item" />
    </view>
    <!-- 加购按钮: 右下角绝对定位, 阻止冒泡 -->
    <image class="goods-item-add" :src="imgPrefix + 'wxa4.0/takeout/add-purchase.png'" mode="aspectFit"
      @click.stop="onAddCart" />
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { formatMoney } from '@/utils'
import MemberPrice from '@/components/member-price/member-price.vue'

const props = defineProps({
  item: { type: Object, required: true },
})

const emit = defineEmits(['click', 'add-cart'])

const imgPrefix = import.meta.env.VITE_IMG_PREFIX

const promoTags = computed(() => {
  const arr = props.item.productPromotionTag
  if (!Array.isArray(arr)) return []
  return arr.slice(0, 3)
})

const onClick = () => emit('click', props.item.productCode)
const onAddCart = () => emit('add-cart', props.item)
</script>

<style scoped>
.goods-item {
  position: relative;
  /* 作为加购按钮的定位基准 */
  display: flex;
  gap: 20rpx;
  padding: 24rpx 0;
}

.goods-item:not(:first-child) {
  border-top: 1rpx solid #f0f0f0;
}

.goods-item-img-box {
  position: relative;
  width: 184rpx;
  height: 184rpx;
  background-color: #f6f6f6;
  border-radius: 12rpx;
  overflow: hidden;
}

.goods-item-img {
  width: 100%;
  height: 100%;
}

.goods-item-badge {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 44rpx;
  font-size: 22rpx;
  color: #fff;
  background-color: rgba(17, 17, 17, 0.6);
}

.goods-item-info {
  flex: 1;
  min-width: 0;
  margin-right: 56rpx;
  /* 右下角加购按钮占位, 防止价格文字被遮挡 */
}

.goods-item-title {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  overflow: hidden;
  font-size: 24rpx;
  line-height: 40rpx;
  color: #111;
  font-weight: 500;
}

.goods-item-tag-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
  margin-top: 8rpx;
}

.goods-item-ice-tag {
  padding: 2rpx 12rpx;
  font-size: 22rpx;
  font-weight: 500;
  color: #241DC2;
  background-color: #E6F3FF;
  border-radius: 4rpx;
}

.goods-item-sub {
  font-size: 22rpx;
  color: #999;
}

.goods-item-promo-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
  margin-top: 4rpx;
}

.goods-item-promo-tag {
  display: inline-flex;
  align-items: center;
  height: 36rpx;
  font-weight: 500;
  color: #FF581B;
}

.goods-item-promo-edge {
  width: 6px;
  height: 39rpx;
}

.goods-item-promo-text {
  box-sizing: border-box;
  border-top: 1rpx solid #FF581B;
  border-bottom: 1rpx solid #FF581B;
  padding: 0 6rpx;
  font-size: 22rpx;
  line-height: 36rpx;
}

.goods-item-price-row {
  display: flex;
  align-items: baseline;
  margin-top: 16rpx;
}

.goods-item-price {
  font-size: 36rpx;
  font-weight: 700;
  color: #241DC2;
  line-height: 1;
}

.goods-item-price-yuan {
  font-size: 22rpx;
  font-weight: 700;
  margin-right: 2rpx;
}

.goods-item-original {
  margin-left: 10rpx;
  font-size: 22rpx;
  color: #999;
  text-decoration: line-through;
}

.goods-item-add {
  position: absolute;
  right: 0;
  bottom: 24rpx;
  width: 44rpx;
  height: 40rpx;
}
</style>
