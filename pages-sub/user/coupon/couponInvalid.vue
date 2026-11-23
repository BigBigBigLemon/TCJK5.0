<template>
  <custom-navbar title="失效优惠券" />
  <view class="root">
    <view class="contTpp">
      <view class="tabItem" v-for="(tab, idx) in tabs" :key="tab.key" :class="{ tabAct: currentIdx === idx }"
        @click="switchTab(idx)">{{ tab.label }}</view>
    </view>

    <view class="list">
      <view class="listBox" v-if="list.length">
        <view class="listItem" v-for="item in list" :key="itemKey(item)">
          <view class="priceBox" :style="{ backgroundImage: `url(${bgImg})` }" :class="{ loseefficacy: isInvalid }">
            <!-- 自营券: promotionTypeCode + faceValue -->
            <template v-if="channel === 'self'">
              <view class="price num-font">
                <text class="price-unit">{{ formatCouponUnit(item) }}</text>
                {{ formatCouponValue(item) }}
              </view>
              <view class="text">{{ item.simpleUsageDesc }}</view>
            </template>
            <!-- 三方券: 直接 couponValue -->
            <template v-else>
              <view class="price num-font">
                <text class="price-unit">￥</text>{{ item.couponValue }}
              </view>
            </template>
          </view>
          <view class="center">
            <view class="title">{{ item.couponName }}</view>
            <view class="time">{{ itemTimeRange(item) }}</view>
            <view class="text">
              <text class="text-label">详细规则</text>
              <uni-icons type="right" size="14" color="#757575" />
            </view>
          </view>
          <view class="tags" :class="currentIdx === 0 ? '' : 'tags2'">
            {{ tabs[currentIdx].label }}
          </view>
        </view>
      </view>
      <empty-data v-else img-url="wxa4.0/noData4.png" first-line="无优惠劵" />
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useCouponStore } from '@/store/coupon'
import {
  formatCouponValue,
  formatCouponUnit,
  SELF_INVALID_MAP,
  THIRD_INVALID_MAP,
} from './constants'

const couponStore = useCouponStore()

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const bgImg = `${imgPrefix}wxa4.0/my/couponBg.png`

// ===== 路由参数 =====
const channel = ref('self')   // 'self' | 'third'

// ===== 状态 =====
const currentIdx = ref(0)
const list = ref([])

// ===== 计算 =====

/** 当前 tab 列表（self=2个 tab, third=3个 tab） */
const tabs = computed(() => {
  return channel.value === 'self' ? SELF_INVALID_MAP : THIRD_INVALID_MAP
})

/** 是否是 tabAct !== 0 的失效态（决定 couponBg2 样式） */
const isInvalid = computed(() => currentIdx.value !== 0)

// ===== helpers =====
const itemKey = (item) => channel.value === 'self' ? item.couponNo : item.couponCode

const itemTimeRange = (item) => {
  if (channel.value === 'self') return `${item.effDate} - ${item.expDate}`
  return `${item.effectiveStartTime} - ${item.effectiveEndTime}`
}

// ===== 方法 =====
const switchTab = (idx) => {
  if (currentIdx.value === idx) return
  currentIdx.value = idx
  loadList()
}

/** 加载列表 — 走 store 缓存 */
const loadList = async () => {
  try {
    const status = tabs.value[currentIdx.value].key
    list.value = await couponStore.fetchMyCoupons(channel.value, status)
  } catch (e) {
    console.error('[couponInvalid loadList]', e)
    list.value = []
  }
}

// ===== 生命周期 =====
onLoad((option) => {
  channel.value = option?.channel === 'third' ? 'third' : 'self'
  currentIdx.value = 0
  loadList()
})
</script>

<style scoped>
.root {
  width: 100vw;
  min-height: 100vh;
  background: #f5f5f5;
}

.contTpp {
  display: flex;
  align-items: center;
  background: #fff;
  padding: 16rpx 32rpx 0;
}

.tabItem {
  color: #111;
  font-size: 28rpx;
  margin-right: 80rpx;
  line-height: 42rpx;
  padding-bottom: 16rpx;
  border-bottom: 4rpx solid #fff;
}

.tabItem.tabAct {
  border-color: #241DC2;
  color: #241DC2;
  font-weight: 700;
}

.list {
  margin-top: 32rpx;
  padding: 0 32rpx;
}

.listItem {
  display: flex;
  align-items: center;
  background: #fff;
  border-radius: 12rpx;
  padding: 24rpx;
  margin-bottom: 32rpx;
  position: relative;
  opacity: 0.65;
}

.priceBox {
  width: 156rpx;
  height: 148rpx;
  background-size: 100% 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

/* 失效态: priceBox 子元素全部变白色 */
.priceBox.loseefficacy {
  background-color: rgba(17, 17, 17, 0.15);
}

.priceBox.loseefficacy .price {
  color: #fff;
}

.priceBox.loseefficacy .price-unit {
  color: #fff;
}

.priceBox.loseefficacy .text {
  color: #fff;
}

.price {
  display: flex;
  color: #241DC2;
  font-size: 64rpx;
  font-weight: 700;
}

.price-unit {
  font-size: 24rpx;
  font-weight: 500;
  position: relative;
  top: 30rpx;
}

/* priceBox 下的简短描述文本 */
.priceBox .text {
  font-size: 20rpx;
  color: #241DC2;
  font-weight: 500;
  line-height: 30rpx;
  padding: 0 10rpx;
  width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.center {
  flex: 1;
  margin: 0 48rpx 0 24rpx;
}

.center .title {
  color: #111;
  font-size: 24rpx;
  font-weight: 500;
  line-height: 36rpx;
}

.center .time {
  font-size: 20rpx;
  margin: 8rpx 0 16rpx;
  color: #999;
}

.center .text {
  display: flex;
  align-items: center;
  gap: 4rpx;
}

.center .text-label {
  color: #757575;
  font-size: 24rpx;
}

.tags {
  position: absolute;
  top: 0;
  right: 0;
  width: 104rpx;
  height: 44rpx;
  background: rgba(255, 208, 28, 0.5);
  color: #111;
  font-size: 24rpx;
  font-weight: 500;
  border-radius: 0 12rpx;
  line-height: 44rpx;
  text-align: center;
}

.tags.tags2 {
  background: rgba(17, 17, 17, 0.15);
}
</style>
