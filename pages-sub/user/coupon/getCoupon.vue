<template>
  <view class="flex-root">
    <custom-navbar title="领券中心" />

    <!-- 横向分类 tabs (scroll-x 模式) -->
    <custom-tabs v-model:active="activeKey" :items="categoryItems" :scroll-x="true" :item-width="150" :item-height="86"
      :gap="40" :padding="32" @change="switchTab" />

    <!-- 券列表 (scroll-view flex:1, 自动占剩余空间) -->
    <scroll-view scroll-y type="list" class="page-scroll" :padding="[16, 16, 32, 16]" :show-scrollbar="false">
      <template v-if="activeList.length">
        <view class="listItem" v-for="item in activeList" :key="item.eventId" list-item @click="toDetail(item)">
          <view class="cardBox">
            <view class="priceBox" :style="{ backgroundImage: `url(${bgImg})` }">
              <view class="price num-font">
                <text class="price-unit" v-if="item.promotionTypeCode !== 'DISCOUNT'">{{ formatCouponUnit(item)
                }}</text>
                {{ formatCouponValue(item) }}
                <text class="price-unit" v-if="item.promotionTypeCode === 'DISCOUNT'">{{ formatCouponUnit(item)
                }}</text>
              </view>
            </view>
            <view class="center">
              <view class="title">{{ item.couponName }}</view>
              <view class="time">领取日期：{{ item.eventDateRange }}</view>
              <view class="time">领取时间：{{ item.eventTimeRange }}</view>
              <view class="text">
                <text class="text-label">详细规则</text>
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
              <text class="text">已抢<text class="progress-num">{{ progressPercent(item) }}</text>%</text>
            </view>
            <view class="btn-receive" :class="{ disabled: item.status !== 'NORMAL' }"
              :disabled="item.status !== 'NORMAL'" @click.stop="onReceive(item)">{{ btnEnum[item.status]?.name || '' }}
            </view>
          </view>
        </view>
        <view class="bottomText" list-item>- 已经到底了 -</view>
      </template>
      <view class="empty-center" v-else>
        <empty-data img-url="wxa4.0/noData4.png" first-line="无可用优惠劵" />
      </view>
    </scroll-view>

    <btn-movable
      path="/pages-sub/user/coupon/coupon"
      img="wxa4.0/my/coupon.png"
      text="优惠券"
    />
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad, onShow, onShareAppMessage, onShareTimeline } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { getCouponCategoryList, getCouponList, receiveCoupon } from '@/api/coupon'
import { toast } from '@/utils'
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
const activeKey = ref('')
const tabsData = ref([])   // [{ categoryCode, categoryName, firstList: { content: [] }, loaded: false }]

// ===== 计算 =====

/** custom-tabs 需要的 { key, label } 数组 */
const categoryItems = computed(() =>
  tabsData.value.map(t => ({ key: t.categoryCode, label: t.categoryName }))
)

/** 当前激活 tab 在 tabsData 里的下标 */
const currentIdx = computed(() => tabsData.value.findIndex(t => t.categoryCode === activeKey.value))

const activeList = computed(() => {
  return tabsData.value[currentIdx.value]?.firstList?.content || []
})

// ===== helpers =====
const progressPercent = (item) => {
  if (!item.totNum) return 0
  return Math.floor(((item.totNum - item.restNum) / item.totNum) * 100)
}

// ===== 方法 =====
const switchTab = (key) => {
  if (activeKey.value === key) return
  activeKey.value = key
  if (!tabsData.value[currentIdx.value]?.loaded) {
    loadTabContent(currentIdx.value)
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
    if (tabs.length) {
      activeKey.value = tabs[0].categoryCode
      loadTabContent(0)
    }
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

<style scoped>
.listItem {
  background: #fff;
  border-radius: 12rpx;
  margin-bottom: 32rpx;
}

.cardBox {
  display: flex;
  align-items: center;
  padding: 24rpx;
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

.price {
  display: flex;
  color: #241DC2;
  font-size: 64rpx;
  font-weight: 700;
  align-items: baseline;
}

.price-unit {
  font-size: 26rpx;
  font-weight: 700;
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
  margin-bottom: 8rpx;
}

.center .time {
  font-size: 20rpx;
  color: #999;
  line-height: 30rpx;
}

.center .text {
  display: flex;
  align-items: center;
  gap: 4rpx;
  margin-top: 13rpx;
}

.center .text-label {
  color: #757575;
  font-size: 24rpx;
}

.fgx {
  width: 100%;
  height: 24rpx;
  background: url('https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/fgx.png') no-repeat;
  background-size: 100% 100%;
}

.bottomBox {
  padding: 24rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.progressBox {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.progress {
  width: 288rpx;
  height: 16rpx;
  background: #f5f5f5;
  border-radius: 8rpx;
  overflow: hidden;
  position: relative;
}

.actiProgress {
  background: #FFD01C;
  height: 100%;
  position: absolute;
  left: 0;
  top: 0;
}

.progressBox .text {
  color: #999;
  font-size: 20rpx;
  margin-left: 16rpx;
}

.progress-num {
  color: #241DC2;
}

.btn-receive {
  color: #fff;
  border-radius: 40rpx;
  font-size: 24rpx;
  background-color: #241DC2;
  padding: 10rpx 20rpx;
}

.bottomText {
  text-align: center;
  padding: 48rpx 0;
  color: #ccc;
  font-size: 24rpx;
}
</style>
