<template>
  <view class="root" :class="memberType">
    <custom-navbar title="每单节省明细"  />
    <!-- 个人信息 -->
    <view class="info-box" @click="goToVipRecord">
      <image class="portrait" :src="statisticsData.portraitUrl" mode="aspectFill" />
      <view class="text-box">
        <view class="title">
          <text>{{ userInfo?.nickName || '' }}</text>
          <image :style="{ width: memberTypeIconWidth }" :src="memberTypeIconUrl" mode="widthFix" />
        </view>
        <view class="text">已尊享{{ memberTypeLabel }}会员服务<text>{{ statisticsData.days }}</text>天</view>
        <view class="vip-class">查看过往会员等级<uni-icons type="right" size="12" color="#ccc" /></view>
      </view>
      <view class="info-right" @click.stop="goToWebView(statisticsData.ruleUrl)">
        <text>说明</text>
        <image :src="`${imgPrefix}wxa4.0/other/right1.png`" mode="widthFix" />
      </view>
    </view>

    <!-- 省钱展示部分 -->
    <view class="content">
      <view class="charts">
        <!-- 省钱 Tab (累计省钱 / 本期省钱) -->
        <view class="tabs">
          <view v-for="(item, index) in tabsData" :key="index" class="tabs-item"
            :class="{ 'tabs-act': tabsAct === index }" @click="tabsChange(index)">
            <view class="title">{{ item.name }}</view>
            <view class="date-time">{{ item.dateTime }}</view>
          </view>
        </view>

        <!-- 退差提示 -->
        <view class="hint" v-if="statisticsData?.expireflag && tabsAct === 0 && memberType !== 'SVIP_MEMBER'">
          <template v-if="statisticsData.expireTip">
            <view class="title">{{ statisticsData.expireTip }}</view>
            <view class="title-right" v-if="statisticsData.flag" @click="goToRefund">
              <text>申请退差</text>
              <image :src="`${imgPrefix}wxa4.0/other/right2.png`" mode="widthFix" />
            </view>
          </template>
        </view>

        <!-- 图表区域 -->
        <view class="chart-box">
          <ring-chart :data="ringChartData" :size="210" :trigger="chartTrigger" />
          <view class="text-box">
            <view class="name">{{ tabsData[tabsAct]?.name }}</view>
            <view class="price">
              <text class="tag">￥</text>
              <text class="price-num num-font">{{ priceNum.toFixed(2) }}</text>
            </view>
            <view class="time-box" v-if="memberExpire === 'false'">
              {{ tabsData[tabsAct]?.dateTime }}
            </view>
          </view>
        </view>

        <!-- 省钱分类 -->
        <view class="price-type">
          <view class="type-item" v-for="(item, index) in discounts" :key="index">
            <view class="color" :style="{ backgroundColor: item.color }"></view>
            <view class="type">{{ item.discountName }}</view>
            <view class="price">省￥{{ item.discount }}</view>
          </view>
        </view>
      </view>

      <!-- 省钱明细列表 -->
      <view class="list">
        <view class="list-title">
          <image :src="`${imgPrefix}wxa4.0/other/${memberTypeIconBg}.png`" mode="widthFix" />
          <view class="name">省钱明细</view>
        </view>

        <template v-if="detailsSav.length">
          <view class="list-item" v-for="(item, index) in detailsSav" :key="index">
            <!-- 普通订单 (dateType !== 2) -->
            <template v-if="item.dateType != 2">
              <view class="item-top">
                <view class="top-left">
                  <view class="text">订单编号：</view>
                  <view class="text-img">
                    <text>{{ item.orderCode }}</text>
                    <image :src="`${imgPrefix}wxa4.0/other/right6.png`" mode="widthFix" />
                  </view>
                </view>
                <view class="top-right">{{ item.orderDate }}</view>
              </view>
              <view class="item-cont">
                <view class="cont-list" v-for="(subItem, subIdx) in item.items" :key="subIdx">
                  <image :src="subItem.logo" mode="aspectFill" />
                </view>
                <view class="num">
                  <view class="num-text" @click="goToOrderDetail(item.orderCode)">
                    <text>共{{ item.itemSize }}件</text>
                    <image :src="`${imgPrefix}wxa4.0/other/right6.png`" mode="widthFix" />
                  </view>
                </view>
              </view>
              <view class="price-box">
                <view class="price" @click="priceChange(index)">
                  <text>省</text>
                  <text class="accent">￥</text>
                  <text class="accent bold">{{ toDecimal(item.sumDiscounts) }}</text>
                  <image
                    :src="`${imgPrefix}wxa4.0/other/${priceStatus && priceAct === index ? 'priceT' : 'priceB'}.png`"
                    mode="widthFix" />
                </view>
                <view class="price-list" v-if="priceStatus && priceAct === index && item.discounts">
                  <view class="item-price" v-for="(d, di) in item.discounts" :key="di">
                    <view class="name">{{ d.discountName }}</view>
                    <view class="price-num num-font">￥{{ d.discount }}</view>
                  </view>
                </view>
              </view>
            </template>

            <!-- 礼品券 (dateType === 2) -->
            <template v-else>
              <view class="top-box">
                <view class="price-juan-box" :style="{ backgroundImage: `url(${imgPrefix}wxa4.0/my/couponBg.png)` }">
                  <view class="price">
                    <text>￥</text>
                    {{ item.sumDiscounts }}
                  </view>
                  <view class="text">礼品劵</view>
                </view>
                <view class="right">
                  <view class="title">{{ item.couponName }}</view>
                  <view class="text-box">
                    <view class="text-l">{{ item.orderDate }}</view>
                    <view class="price" @click="priceChange(index)">
                      <text>省</text>
                      <text class="accent">￥</text>
                      <text class="accent bold">{{ toDecimal(item.sumDiscounts) }}</text>
                      <image
                        :src="`${imgPrefix}wxa4.0/other/${priceStatus && priceAct === index ? 'priceT' : 'priceB'}.png`"
                        mode="widthFix" />
                    </view>
                  </view>
                </view>
              </view>
              <view class="price-list" v-if="priceStatus && priceAct === index">
                <view class="item-price" v-for="(d, di) in item.discounts" :key="di">
                  <view class="name">{{ d.discountName }}</view>
                  <view class="price-num num-font">￥{{ d.discount }}</view>
                </view>
              </view>
            </template>
          </view>
        </template>

        <empty-data v-else img-url="wxa4.0/noData2.png" first-line="暂无省钱明细" />
      </view>

      <!-- 底部 -->
      <view class="more">
        - {{ page + 1 < totalPage ? '下拉加载更多' : '没有更多了' }} - </view>
      </view>
    </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad, onReachBottom, onPageScroll } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { findAllDiscountStatisticsByMemberId, findDiscountStatisticsByMemberId, findAllDiscountStatisticsPage } from '@/api/vip'
import { getFullDaysSince, toDecimal } from '@/utils'
import { ringChart } from './components/ring-chart.vue'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const userStore = useUserStore()
const userInfo = userStore.userInfo

const COLOR_POOL = ['#241DC2', '#FFD01C', '#FF581B', '#FFD293']

// ========== 状态 ==========
const tabsAct = ref(0)
const tabsData = ref([])
const priceStatus = ref(false)
const priceAct = ref('')
const memberExpire = ref(false)
const memberType = ref('')

const statisticsData = ref({})       // 累计省钱统计
const currentData = ref({})          // 本期省钱统计
const statisticsDetailsSav = ref([]) // 累计省钱明细
const currentDetailsSav = ref([])    // 本期省钱明细
const detailsSav = ref([])           // 当前展示的明细列表
const discounts = ref([])            // 当前展示的分类金额
const ringChartData = ref([])
const chartTrigger = ref(0)

const page = ref(0)
const size = 10
const totalPage = ref(0)

// ========== 计算 ==========

/** 当前图表展示的金额 */
const priceNum = computed(() => {
  if (tabsAct.value === 0) return statisticsData.value.priceNum || 0
  return currentData.value.priceNum || 0
})

/** 背景图资源 */
const memberBgKey = computed(() => {
  switch (memberType.value) {
    case 'PAID_MEMBER': return 'savePlusBg'
    case 'FRANCHISEE_MEMBER': return 'saveVipBg'
    case 'SVIP_MEMBER': return 'svipBg'
    default: return 'saveVipBg'
  }
})

/** 会员类型图标 */
const memberTypeIconUrl = computed(() => {
  switch (memberType.value) {
    case 'PAID_MEMBER': return `${imgPrefix}wxa4.0/other/plusIcon.png`
    case 'FRANCHISEE_MEMBER': return `${imgPrefix}wxa4.0/other/vipIcon.png`
    case 'SVIP_MEMBER': return `${imgPrefix}wxa4.0/other/svipIcon.png`
    default: return `${imgPrefix}wxa4.0/other/vipIcon.png`
  }
})

const memberTypeIconWidth = computed(() => memberType.value === 'PAID_MEMBER' ? '72rpx' : '60rpx')
const memberTypeIconBg = computed(() => {
  switch (memberType.value) {
    case 'PAID_MEMBER': return 'plusIcon2'
    case 'FRANCHISEE_MEMBER': return 'vipIcon'
    case 'SVIP_MEMBER': return 'svipIcon'
    default: return 'vipIcon'
  }
})
const memberTypeLabel = computed(() => {
  switch (memberType.value) {
    case 'PAID_MEMBER': return 'PLUS'
    case 'FRANCHISEE_MEMBER': return 'VIP'
    case 'SVIP_MEMBER': return 'SVIP'
    default: return 'VIP'
  }
})

// ========== 方法 ==========

const goTo = (url) => {
  if (!url) { uni.switchTab({ url: '/pages/vip/index' }); return }
  uni.navigateTo({ url })
}
const goToWebView = (h5Url) => {
  if (!h5Url) return
  goTo(`/pages-sub/common/webview?url=${encodeURIComponent(h5Url)}`)
}
const goToOrderDetail = (orderCode) => {
  goTo(`/pages-sub/order/detail/detail?orderCode=${orderCode}`)
}
const goToRefund = () => {
  const d = statisticsData.value
  goTo(`/pages-sub/vip/refund?memberType=${memberType.value}&sumDiscounts=${d.sumDiscounts || 0}&moneySum=${d.moneySum || 0}&difference=${d.difference || 0}`)
}
const goToVipRecord = () => {
  // TODO: 新项目会员记录路径待确认, 暂跳 record 页面
  goTo('/pages-sub/vip/record')
}

const priceChange = (index) => {
  priceStatus.value = !priceStatus.value
  priceAct.value = index
}

const tabsChange = (index) => {
  if (tabsAct.value === index) return
  tabsAct.value = index

  if (index === 0) {
    discounts.value = statisticsData.value.discounts || []
    detailsSav.value = statisticsDetailsSav.value
  } else {
    discounts.value = currentData.value.discounts || []
    detailsSav.value = currentDetailsSav.value
  }
  ringChartData.value = discounts.value.map(item => ({ value: item.discount, color: item.color }))
  chartTrigger.value++
  // 重置分页
  totalPage.value = 0
  page.value = 0
}

/** 累计省钱统计 */
const listDetails = async () => {
  try {
    const ret = await findAllDiscountStatisticsByMemberId(memberType.value)
    const data = ret || {}
    data.priceNum = 0
    data.discounts = (data.discounts || []).map((item, idx) => {
      item.color = COLOR_POOL[idx]
      data.priceNum += item.discount
      return item
    })
    data.days = data.startDate ? getFullDaysSince(data.startDate.replace(/\./g, '/')) : 0
    tabsData.value[0].dateTime = `${data.startDate}至今天`
    statisticsData.value = data

    ringChartData.value = data.discounts.map(item => ({ value: item.discount, color: item.color }))
    chartTrigger.value++
  } catch (e) {
    console.warn('[savingDetails listDetails]', e?.errMsg || e)
  }
}

/** 累计省钱明细 */
const detailsSavHttp = async (more) => {
  try {
    const ret = await findAllDiscountStatisticsPage({
      memberType: memberType.value,
      page: page.value,
      size,
    })
    const items = ret?.content || []
    if (more) {
      statisticsDetailsSav.value = [...statisticsDetailsSav.value, ...items]
    } else {
      statisticsDetailsSav.value = items
    }
    if (tabsAct.value === 0) detailsSav.value = statisticsDetailsSav.value
    totalPage.value = ret?.totalPage || 0
    if (!more) uni.pageScrollTo({ scrollTop: 0, duration: 0 })
  } catch (e) {
    console.warn('[savingDetails detailsSavHttp]', e?.errMsg || e)
  }
}

/** 本期省钱统计 */
const currentPeriod = async () => {
  try {
    const ret = await findDiscountStatisticsByMemberId()
    const data = ret || {}
    data.priceNum = 0
    data.discounts = (data.discounts || []).map((item, idx) => {
      item.color = COLOR_POOL[idx]
      data.priceNum += item.discount
      return item
    })
    tabsData.value[1].dateTime = `${data.startDate || ''}至${data.endDate || ''}`
    currentData.value = data
  } catch (e) {
    console.warn('[savingDetails currentPeriod]', e?.errMsg || e)
  }
}

/** 本期省钱明细 */
const currentList = async (more) => {
  try {
    const ret = await findAllDiscountStatisticsPage({
      memberType: memberType.value,
      page: page.value,
      size,
    })
    const items = ret?.content || []
    if (more) {
      currentDetailsSav.value = [...currentDetailsSav.value, ...items]
    } else {
      currentDetailsSav.value = items
    }
    if (tabsAct.value === 1) detailsSav.value = currentDetailsSav.value
    totalPage.value = ret?.totalPage || 0
    if (!more) uni.pageScrollTo({ scrollTop: 0, duration: 0 })
  } catch (e) {
    console.warn('[savingDetails currentList]', e?.errMsg || e)
  }
}

const more = () => {
  if (page.value + 1 < totalPage.value) {
    page.value++
    if (tabsAct.value === 1) currentList(true)
    else detailsSavHttp(true)
  }
}

// ========== 生命周期 ==========
onLoad(async (option) => {
  memberExpire.value = option.memberExpire
  memberType.value = option.memberType || ''
  console.log('memberExpire.value', memberExpire.value)
  // 未过期 → 展示累计 + 本期
  if (memberExpire.value === 'false') {
    tabsData.value = [{ name: '累计省钱', dateTime: '' }, { name: '本期省钱', dateTime: '' }]
    await currentPeriod()
    // await currentList()
  } else {
    tabsData.value = [{ name: '累计省钱', dateTime: '' }]
  }
  await listDetails()
  // await detailsSavHttp()

  // 初始展示累计省钱
  tabsAct.value = 0
  discounts.value = statisticsData.value.discounts || []
  detailsSav.value = statisticsDetailsSav.value
})

onReachBottom(() => { more() })
</script>

<style scoped>
/* ============ 根容器 memberType 背景色 ============ */
.root.PAID_MEMBER {
  background-color: #241DC2;
}

.root.FRANCHISEE_MEMBER {
  background-color: #111;
}

.root.SVIP_MEMBER {
  background-color: #16171F;
}

.root {
  width: 100vw;
  min-height: 100vh;
  position: relative;
}

/* ============ 个人信息 ============ */
.info-box {
  display: flex;
  position: relative;
  padding: 32rpx 32rpx 0;
}

.portrait {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  border: 4rpx solid #FFF6;
}

.info-box .text-box {
  flex: 1;
  margin-left: 16rpx;
}

.info-box .text-box .title {
  display: flex;
  align-items: center;
}

.info-box .text-box .title text {
  color: #FFF;
  font-size: 32rpx;
  font-weight: 700;
  line-height: 40rpx;
  padding-right: 16rpx;
}

.info-box .text-box .title image {
  width: 72rpx;
  border-radius: inherit;
}

.info-box .text-box .text {
  margin-top: 8rpx;
  color: #FFF;
  font-size: 24rpx;
  line-height: 28rpx;
}

.info-box .text-box .text text {
  color: #FFD01C;
  font-size: 28rpx;
  padding: 0 4rpx;
}

.info-box .text-box .vip-class {
  color: #ccc;
  font-size: 22rpx;
  margin-top: 12rpx;
}

.info-box .info-right {
  display: flex;
  align-items: center;
}

.info-box .info-right text {
  color: #FFF;
  font-size: 24rpx;
}

.info-box .info-right image {
  width: 32rpx;
}

/* ============ 内容区 ============ */
.content {
  position: relative;
  padding: 0 32rpx;
}

.charts {
  background: #fff;
  border-radius: 16rpx;
  margin: 40rpx 0;
  padding: 32rpx;
}

/* tabs (两行文本, 继续手写 — custom-tabs 目前只支持单行 label) */
.tabs {
  border-radius: 12rpx;
  background: #F5F5F5;
  padding: 8rpx;
  display: flex;
}

.tabs-item {
  padding: 8rpx;
  flex: 1;
  text-align: center;
}

.tabs-item .title {
  color: #999;
  font-size: 28rpx;
  line-height: 42rpx;
}

.tabs-item .date-time {
  color: #999;
  font-size: 20rpx;
  line-height: 30rpx;
}

.tabs-item.tabs-act {
  background: #fff;
  border-radius: 12rpx;
}

.tabs-item.tabs-act .title {
  color: #111;
  font-weight: 500;
}

.tabs-item.tabs-act .date-time {
  color: #757575;
}

/* 退差提示 */
.hint {
  width: fit-content;
  max-width: 680rpx;
  height: 52rpx;
  background: rgba(255, 208, 28, 0.10);
  border-radius: 46rpx;
  padding: 6rpx 24rpx;
  margin: 24rpx auto 0;
  display: flex;
  align-items: center;
  text-align: center;
}

.hint .title {
  color: #999;
  font-size: 24rpx;
}

.hint .title-right {
  display: flex;
  align-items: center;
}

.hint .title-right text {
  color: #241DC2;
  font-size: 24rpx;
  padding-left: 20rpx;
}

.hint .title-right image {
  width: 32rpx;
}

/* 图表 */
.chart-box {
  position: relative;
  height: 400rpx;
  margin: 40rpx 0;
}

.chart-box .text-box {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
}

.chart-box .text-box .name {
  color: #999;
  font-size: 24rpx;
  line-height: 36rpx;
}

.chart-box .text-box .price {
  margin-top: 8rpx;
}

.chart-box .text-box .price .tag {
  color: #241DC2;
  font-size: 32rpx;
  font-weight: 700;
}

.chart-box .text-box .price .price-num {
  font-size: 56rpx;
  color: #241DC2;
}

.chart-box .text-box .time-box {
  color: #999;
  font-size: 20rpx;
  padding: 0 20rpx;
  height: 40rpx;
  background: #f5f5f5;
  line-height: 40rpx;
  border-radius: 20rpx;
  margin: 12rpx auto 0;
}

/* 分类图例 */
.price-type {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  padding: 0 8rpx;
}

.type-item {
  width: 50%;
  display: flex;
  align-items: center;
  margin-top: 24rpx;
}

.type-item .color {
  width: 18rpx;
  height: 18rpx;
  border-radius: 50%;
}

.type-item .type {
  color: #999;
  font-size: 24rpx;
  padding: 0 8rpx;
}

.type-item .price {
  color: #111;
  font-size: 24rpx;
  padding-left: 8rpx;
}

/* ============ 明细列表 ============ */
.list {
  background: #fff;
  border-radius: 16rpx;
  padding: 32rpx;
  margin-top: 40rpx;
}

.list-title {
  display: flex;
  align-items: center;
  margin-bottom: 24rpx;
}

.list-title image {
  width: 72rpx;
}

.list-title .name {
  color: #111;
  font-size: 28rpx;
  font-weight: 700;
  padding-left: 4rpx;
  line-height: 42rpx;
}

.list-item {
  padding-bottom: 32rpx;
  border-bottom: 1rpx solid #f5f5f5;
}

.list-item:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

/* 普通订单 */
.item-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 32rpx 0;
  border-bottom: 2rpx solid #F5F5F5;
}

.item-top .top-left {
  display: flex;
}

.item-top .top-left .text {
  color: #111;
  font-size: 24rpx;
}

.item-top .top-left .text-img {
  display: flex;
  align-items: center;
}

.item-top .top-left .text-img text {
  color: #757575;
  font-size: 24rpx;
}

.item-top .top-left .text-img image {
  width: 32rpx;
  margin-left: 4rpx;
}

.item-top .top-right {
  color: #999;
  font-size: 24rpx;
}

.item-cont {
  display: flex;
}

.item-cont .cont-list {
  margin-right: 16rpx;
}

.item-cont .cont-list image {
  width: 144rpx;
  height: 144rpx;
}

.item-cont .num {
  width: 144rpx;
  height: 144rpx;
  display: flex;
  justify-content: flex-end;
  flex: 1;
}

.item-cont .num .num-text {
  display: flex;
  justify-content: center;
  align-items: center;
}

.item-cont .num .num-text text {
  color: #999;
  font-size: 20rpx;
  line-height: 30rpx;
}

.item-cont .num .num-text image {
  width: 32rpx;
  margin-left: 4rpx;
}

.price-box {
  margin-top: 24rpx;
}

.price-box .price {
  display: flex;
  justify-content: flex-end;
  align-items: baseline;
}

.price-box .price text {
  color: #999;
  font-size: 24rpx;
}

.price-box .price .accent {
  color: #FF581B;
  font-size: 24rpx;
}

.price-box .price .accent.bold {
  color: #FF581B;
  font-size: 40rpx;
  font-weight: 600;
}

.price-box .price image {
  width: 32rpx;
}

.price-list {
  display: flex;
  background: #EFF4FE;
  padding: 24rpx 0;
  margin-top: 16rpx;
  border-radius: 8rpx;
}

.price-list .item-price {
  flex: 1;
  border-right: 1rpx solid #ccc;
}

.price-list .item-price:last-child {
  border-right: none;
}

.price-list .item-price .name {
  text-align: center;
  color: #999;
  font-size: 24rpx;
  line-height: 36rpx;
}

.price-list .item-price .price-num {
  text-align: center;
  color: #241DC2;
  font-size: 28rpx;
  padding-top: 8rpx;
}

/* 礼品券 (dateType===2) */
.top-box {
  display: flex;
  padding-top: 32rpx;
}

.top-box .price-juan-box {
  width: 156rpx;
  height: 148rpx;
  background-size: 100% 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.top-box .price-juan-box .price {
  display: flex;
  color: #241DC2;
  font-size: 64rpx;
  font-weight: 700;
}

.top-box .price-juan-box .price text {
  font-size: 24rpx;
  color: #241DC2;
  font-weight: 500;
}

.top-box .price-juan-box .text {
  font-size: 20rpx;
  color: #241DC2;
  font-weight: 500;
  line-height: 30rpx;
  padding: 0 10rpx;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  width: 100%;
}

.top-box .right {
  flex: 1;
  margin-left: 24rpx;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.top-box .right .title {
  color: #111;
  font-size: 24rpx;
  font-weight: 500;
  line-height: 36rpx;
}

.top-box .right .text-box {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
}

.top-box .right .text-box .text-l {
  color: #999;
  font-size: 24rpx;
  line-height: 36rpx;
}

.top-box .right .text-box .price {
  display: flex;
  justify-content: flex-end;
  align-items: baseline;
}

.top-box .right .text-box .price text {
  color: #999;
  font-size: 24rpx;
}

.top-box .right .text-box .price .accent {
  color: #FF581B;
  font-size: 24rpx;
}

.top-box .right .text-box .price .accent.bold {
  color: #FF581B;
  font-size: 40rpx;
  font-weight: 600;
}

.top-box .right .text-box .price image {
  width: 32rpx;
}

/* 底部 */
.more {
  text-align: center;
  padding: 32rpx 0 80rpx;
  color: #ccc;
  font-size: 24rpx;
}
</style>
