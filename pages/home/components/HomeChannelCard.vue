<template>
  <view v-if="item.Type === 'goods'" class="cg-channel__card overflow-hidden" @click="$emit('detail', item)">
    <image class="cg-channel__card-img" :src="item.logo ? imgPrefix + item.logo : ''" mode="widthFix"
      lazy-load />
    <view class="cg-channel__card-title text-clamp-2 text-primary">{{ item.name }}</view>
    <view v-if="item.normalFinalPrice > item.normalFinalTPrice"
      class="cg-channel__card-original text-xs text-tertiary">
      <text>￥{{ priceYuan(item.normalFinalPrice) }}</text>
    </view>
    <view class="cg-channel__card-price text-brand text-xl font-bold">
      <text class="cg-channel__card-yuan text-xs font-bold">￥</text>{{ priceYuan(item.normalFinalTPrice) }}
    </view>
  </view>
  <view v-else-if="item.Type === 'advs'" class="cg-channel__card cg-channel__card--adv"
    @click="$emit('adv', item)">
    <image v-if="item.Advcon?.[0]?.Pic" class="cg-channel__adv-img" :src="item.Advcon[0].Pic"
      mode="widthFix" lazy-load />
  </view>
</template>

<script setup>
const props = defineProps({ item: { type: Object, required: true } })
const imgPrefix = import.meta.env.VITE_IMG_PREFIX

const priceYuan = (fen) => (fen / 100).toFixed(2)
defineEmits(['detail', 'adv'])
</script>

<style scoped>
.cg-channel__card {
  border-radius: 16rpx;
  overflow: hidden;
}

.cg-channel__card-img {
  width: 100%;
  min-height: 300rpx;
  border-radius: 16rpx 16rpx 0 0;
  background: #f5f5f5;
}

.cg-channel__card-title {
  font-size: 24rpx;
  line-height: 32rpx;
  display: -webkit-box;
  line-clamp: 2;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-top: 8rpx;
  padding: 0 8rpx;
  word-break: break-all;
}

.cg-channel__card-original {
  padding: 0 8rpx;
  margin-top: 4rpx;
  font-size: 20rpx;
  text-decoration: line-through;
}

.cg-channel__card-price {
  padding: 0 8rpx;
  margin-top: 4rpx;
  font-size: 32rpx;
  font-weight: 700;
}

.cg-channel__card-yuan {
  font-size: 20rpx;
  font-weight: 700;
}

.cg-channel__adv-img {
  width: 100%;
  border-radius: 16rpx;
  background: #f5f5f5;
}
</style>
