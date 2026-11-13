<template>
  <view class="root">
    <!-- 横向分类 tabs -->
    <view class="contTpp">
      <scroll-view class="scroll-view_H" scroll-x :scroll-left="scrollLeft">
        <view class="tabs-scroll-box">
          <view
            class="tabItem"
            v-for="(tab, idx) in tabsData"
            :key="tab.categoryCode"
            @click="switchTab(idx)"
            :class="{ tabAct: currentIdx === idx }"
          >
            <view class="title">{{ tab.categoryName }}</view>
          </view>
        </view>
      </scroll-view>
    </view>

    <!-- 券列表 -->
    <view class="list">
      <view class="listBox" v-if="activeList.length">
        <view class="listItem" v-for="item in activeList" :key="item.eventId" @click="toDetail(item)">
          <view class="cardBox">
            <view class="priceBox" :style="{ backgroundImage: `url(${bgImg})` }">
              <view class="price nf700">
                <text v-if="item.promotionTypeCode !== 'DISCOUNT'">{{ formatCouponUnit(item) }}</text>
                {{ formatCouponValue(item) }}
                <text v-if="item.promotionTypeCode === 'DISCOUNT'">{{ formatCouponUnit(item) }}</text>
              </view>
            </view>
            <view class="center">
              <view class="title">{{ item.couponName }}</view>
              <view class="time">领取日期：{{ item.eventDateRange }}</view>
              <view class="time">领取时间：{{ item.eventTimeRange }}</view>
              <view class="text">
                <text>详细规则</text>
                <uni-icons type="right" size="14" color="#757575" />
              </view>
            </view>
          </view>
          <view class="fgx"></view>
          <view class="bottomBox">
            <view class="progressBox">
              <view class="progress">
                <view class="actiProgress" :style="{ width: progressPercent(item) + '%' }"></view>
              </view>
              <view class="text">已抢<text>{{ progressPercent(item) }}</text>%</view>
            </view>
            <ActionBar
              :fixed="false"
              width="auto"
              height="48rpx"
              radius="24rpx"
              fontSize="20rpx"
              safe-area
              :disabled="item.status !== 'NORMAL'"
              @click.stop="onReceive(item)"
            >{{ btnEnum[item.status]?.name || '' }}</ActionBar>
          </view>
        </view>
        <view class="bottomText">- 已经到底了 -</view>
      </view>
      <noData v-else :imgUrl="`${imgPrefix}wxa4.0/noData4.png`" textData="无可用优惠劵" />
    </view>

    <floatBtn />
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { getCouponCategoryList, getCouponList, receiveCoupon } from '@/api/coupon'
import { toast } from '@/utils'
import ActionBar from '@/components/action-bar/action-bar.vue'
import floatBtn from './components/floatBtn.vue'
import { formatCouponValue, formatCouponUnit, btnEnum } from './constants'

// ===== 分享(uni-app setup 顶层导出) =====
onShareAppMessage(() => ({
  title: '大额红包限量发放中！快来领，手慢无！',
  path: '/pages-sub/user/coupon/getCoupon',
  imageUrl: `${import.meta.env.VITE_IMG_PREFIX}wxa4.0/other/shareImageGetCoupon.jpg`,
}))
onShareTimeline(() => ({
  title: '大额红包限量发放中！快来领，手慢无！',
}))

// ===== 依赖 =====
const userStore = useUserStore()
const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const bgImg = `${imgPrefix}wxa4.0/my/couponBg.png`

// ===== 状态 =====
const currentIdx = ref(0)
const scrollLeft = ref(0)
const tabsData = ref([])   // [{ categoryName, categoryCode, firstList: { content: [] }, loaded: false }]

// ===== 计算 =====
const activeList = computed(() => {
  return tabsData.value[currentIdx.value]?.firstList?.content || []
})

// ===== helpers =====
const progressPercent = (item) => {
  if (!item.totNum) return 0
  return Math.floor(((item.totNum - item.restNum) / item.totNum) * 100)
}

// ===== 方法 =====
const switchTab = (idx) => {
  if (currentIdx.value === idx) return
  currentIdx.value = idx
  if (!tabsData.value[idx].loaded) {
    loadTabContent(idx)
  }
}

const loadCategory = async () => {
  try {
    const res = await getCouponCategoryList()
    const tabs = (res || []).map(tab => ({
      ...tab,
      firstList: { content: [] },
      loaded: false,
    }))
    tabsData.value = tabs
    if (tabs.length) loadTabContent(0)
  } catch (e) {
    console.error('[getCoupon loadCategory]', e)
  }
}

const loadTabContent = async (idx) => {
  if (!tabsData.value[idx]) return
  try {
    const categoryCode = tabsData.value[idx].categoryCode
    const res = await getCouponList({ categoryCode })
    tabsData.value[idx].firstList.content = res?.content || []
    tabsData.value[idx].loaded = true
  } catch (e) {
    console.error('[getCoupon loadTabContent]', e)
  }
}

const toDetail = (item) => {
  uni.navigateTo({
    url: `/pages-sub/user/coupon/couponDetails?type=1&eventId=${item.eventId}&showFloatBtn=false`,
  })
}

const onReceive = async (item) => {
  if (item.status === 'CANCEL') return
  if (item.status !== 'NORMAL') {
    toast(btnEnum[item.status]?.text || '操作失败')
    return
  }
  try {
    await receiveCoupon({ eventId: item.eventId })
    toast('领取成功', 'success')
    // 刷新当前 tab
    tabsData.value[currentIdx.value].loaded = false
    await loadTabContent(currentIdx.value)
  } catch (_) {
    // request 层已 toast
  }
}

// ===== 生命周期 =====
onLoad(() => {
  if (!userStore.isLogin) {
    toast('请先登录')
    setTimeout(() => uni.navigateBack(), 800)
    return
  }
  loadCategory()
})

onShow(() => {
  if (!tabsData.value.length && userStore.isLogin) {
    loadCategory()
  }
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
    padding: 24rpx 40rpx 0;

    .scroll-view_H {
      width: 100%;
      white-space: nowrap;

      .tabs-scroll-box {
        display: inline-block;

        .tabItem {
          display: inline-block;
          padding-bottom: 16rpx;
          border-bottom: 4rpx solid #fff;
          margin-right: 80rpx;

          .title { color: #111; font-size: 28rpx; line-height: 42rpx; }

          &.tabAct {
            border-color: #241DC2;
            .title { color: #241DC2; font-weight: 700; }
          }
        }
      }
    }
  }

  .list {
    margin-top: 32rpx;
    padding: 0 32rpx;

    .listBox {
      .listItem {
        background: #fff;
        border-radius: 12rpx;
        margin-bottom: 32rpx;

        .cardBox {
          display: flex; align-items: center; padding: 24rpx;

          .priceBox {
            width: 156rpx; height: 148rpx; background-size: 100% 100%;
            display: flex; flex-direction: column;
            justify-content: center; align-items: center;

            .price {
              display: flex; color: #241DC2; font-size: 64rpx; font-weight: 700;
              text { font-size: 24rpx; font-weight: 500; margin-top: 34rpx; }
            }
          }

          .center {
            flex: 1; margin: 0 48rpx 0 24rpx;

            .title { color: #111; font-size: 24rpx; font-weight: 500; line-height: 36rpx; margin-bottom: 8rpx; }
            .time { font-size: 20rpx; color: #999; line-height: 30rpx; }
            .text {
              display: flex; align-items: center; gap: 4rpx; margin-top: 13rpx;
              text { color: #757575; font-size: 24rpx; }
            }
          }
        }

        .fgx {
          width: 100%; height: 24rpx;
          background: url('https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/fgx.png') no-repeat;
          background-size: 100% 100%;
        }

        .bottomBox {
          padding: 24rpx; display: flex; justify-content: space-between; align-items: center;

          .progressBox {
            display: flex; justify-content: space-between; align-items: center;

            .progress {
              width: 288rpx; height: 16rpx; background: #f5f5f5;
              border-radius: 8rpx; overflow: hidden; position: relative;

              .actiProgress {
                background: #FFD01C; height: 100%; position: absolute; left: 0; top: 0;
              }
            }

            .text {
              color: #999; font-size: 20rpx; margin-left: 16rpx;
              text { color: #241DC2; }
            }
          }
        }
      }

      .bottomText {
        text-align: center; padding: 48rpx 0;
        color: #ccc; font-size: 24rpx;
      }
    }
  }
}
</style>
