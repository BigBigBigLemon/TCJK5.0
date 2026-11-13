<template>
  <view class="root" :style="{ paddingBottom: safeBottom + 'px' }">
    <!-- 兑换码入口 -->
    <view class="contTpp">
      <view class="inputBox">
        <input type="text" v-model="couponCode" placeholder="请输入兑换码" confirm-type="done" @confirm="bindCoupon" />
        <view class="border"></view>
        <view class="text" @click="bindCoupon">兑换优惠券</view>
      </view>
    </view>

    <!-- Tab 切换 -->
    <view class="tabHeader">
      <view
        class="tabItem"
        :class="{ active: currentTab === 'self' }"
        @click="switchTab('self')"
      >自营渠道</view>
      <view
        class="tabItem"
        :class="{ active: currentTab === 'third' }"
        @click="switchTab('third')"
      >三方渠道</view>
    </view>

    <!-- 自营渠道列表 -->
    <view class="list" v-if="currentTab === 'self'">
      <view class="listBox" v-if="selfList.length">
        <view class="listItem" v-for="item in selfList" :key="item.couponNo" @click="toSelfDetail(item)">
          <view class="priceBox" :style="{ backgroundImage: `url(${bgImg})` }">
            <view class="price nf700">
              <text v-if="item.promotionTypeCode !== 'DISCOUNT'">{{ formatCouponUnit(item) }}</text>
              {{ formatCouponValue(item) }}
              <text v-if="item.promotionTypeCode === 'DISCOUNT'">{{ formatCouponUnit(item) }}</text>
            </view>
          </view>
          <view class="center">
            <view class="title">{{ item.couponName }}</view>
            <view class="time">{{ item.effDate }} - {{ item.expDate }}</view>
            <view class="text">
              <text>详细规则</text>
              <uni-icons type="right" size="14" color="#757575" />
            </view>
          </view>
          <template v-if="isFuture(item)">
            <view class="tags">未生效</view>
          </template>
          <template v-else>
            <view class="tags">{{ item.couponButtonDesc }}</view>
            <button
              v-if="item.isBtn && item.promotionTypeCode !== 'GIFT'"
              @click.stop="jumpToSearch(item)"
            >去使用</button>
          </template>
        </view>
      </view>
      <noData v-else :imgUrl="`${imgPrefix}wxa4.0/noData4.png`" textData="无可用优惠劵" />

      <view class="bottomText" @click="toInvalid('self')">
        <text>查看自营渠道无效优惠劵</text>
        <uni-icons type="right" size="14" color="#757575" />
      </view>
    </view>

    <!-- 三方渠道列表 -->
    <view class="list" v-if="currentTab === 'third'">
      <view class="listBox" v-if="thirdList.length">
        <view class="listItem" v-for="item in thirdList" :key="item.couponCode" @click="toThirdDetail(item)">
          <view class="priceBox" :style="{ backgroundImage: `url(${bgImg})` }">
            <view class="price nf700">
              <text>￥</text>{{ item.couponValue }}
            </view>
          </view>
          <view class="center">
            <view class="title">{{ item.couponName }}</view>
            <view class="time">{{ item.effectiveStartTime }} - {{ item.effectiveEndTime }}</view>
            <view class="text">
              <text>详细规则</text>
              <uni-icons type="right" size="14" color="#757575" />
            </view>
          </view>
          <view class="tags">{{ item.couponButtonDesc || '可用' }}</view>
          <button v-if="item.isBtn" @click.stop="jumpToSearch(item)">去使用</button>
        </view>
      </view>
      <noData v-else :imgUrl="`${imgPrefix}wxa4.0/noData4.png`" textData="无可用优惠劵" />

      <view class="bottomText" @click="toInvalid('third')">
        <text>查看三方渠道无效优惠劵</text>
        <uni-icons type="right" size="14" color="#757575" />
      </view>
    </view>

    <!-- 底部领券中心按钮 -->
    <ActionBar @click="toGetCoupon">领券中心</ActionBar>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getMyCouponList, getMyThirdCouponList, bindingCoupon } from '@/api/coupon'
import { toast } from '@/utils'
import ActionBar from '@/components/action-bar/action-bar.vue'
import {
  formatCouponValue,
  formatCouponUnit,
  SELF_VALID_STATUS,
  THIRD_VALID_STATUS,
} from './constants'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const bgImg = `${imgPrefix}wxa4.0/my/couponBg.png`

// ===== 安全区 =====
const safeBottom = ref(20)
onMounted(() => {
  try {
    const sys = uni.getSystemInfoSync()
    safeBottom.value = (sys.safeAreaInsets?.bottom || 0) + 20
  } catch (_) {}
})

// ===== 状态 =====
const couponCode = ref('')
const currentTab = ref('self')   // 'self' | 'third'
const selfList = ref([])
const thirdList = ref([])

// ===== 方法 =====

/** 判断自营券是否未生效 */
const isFuture = (item) => new Date(item.effDate).getTime() > Date.now()

/** 给列表打 isBtn 标记(小程序渠道可用) */
const markMiniProgramBtn = (list) => {
  list.forEach(item => {
    item.isBtn = item.couponChannel?.includes('MINI_PROGRAM')
  })
}

/** Tab 切换 */
const switchTab = (tab) => {
  if (currentTab.value === tab) return
  currentTab.value = tab
  loadList()
}

/** 加载当前 tab 列表 */
const loadList = async () => {
  try {
    if (currentTab.value === 'self') {
      const res = await getMyCouponList({ page: 0, size: 50, status: SELF_VALID_STATUS })
      const list = res?.content || []
      markMiniProgramBtn(list)
      selfList.value = list
    } else {
      const res = await getMyThirdCouponList({ lifecycleType: THIRD_VALID_STATUS })
      const list = res || []
      markMiniProgramBtn(list)
      thirdList.value = list
    }
  } catch (e) {
    console.error('[coupon loadList]', e)
    if (currentTab.value === 'self') selfList.value = []
    else thirdList.value = []
  }
}

/** 输入兑换码兑换 */
const bindCoupon = async () => {
  if (!couponCode.value.trim()) {
    toast('请输入兑换码')
    return
  }
  try {
    await bindingCoupon({ couponCode: couponCode.value.trim() })
    toast('兑换成功', 'success')
    couponCode.value = ''
    loadList()
  } catch (_) {
    // request 层已 toast
  }
}

/** 跳转自营券详情 */
const toSelfDetail = (item) => {
  uni.navigateTo({
    url: `/pages-sub/user/coupon/couponDetails?eventId=${item.couponNo}&showFloatBtn=true`,
  })
}

/** 跳转三方券详情 — 用 storage 传数据避免 URL JSON 过长 */
const toThirdDetail = (item) => {
  uni.setStorageSync('thirdCouponInfo', item)
  uni.navigateTo({
    url: '/pages-sub/user/coupon/couponDetailsThird?showFloatBtn=false',
  })
}

/** 跳转失效券列表 */
const toInvalid = (channel) => {
  uni.navigateTo({
    url: `/pages-sub/user/coupon/couponInvalid?channel=${channel}`,
  })
}

/** 跳转领券中心 */
const toGetCoupon = () => {
  uni.navigateTo({ url: '/pages-sub/user/coupon/getCoupon' })
}

/** 去使用 → 搜索页 */
const jumpToSearch = (item) => {
  uni.setStorageSync('couponSearch', item)
  uni.navigateTo({ url: '/pages_takeout/search/index?from=waisong' })
}

// ===== 生命周期 =====
onShow(() => {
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
    padding: 16rpx 32rpx;

    .inputBox {
      padding: 14rpx 16rpx;
      background: #f5f5f5;
      border-radius: 8rpx;
      display: flex;
      align-items: center;
      flex: 1;

      input { flex: 1; }

      .border {
        width: 2rpx; height: 24rpx; margin: 0 16rpx; background: #ccc;
      }

      .text {
        color: #241DC2; font-size: 24rpx; font-weight: 500;
      }
    }
  }

  .tabHeader {
    display: flex;
    background: #fff;
    padding: 0 32rpx;

    .tabItem {
      flex: 1; text-align: center; padding: 24rpx 0;
      position: relative; color: #666; font-size: 28rpx;

      &.active {
        color: #241DC2; font-weight: 600;
        &::after {
          content: ''; position: absolute; bottom: 0; left: 50%;
          transform: translateX(-50%);
          width: 120rpx; height: 4rpx; background: #241DC2; border-radius: 2rpx;
        }
      }
    }
  }

  .list {
    margin-top: 32rpx;
    margin-bottom: 152rpx;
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

        .priceBox {
          width: 156rpx; height: 148rpx; background-size: 100% 100%;
          display: flex; flex-direction: column;
          justify-content: center; align-items: center;

          .price {
            display: flex; color: #241DC2; font-size: 64rpx; font-weight: 700;
            text { font-size: 24rpx; font-weight: 500; margin-top: 32rpx; }
          }
        }

        .center {
          flex: 1; margin: 0 48rpx 0 24rpx; max-width: 300rpx;

          .title { color: #111; font-size: 24rpx; font-weight: 500; line-height: 36rpx; }
          .time { font-size: 20rpx; margin: 8rpx 0 16rpx; color: #999; }
          .text {
            display: flex; align-items: center; gap: 4rpx;
            text { color: #757575; font-size: 24rpx; }
          }
        }

        button {
          width: 120rpx; height: 64rpx; border-radius: 32rpx;
          background: #241DC2; font-size: 24rpx; font-weight: 500;
          &::after { border: none; }
        }

        .tags {
          position: absolute; top: 0; right: 0;
          height: 44rpx; padding: 0 18rpx;
          background: #EFF4FE; color: #241DC2;
          font-size: 24rpx; font-weight: 500;
          border-radius: 0 12rpx; line-height: 44rpx; text-align: center;
        }
      }
    }

    .bottomText {
      display: flex; align-items: center; justify-content: center; gap: 4rpx;
      margin: 40rpx 0 70rpx;
      text { color: #757575; font-size: 24rpx; }
    }
  }
}
</style>
