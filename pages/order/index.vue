<template>
  <view class="order-page">
    <!-- 第一块: 未登录 / 常买 -->
    <view class="root">
      <view v-if="!userStore.isLogin" class="no-login empty-center">
        <empty-data first-line="您还没有登录" second-line="请登录后查看订单" img-url="wxa4.0/noData.png" />
        <view class="btn-login" :style="{ backgroundImage: `url(${imgPrefix}wxa4.0/other/toLogin.png)` }"
          @click="loginModalShow = true" />
        <dialog-login v-model:show="loginModalShow" @login-success="onLoginSuccess" />
      </view>

      <view v-if="userStore.isLogin && likeList.length" class="like flex-col animate-fade-down animate-delay-1">
        <image class="like-bg" :src="imgPrefix + 'wxa4.0/order/like-bgimg.png'" mode="aspectFill" />
        <image class="text-changmai" :src="imgPrefix + 'wxa4.0/other/text-changmai.png'" mode="aspectFill" />
        <scroll-view class="like-list" :scroll-x="true">
          <view class="like-list-item" v-for="item in likeList" :key="item.productCode"
            @click="jumpToProductDetail(item)">
            <image class="like-img radius-sm" lazy-load :src="imgPrefix + (item.logo || FALLBACK_IMG)"
              mode="aspectFill" />
            <text class="name text-ellipsis font-w700">{{ item.name }}</text>
            <text class="num text-ellipsis text-color-tertiary">{{ item.saleCountTip }}</text>
          </view>
        </scroll-view>
      </view>
    </view>

    <!-- Tabs sticky -->
    <view class="tabs-sticky" v-if="userStore.isLogin">
      <custom-tabs v-model:active="tabsActive" :items="tabs" :item-width="150" :item-height="86" :gap="40" :padding="32"
        :show-shadow="tabsStuck" :bg-color="tabsStuck ? '#fff' : '#f5f5f5'" @change="onTabsChange" />
    </view>

    <!-- 订单列表 -->
    <view class="root" v-if="userStore.isLogin">
      <view class="orderlist" v-if="currentLoaded && currentOrders.content.length">
        <view v-for="item in currentOrders.content" :key="item.orderCode" class="order-child"
          @click="jumpToOrderDetail(item)">
          <view class="header">
            <text class="font-w900 text-md">{{ item.returnCode ? '退单编号' : '订单编号' }}：{{ item.returnCode || item.orderCode
            }}</text>
            <text class="status" :class="{ 'status--wait': item.nowState === 'WAIT_PAY' }">
              <template v-if="item.nowState === 'WAIT_PAY'">{{ item.countdownStr }} </template>{{ item.nowStateStr }}
            </text>
          </view>
          <view class="dianpu">
            <text class="delivery-tag text-sm">{{ item.deliveryTypeLabel }}</text>
            <text class="text-color-tertiary text-sm">同城酒库 {{ item.shortName }} 为您服务</text>
          </view>
          <view class="order-child-count">
            <view class="imgbox">
              <image v-for="(o, idx) in (item.orderItems || []).slice(0, 3)" :key="o.productId || idx" lazy-load
                class="order-img" :src="imgPrefix + (o.logo || FALLBACK_IMG)" mode="aspectFill" />
            </view>
            <view class="pricebox">
              <text class="price-value num-font text-color-primary">{{ formatMoney(item.payableAmount) }}</text>
              <text class="price-count text-color-tertiary text-sm">共{{ item.quantity }}件</text>
            </view>
          </view>
          <view class="footer" @click.stop>
            <view v-if="item.moreDisplayedButtons?.length" class="morebox">
              <view v-if="item.showMoreBtn" class="mask" @click="item.showMoreBtn = false" />
              <button class="btn-more text-color-brand" @click="item.showMoreBtn = !item.showMoreBtn">更多</button>
              <view v-if="item.showMoreBtn" class="btnlist">
                <text v-for="b in item.moreDisplayedButtons" :key="b.action" class="more-item text-color-brand"
                  @click="btnClick(item, b.action)">{{ b.title }}</text>
              </view>
            </view>
            <text v-if="item.afterSalesStatus" class="after-sale-state text-color-accent">{{ item.afterSalesStatus
            }}</text>
            <view class="btnbox">
              <button v-for="b in item.displayedButtons" :key="b.action"
                :class="['btn', isPrimary(b.action) ? 'btn-primary' : 'btn-plain']" @click="btnClick(item, b.action)">{{
                b.title
                }}</button>
            </view>
          </view>
        </view>
      </view>
      <view class="empty-center" v-if="currentLoaded && currentOrders.totalSize === 0">
        <empty-data first-line="订单空空如也，快去选购吧" img-url="wxa4.0/noData.png" />
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, nextTick } from 'vue'
import { onShow, onHide, onPageScroll, onReachBottom, onPullDownRefresh } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { getOrderList, getOrderByCode, confirmReceipt, cancelOrder as apiCancelOrder, deleteOrder, getPaymentType } from '@/api/order'
import { getRecommendProducts } from '@/api/product'
import { buyAgain } from '@/api/cart'
import { formatMoney, toast } from '@/utils'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const FALLBACK_IMG = 'wxaNew/tcjk_1.png'
const PAGE_SIZE = 20
const PRIMARY_ACTIONS = ['go_payment', 'again_buy']
const userStore = useUserStore()

// ===== 状态 =====
const loginModalShow = ref(false)
const tabs = [{ key: 'ALL', label: '全部订单' }, { key: 'AFTER_SALE', label: '退款/售后' }]
const tabsActive = ref('ALL')
const likeList = ref([])
const intervalMap = new Map()

// ===== tabs 吸顶检测 =====
const tabsStuck = ref(false)
let tabsStickyTop = 0

/** 测量 tabs-sticky 距离 page 顶部的绝对 offsetTop */
const measureTabsTop = () => {
  const q = uni.createSelectorQuery()
  q.selectViewport().scrollOffset()
  q.select('.tabs-sticky').boundingClientRect()
  q.exec((res) => {
    const [viewport, tabs] = res
    if (tabs) tabsStickyTop = Math.max(0, Math.round(tabs.top + (viewport?.scrollTop || 0)))
  })
}

const orders = {
  ALL: ref({ content: [], totalPage: 0, totalSize: 0, loaded: false }),
  AFTER_SALE: ref({ content: [], totalPage: 0, totalSize: 0, loaded: false }),
}
const params = {
  ALL: { page: 0, size: PAGE_SIZE },
  AFTER_SALE: { page: 0, size: PAGE_SIZE },
}

const currentOrders = computed(() => orders[tabsActive.value].value)
const currentLoaded = computed(() => currentOrders.value.loaded)

// ===== 工具 =====
const formatDuring = (sec) => {
  sec = Math.max(0, Math.floor(sec))
  if (sec < 60) return `${sec}秒`
  if (sec < 3600) return `${Math.floor(sec / 60)}分${sec % 60}秒`
  return new Date(sec * 1000).toISOString().slice(11, 19)
}
const isPrimary = (a) => PRIMARY_ACTIONS.includes(a)

// ===== 请求 =====
/** 只刷新当前 tab, 另一个 tab 首次切换过去时再懒加载 */
const refreshData = async () => {
  params[tabsActive.value].page = 0
  await Promise.allSettled([fetchLikeList(), fetchOrderList(tabsActive.value)])
}
const fetchLikeList = async () => {
  if (!userStore.isLogin) return
  try {
    const data = await getRecommendProducts({ productRecommend: 'SALE_COUNT', searchChannel: 'WXA', stockChannel: 'NORMAL' })
    likeList.value = data || []
  } catch (_) { }
}
const fetchOrderList = async (view, more) => {
  if (!userStore.isLogin) return
  try {
    const res = await getOrderList({ ...params[view], view })
    res.content.forEach(item => {
      item.showMoreBtn = false
      if (item.nowState === 'WAIT_PAY') startCountdown(item)
    })
    const target = orders[view].value
    target.content = more ? [...target.content, ...res.content] : res.content
    target.totalPage = res.totalPage
    target.totalSize = res.totalSize
    target.loaded = true
  } catch (_) {
    if (!more) orders[view].value.loaded = true
  }
}

// ===== 倒计时 =====
const startCountdown = (item) => {
  if (intervalMap.has(item.orderCode)) return
  let countdown = Math.max(0, Math.floor(item.endPayTime / 1000) - Math.floor(Date.now() / 1000))
  item.countdownStr = formatDuring(countdown)
  const timer = setInterval(() => {
    countdown--
    if (countdown <= 0) {
      clearInterval(timer); intervalMap.delete(item.orderCode); fetchOrderList(tabsActive.value); return
    }
    item.countdownStr = formatDuring(countdown)
  }, 1000)
  intervalMap.set(item.orderCode, timer)
}

// ===== 事件 =====
const jumpToOrderDetail = (item) => uni.navigateTo({ url: `/pages-sub/order/details/details?orderCode=${item.orderCode}` })
const jumpToEvaluate = (item) => uni.navigateTo({ url: `/pages-sub/order/evaluate/index?orderCode=${item.orderCode}` })
const jumpToProductDetail = (item) => uni.navigateTo({ url: `/pages-sub/product/detail?productCode=${item.productCode}` })

const btnClick = (item, action) => {
  item.showMoreBtn = false
  switch (action) {
    case 'go_payment': goPay(item); break
    case 'again_buy': againBuy(item); break
    case 'conform_delivery': confirmAction('您确定收到货了吗？', () => confirmReceipt({ orderCode: item.orderCode }), '确认收货成功'); break
    case 'cancel': confirmAction('您确定取消该订单吗？', () => apiCancelOrder({ orderCode: item.orderCode, cause: '' }), '订单取消成功'); break
    case 'delete_order': confirmAction('您确定删除该订单吗？', () => deleteOrder({ orderCode: item.orderCode }), '订单删除成功'); break
    case 'apply_returns': uni.navigateTo({ url: `/pages-sub/order/return/return?orderCode=${item.orderCode}&scene=apply` }); break
    case 'lookup_return': uni.navigateTo({ url: `/pages-sub/order/return/return?orderCode=${item.orderCode}&scene=detail` }); break
    case 'go_comments': jumpToEvaluate(item); break
    case 're_order': reOrder(item); break
  }
}

const goPay = async (item) => {
  try {
    const r = await getPaymentType({ userId: userStore.memberId, orderCode: item.orderCode })
    const payInfo = { composeFlag: r.composeFlag, walletFlag: r.walletFlag, paymentWay: item.paymentWay, otherPayAmount: r.otherPayAmount, walletPayAmount: r.walletPayAmount, payableTotalAmount: item.payableAmount, orderCode: item.orderCode, summaryOrder: false, endPayTime: item.endPayTime, deliverType: item.deliverType }
    if (payInfo.composeFlag || payInfo.paymentWay === 'WALLET') return toast('钱包/组合支付暂未接入')
    if (payInfo.paymentWay === 'BEER_CARD') return toast('啤酒卡支付暂未接入')
    uni.setStorageSync('payInfoData', payInfo)
    toast('第三方支付页面开发中')
  } catch (_) { }
}
const againBuy = async (item) => {
  if (item.orderItems.length > 1) {
    try { await buyAgain({ depotProduct: false, orderCode: item.orderCode }); uni.switchTab({ url: '/pages/wine/index' }) } catch (_) { }
  } else {
    uni.navigateTo({ url: `/pages-sub/settlement/index?orderCode=${item.orderCode}` })
  }
}
const reOrder = async (item) => {
  try {
    const d = await getOrderByCode({ orderCode: item.orderCode })
    const key = `reOrderItems_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`
    uni.setStorageSync(key, { ...d, orderItems: (d.orderItems || []).filter(i => i.type === 'normal') })
    uni.navigateTo({ url: `/pages-sub/settlement/index?orderCode=${item.orderCode}` })
  } catch (_) { }
}

const confirmAction = (content, apiCall, msg) => {
  uni.showModal({
    title: '提示', content,
    success: async (r) => {
      if (!r.confirm) return
      try { await apiCall(); toast(msg); fetchOrderList(tabsActive.value) } catch (_) { }
    },
  })
}

// ===== 事件 =====
const onTabsChange = () => {
  uni.pageScrollTo({ scrollTop: 0, duration: 200 })
  const v = tabsActive.value
  // 目标 tab 首次切换时懒加载
  if (!orders[v].value.loaded) {
    params[v].page = 0
    fetchOrderList(v)
    return
  }
  // 缓存 tab: 重启倒计时 (onHide 离开页面时已清理计时器)
  orders[v].value.content.forEach(item => {
    if (item.nowState === 'WAIT_PAY') startCountdown(item)
  })
}

// ===== 页面滚动 / 生命周期钩子 =====
onPageScroll((e) => {
  tabsStuck.value = e.scrollTop >= tabsStickyTop
})

onReachBottom(() => {
  if (!userStore.isLogin) return
  const v = tabsActive.value
  if (params[v].page < orders[v].value.totalPage - 1) { params[v].page += 1; fetchOrderList(v, true) }
})

onPullDownRefresh(async () => {
  if (!userStore.isLogin) { uni.stopPullDownRefresh(); return }
  try { await refreshData() } finally { uni.stopPullDownRefresh() }
})

// ===== 生命周期 =====
const onLoginSuccess = async () => { uni.showTabBar({ animation: true }); await refreshData(); nextTick(measureTabsTop) }

onShow(async () => {
  if (!userStore.isLogin) return
  await refreshData()
  // 数据加载完, DOM 渲染后再测量 offsetTop
  nextTick(measureTabsTop)
})

/** 离开页面清理倒计时, 避免后台空跑 (回到页面时 onShow 拉取 / 切 tab 会重建) */
onHide(() => { intervalMap.forEach(t => clearInterval(t)); intervalMap.clear() })
</script>

<style scoped>
/* sticky tabs: position: sticky 相对 page 滚动, top: 0 = 系统导航栏底部 */
.tabs-sticky {
  position: sticky;
  top: 0;
  z-index: 100;
}

.root {
  background-color: var(--color-bg);
  overflow: hidden;
}

.no-login {
  min-height: 100vh;
}

.btn-login {
  margin: 24rpx auto;
  width: 204rpx;
  height: 88rpx;
  background-size: 100%;
}

/* 常买 */
.like {
  position: relative;
  margin: 32rpx;
  border-radius: var(--radius-md);
  overflow: hidden;
}

.like-bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  pointer-events: none;
  border-radius: var(--radius-md);
}

.like .text-changmai,
.like .like-list {
  position: relative;
  z-index: 1;
}

.text-changmai {
  width: 90rpx;
  height: 32rpx;
  margin: 26rpx 26rpx 0;
}

.like-list {
  height: 260rpx;
  margin: 18rpx;
  white-space: nowrap;
}

.like-list-item {
  display: inline-block;
  width: 160rpx;
}

.like-list-item+.like-list-item {
  margin-left: var(--spacing-sm);
}

.like-img {
  width: 160rpx;
  height: 160rpx;
  background: #F6F6F6;
}

.like-list-item .name {
  display: block;
  margin-top: var(--spacing-sm);
  line-height: 36rpx;
  font-size: var(--font-base);
  font-weight: 500;
}

.like-list-item .num {
  display: block;
  line-height: 36rpx;
  font-size: var(--font-sm);
  font-weight: 500;
}

/* 订单 */
.orderlist {
  margin-bottom: 80rpx;
  padding: 0 32rpx;
}

.order-child {
  padding: var(--spacing-md) var(--spacing-lg);
  background: var(--color-card);
  border-radius: var(--radius-md);
  margin-top: var(--spacing-lg);
}

.order-child .header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.order-child .status {
  line-height: 36rpx;
  font-size: var(--font-base);
  font-weight: 500;
  color: #FF581B;
}

.order-child .status--wait {
  color: var(--brand-accent);
}

.order-child .dianpu {
  display: flex;
  align-items: center;
  height: 36rpx;
  margin-top: 8rpx;
}

.delivery-tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 32rpx;
  padding: 0 12rpx;
  margin-right: 8rpx;
  color: var(--color-text-tertiary);
  background: #F5F5F5;
  border-radius: 24rpx 12rpx 2rpx 24rpx;
}

.order-child-count {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 144rpx;
  margin-top: var(--spacing-lg);
  gap: var(--spacing-sm);
}

.order-child-count .imgbox {
  display: flex;
  height: 144rpx;
  gap: var(--spacing-sm);
}

.order-img {
  width: 144rpx;
  height: 144rpx;
  background: #F6F6F6;
  border-radius: 4rpx;
}

.order-child-count .pricebox {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.price-value {
  line-height: 32rpx;
  font-size: var(--font-xl);
  font-weight: 600;
}

.price-count {
  margin-top: 8rpx;
  line-height: 30rpx;
}

.order-child .footer {
  display: flex;
  align-items: center;
  height: 64rpx;
  margin-top: 40rpx;
}

.order-child .btnbox {
  display: flex;
  align-items: center;
  height: 64rpx;
  margin-left: auto;
  gap: 24rpx;
}

.btn,
.btn-more {
  height: 64rpx;
  padding: 0 24rpx;
  font-size: var(--font-base);
  font-weight: 700;
  line-height: 64rpx;
  border: none;
  background: transparent;
}

.btn::after,
.btn-more::after {
  border: none;
}

.btn-primary {
  color: #fff;
  background: var(--brand-primary);
  border-radius: 32rpx 32rpx 8rpx 32rpx;
}

.btn-plain {
  color: var(--brand-primary);
  background: #fff;
  border: 1rpx solid var(--brand-primary);
  border-radius: 32rpx;
}

.btn-more {
  padding: 0 16rpx;
  color: var(--brand-primary);
}

.order-child .after-sale-state {
  margin-right: auto;
  font-size: var(--font-base);
  font-weight: 500;
}

.morebox {
  position: relative;
  height: 64rpx;
}

.morebox .mask {
  position: fixed;
  inset: 0;
  z-index: 1;
  background: transparent;
}

.morebox .btnlist {
  position: absolute;
  top: 76rpx;
  left: 0;
  z-index: 2;
  width: 260rpx;
  background: #fff;
  border-radius: var(--radius-lg);
  box-shadow: 0 0 20rpx rgba(0, 0, 0, 0.1);
}

.morebox .btnlist::before {
  content: '';
  position: absolute;
  top: -26rpx;
  left: 20rpx;
  width: 0;
  height: 0;
  border: 14rpx solid transparent;
  border-bottom-color: #fff;
}

.more-item {
  display: block;
  padding: 0 var(--spacing-lg);
  line-height: 90rpx;
  font-size: var(--font-base);
  font-weight: 700;
}
</style>
