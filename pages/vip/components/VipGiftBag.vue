<template>
  <view class="bag">
    <!-- 标题行 -->
    <view class="bag-head">
      <view class="bag-title">会员专属券包</view>
      <view v-if="giftBagAll" class="bag-sub">¥{{ giftBagAll / 100 }}通用券！红白洋啤都能省！</view>
    </view>

    <!-- 2 张方券 grid -->
    <view v-if="firstTwoCoupons.length" class="bag-grid">
      <view
        v-for="item in firstTwoCoupons"
        :key="item.eventId"
        class="bag-coupon"
        :class="{ received: couponReceived }"
        @click="!couponReceived && $emit('receive')"
      >
        <view class="bag-c-left">
          <view class="bag-c-name">{{ item.typeName }}</view>
          <view class="bag-c-num" v-if="item.promotionTypeCode !== 'DISCOUNT'">￥{{ item.faceValue / 100 }}</view>
          <view class="bag-c-num" v-else>{{ (item.faceValue / 10).toFixed(1) }}折</view>
          <view class="bag-c-cond">{{ item.conditionMoney || '' }}</view>
        </view>
        <view class="bag-c-right">
          <text v-if="couponReceived">已领取</text>
          <text v-else>一键领取</text>
        </view>
      </view>
    </view>

    <!-- 空态 -->
    <view v-else class="bag-empty">
      <uni-icons type="cart" size="64" color="#ccc" />
      <text>暂无券包</text>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  giftBagAll: { type: Number, default: 0 },
  couponReceived: { type: Boolean, default: false },
  giftBagRaw: { type: Array, default: () => [] },
})

defineEmits(['receive'])
const firstTwoCoupons = computed(() => props.giftBagRaw.slice(0, 2))
</script>

<style scoped></style>
