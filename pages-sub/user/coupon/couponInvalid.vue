<template>
  <view class="root">
    <view class="contTpp">
      <view
        class="tabItem"
        v-for="(tab, idx) in tabs"
        :key="tab.key"
        :class="{ tabAct: currentIdx === idx }"
        @click="switchTab(idx)"
      >{{ tab.label }}</view>
    </view>

    <view class="list">
      <view class="listBox" v-if="list.length">
        <view class="listItem" v-for="item in list" :key="itemKey(item)">
          <view
            class="priceBox"
            :style="{ backgroundImage: `url(${bgImg})` }"
            :class="{ loseefficacy: isInvalid }"
          >
            <!-- 自营券: promotionTypeCode + faceValue -->
            <template v-if="channel === 'self'">
              <view class="price nf700">
                <text>{{ formatCouponUnit(item) }}</text>
                {{ formatCouponValue(item) }}
              </view>
              <view class="text">{{ item.simpleUsageDesc }}</view>
            </template>
            <!-- 三方券: 直接 couponValue -->
            <template v-else>
              <view class="price nf700">
                <text>￥</text>{{ item.couponValue }}
              </view>
            </template>
          </view>
          <view class="center">
            <view class="title">{{ item.couponName }}</view>
            <view class="time">{{ itemTimeRange(item) }}</view>
            <view class="text">
              <text>详细规则</text>
              <uni-icons type="right" size="14" color="#757575" />
            </view>
          </view>
          <view class="tags" :class="currentIdx === 0 ? '' : 'tags2'">
            {{ tabs[currentIdx].label }}
          </view>
        </view>
      </view>
      <noData v-else :imgUrl="`${imgPrefix}wxa4.0/noData4.png`" textData="无优惠劵" />
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getMyCouponList, getMyThirdCouponList } from '@/api/coupon'
import {
  formatCouponValue,
  formatCouponUnit,
  SELF_INVALID_MAP,
  THIRD_INVALID_MAP,
} from './constants'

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
  currentIdx.value = idx
  loadList()
}

const loadList = async () => {
  try {
    const key = tabs.value[currentIdx.value].key
    if (channel.value === 'self') {
      const res = await getMyCouponList({ page: 0, size: 50, status: key })
      list.value = res?.content || []
    } else {
      const res = await getMyThirdCouponList({ lifecycleType: key })
      list.value = res || []
    }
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

<style lang="less" scoped>
.root {
  width: 100vw;
  min-height: 100vh;
  background: #f5f5f5;

  .contTpp {
    display: flex;
    align-items: center;
    background: #fff;
    padding: 16rpx 32rpx 0;

    .tabItem {
      color: #111; font-size: 28rpx;
      margin-right: 80rpx; line-height: 42rpx;
      padding-bottom: 16rpx; border-bottom: 4rpx solid #fff;

      &.tabAct {
        border-color: #241DC2; color: #241DC2; font-weight: 700;
      }
    }
  }

  .list {
    margin-top: 32rpx;
    padding: 0 32rpx;

    .listBox {
      .listItem {
        display: flex;
        align-items: center;
        background: #fff;
        border-radius: 12rpx;
        padding: 24rpx;
        margin-bottom: 32rpx;
        position: relative;
        opacity: 0.65;

        .priceBox {
          width: 156rpx; height: 148rpx; background-size: 100% 100%;
          display: flex; flex-direction: column;
          justify-content: center; align-items: center;

          &.loseefficacy {
            .price { color: #fff; text { color: #fff; } }
            .text { color: #fff; }
          }

          .price {
            display: flex; color: #241DC2; font-size: 64rpx; font-weight: 700;
            text { font-size: 24rpx; font-weight: 500; position: relative; top: 30rpx; }
          }

          .text {
            font-size: 20rpx; color: #241DC2; font-weight: 500;
            line-height: 30rpx; padding: 0 10rpx; width: 100%;
            white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
          }
        }

        .center {
          flex: 1; margin: 0 48rpx 0 24rpx;

          .title { color: #111; font-size: 24rpx; font-weight: 500; line-height: 36rpx; }
          .time { font-size: 20rpx; margin: 8rpx 0 16rpx; color: #999; }
          .text {
            display: flex; align-items: center; gap: 4rpx;
            text { color: #757575; font-size: 24rpx; }
          }
        }

        .tags {
          position: absolute; top: 0; right: 0;
          width: 104rpx; height: 44rpx;
          background: rgba(255, 208, 28, 0.5); color: #111;
          font-size: 24rpx; font-weight: 500;
          border-radius: 0 12rpx; line-height: 44rpx; text-align: center;

          &.tags2 { background: rgba(17, 17, 17, 0.15); }
        }
      }
    }
  }
}
</style>
