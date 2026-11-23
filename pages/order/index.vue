<template>
  <custom-navbar title="订单" :showBack="false" />
  <!-- Skyline: 不支持 page 级滚动, scroll-view 替代, 同时支持下拉刷新 + 触底加载 -->
  <scroll-view scroll-y class="order-page" :style="{ height: nav.windowHeight + 'px' }" show-scrollbar="false"
    :scroll-top="orderScrollTop" :refresher-enabled="true" :refresher-triggered="refreshing"
    @refresherrefresh="onOrderRefresh" @scrolltolower="onOrderScrollLower" @scroll="onOrderScroll">
    <view class="root" :class="{ tabsFixed: tabsFixed }">
      <!-- 未登录 -->
      <view v-if="!userStore.isLogin" class="no-login flex-col-center">
        <empty-data first-line="您还没有登录" second-line="请登录后查看订单"
          img-url="https://tcjk-dev.oss-cn-beijing.aliyuncs.com/wxa4.0/noData.png" />
        <view class="btn-login" :style="{ backgroundImage: `url(${imgPrefix}wxa4.0/other/toLogin.png)` }"
          @click="loginModalShow = true"></view>
        <dialog-login v-model:show="loginModalShow" @login-success="onLoginSuccess" />
      </view>

      <!-- 已登录 -->
      <template v-else>
        <!-- 猜你喜欢 -->
        <view v-if="likeList.length" class="like">
          <text class="like-title">猜你喜欢</text>
          <scroll-view class="like-list" :scroll-x="true" enable-flex show-scrollbar="false">
            <view class="flex px-lg">
              <view class="likelist-child" v-for="item in likeList" :key="item.productCode"
                @click="jumpToGoodsDetail(item)">
                <image class="radius-sm" lazy-load :src="imgPrefix + (item.logo || 'wxaNew/tcjk_1.png')"
                  mode="aspectFill" />
                <text class="name text-ellipsis">{{ item.name }}</text>
                <text class="num text-ellipsis text-tertiary">{{ item.saleCountTip }}</text>
              </view>
            </view>
          </scroll-view>
        </view>

        <!-- tabs 切换 -->
        <view id="tabs" class="tabs" :class="{ tabsFixed: tabsFixed }">
          <text v-for="tab in tabs" :key="tab.key" :class="{ active: tabsActive === tab.key }"
            @click="switchTab(tab.key)">{{ tab.label }}</text>
        </view>

        <!-- 订单列表 -->
        <view class="orderlist">
          <view v-for="item in currentOrders.content" :key="item.orderCode" class="order-child"
            @click="jumpToDetail(item)">
            <!-- 头部 -->
            <view class="header">
              <text class="text-primary font-bold text-md">订单编号：{{ item.orderCode }}</text>
              <text class="status" :class="{ 'text-accent': item.nowState === 'WAIT_PAY' }">
                <template v-if="item.nowState === 'WAIT_PAY'">{{ item.countdownStr }} </template>
                {{ item.nowStateStr }}
              </text>
            </view>

            <!-- 店铺 -->
            <view class="dianpu">
              <text class="delivery-tag text-sm">{{ item.deliveryTypeLabel }}</text>
              <text class="text-tertiary text-sm">同城酒库 {{ item.shortName }} 为您服务</text>
            </view>

            <!-- 商品 + 金额 -->
            <view class="order-child-count">
              <view class="imgbox">
                <image v-for="(orderItem, idx) in (item.orderItems || []).slice(0, 3)" :key="orderItem.productId || idx"
                  lazy-load :src="imgPrefix + (orderItem.logo || 'wxaNew/tcjk_1.png')" mode="aspectFill" />
              </view>
              <view class="pricebox">
                <text class="num-font text-primary">{{ formatMoney(item.payableAmount) }}</text>
                <text class="text-tertiary text-sm">共{{ item.quantity }}件</text>
              </view>
            </view>

            <!-- 底部按钮 -->
            <view class="footer" @click.stop>
              <!-- 更多 -->
              <view v-if="item.moreDisplayedButtons?.length" class="morebox">
                <view v-if="item.showMoreBtn" class="mask" @click.stop="toggleMore(item)"></view>
                <button class="btn-more text-brand" @click.stop="toggleMore(item)">更多</button>
                <view v-if="item.showMoreBtn" class="btnlist">
                  <text v-for="btn in item.moreDisplayedButtons" :key="btn.action" class="text-brand"
                    @click.stop="btnClick(item, btn.action)">{{ btn.title }}</text>
                </view>
              </view>
              <!-- 售后状态 -->
              <text v-if="item.afterSalesStatus" class="after-sale-state text-accent">{{ item.afterSalesStatus }}</text>
              <!-- 主按钮 -->
              <view class="btnbox">
                <button v-for="btn in item.displayedButtons" :key="btn.action"
                  :class="isPrimaryAction(btn.action) ? 'btn-primary' : 'btn-plain'"
                  @click.stop="btnClick(item, btn.action)">{{
                  btn.title }}</button>
              </view>
            </view>
          </view>
        </view>

        <!-- 空状态 -->
        <view v-if="currentOrders.totalSize === 0" class="noDatabox flex-col-center">
          <uni-icons type="cart" size="80" color="#ccc" />
          <text class="text-tertiary mt-md">订单空空如也，快去选购吧</text>
          <view class="mt-lg py-md px-xl bg-brand text-white radius-pill" @click="goHome">去下单</view>
        </view>
      </template>
    </view>
  </scroll-view>
</template>

<script setup>
import { ref, computed, nextTick, onUnmounted } from 'vue'
import { onShow, onLoad } from '@dcloudio/uni-app'
import { getNavInfo } from '@/utils/nav'
import { useUserStore } from '@/store/user'
import { getOrderList, getOrderByCode, confirmReceipt, cancelOrder as apiCancelOrder, deleteOrder, getPaymentType } from '@/api/order'
import { getRecommendProducts } from '@/api/product'
import { buyAgain } from '@/api/cart'
import { formatMoney, toast } from '@/utils'

const nav = getNavInfo()
const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const userStore = useUserStore()

// ========== 状态 ==========
const loginModalShow = ref(false)
const loginModalRef = ref(null)

const tabs = [
  { key: 'ALL', label: '全部订单' },
  { key: 'AFTER_SALE', label: '退款/售后' },
]
const tabsActive = ref('ALL')
const tabsFixed = ref(false)
const tabsScrollTop = ref(0)

// Skyline scroll-view 替代 onPageScroll / onPullDownRefresh / onReachBottom
const orderScrollTop = ref(0)
const refreshing = ref(false)

const likeList = ref([])
const ordersAll = ref({ content: [], totalPage: 0, totalSize: 0 })
const ordersAfter = ref({ content: [], totalPage: 0, totalSize: 0 })
const paramsAll = ref({ page: 0, size: 20 })
const paramsAfter = ref({ page: 0, size: 20 })

// 所有 WAIT_PAY 订单的定时器句柄 (onUnmounted 时清理)
const intervalMap = new Map()

const currentOrders = computed(() => tabsActive.value === 'ALL' ? ordersAll.value : ordersAfter.value)

// ========== 工具 ==========
/** 格式化秒 → "XX:XX:XX" 或 "XX秒" */
const formatDuring = (sec) => {
  sec = Math.max(0, Math.floor(sec))
  if (sec < 60) return `${sec}秒`
  if (sec < 3600) {
    const m = Math.floor(sec / 60)
    const s = sec % 60
    return `${m}分${s}秒`
  }
  const h = Math.floor(sec / 3600)
  const m = Math.floor((sec % 3600) / 60)
  const s = sec % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

/** 判断按钮是否为主操作（实心按钮） */
const isPrimaryAction = (action) => {
  return ['go_payment', 'again_buy'].includes(action)
}

/** 登录成功回调 */
const onLoginSuccess = async () => {
  uni.showTabBar({ animation: true })
  await refreshData()
}

// ========== 数据请求 ==========
const refreshData = async () => {
  paramsAll.value = { page: 0, size: 20 }
  paramsAfter.value = { page: 0, size: 20 }
  await Promise.allSettled([fetchLikeList(), fetchOrderList('ALL'), fetchOrderList('AFTER_SALE')])
}

const fetchLikeList = async () => {
  if (!userStore.isLogin) return
  try {
    const data = await getRecommendProducts({
      productRecommend: 'SALE_COUNT',
      searchChannel: 'WXA',
      stockChannel: 'NORMAL',
    })
    likeList.value = data || []
    setTimeout(() => {
      uni.createSelectorQuery().select('#tabs').boundingClientRect(rect => {
        if (rect) tabsScrollTop.value = rect.top
      }).exec()
    }, 250)
  } catch (_) { }
}

const fetchOrderList = async (view, more) => {
  if (!userStore.isLogin) return
  const params = { ...(view === 'ALL' ? paramsAll.value : paramsAfter.value), view }
  try {
    const res = await getOrderList(params)
    res.content.forEach(item => {
      item.showMoreBtn = false
      if (item.nowState === 'WAIT_PAY') startCountdown(item)
    })
    const target = view === 'ALL' ? ordersAll : ordersAfter
    target.value = {
      content: more === 'more' ? [...target.value.content, ...res.content] : res.content,
      totalPage: res.totalPage,
      totalSize: res.totalSize,
    }
    if (more !== 'more') {
      if (view === 'ALL') paramsAll.value.page = 0
      else paramsAfter.value.page = 0
    }
  } catch (_) { }
}

// ========== 倒计时 ==========
const clearIntervalFor = (orderCode) => {
  if (intervalMap.has(orderCode)) {
    clearInterval(intervalMap.get(orderCode))
    intervalMap.delete(orderCode)
  }
}

const startCountdown = (item) => {
  // 定时器已在跑 → 跳过, 避免切 tab / 刷新列表时反复重建
  if (intervalMap.has(item.orderCode)) return
  clearIntervalFor(item.orderCode)
  const endPayTime = Math.floor(item.endPayTime / 1000)
  const now = Math.floor(Date.now() / 1000)
  let countdown = Math.max(0, endPayTime - now)
  item.countdownStr = formatDuring(countdown)
  const timer = setInterval(() => {
    countdown--
    if (countdown <= 0) {
      clearInterval(timer)
      intervalMap.delete(item.orderCode)
      fetchOrderList(tabsActive.value)
      return
    }
    item.countdownStr = formatDuring(countdown)
  }, 1000)
  intervalMap.set(item.orderCode, timer)
}

// ========== 事件 ==========
const switchTab = (key) => {
  if (tabsActive.value === key) return
  tabsActive.value = key
  // 替代 uni.pageScrollTo({ scrollTop: 0 })
  orderScrollTop.value = 0
  nextTick(() => { orderScrollTop.value = -1 })  // 允许下次再滚到 0
}

const toggleMore = (item) => {
  item.showMoreBtn = !item.showMoreBtn
}

const goHome = () => {
  uni.switchTab({ url: '/pages/home/index' })
}

const jumpToDetail = (item) => {
  uni.navigateTo({ url: `/pages-sub/user/address/selectAddress?orderCode=${item.orderCode}` })
}

const jumpToGoodsDetail = (item) => {
  // TODO: 替换为实际商品详情页路径
  // uni.navigateTo({ url: `/pages_takeout/goodsDetail/index?productCode=${item.productCode}` })
}

/**
 * 按钮点击分发
 * action: go_payment / again_buy / conform_delivery / apply_returns / lookup_return / cancel / delete_order / go_comments / re_order
 */
const btnClick = (item, action) => {
  item.showMoreBtn = false
  switch (action) {
    case 'go_payment': goPay(item); break
    case 'again_buy': againBuy(item); break
    case 'conform_delivery': confirmDelivery(item); break
    case 'apply_returns': navigatePlaceholder('申请售后'); break
    case 'lookup_return': navigatePlaceholder('售后进度'); break
    case 'cancel': cancelConfirm(item); break
    case 'delete_order': deleteConfirm(item); break
    case 'go_comments': navigatePlaceholder('评价晒单'); break
    case 're_order': reOrder(item); break
  }
}

// 暂未实现的跳转目标先统一 toast
const navigatePlaceholder = (name) => {
  toast(`${name}页面开发中`)
}

const goPay = async (item) => {
  try {
    const res = await getPaymentType({ userId: userStore.memberId, orderCode: item.orderCode })
    const payInfo = {
      composeFlag: res.composeFlag,
      walletFlag: res.walletFlag,
      paymentWay: item.paymentWay,
      otherPayAmount: res.otherPayAmount,
      walletPayAmount: res.walletPayAmount,
      payableTotalAmount: item.payableAmount,
      orderCode: item.orderCode,
      summaryOrder: false,
      endPayTime: item.endPayTime,
      deliverType: item.deliverType,
    }
    if (payInfo.composeFlag || payInfo.paymentWay === 'WALLET') {
      toast('钱包/组合支付暂未接入')
      return
    }
    if (payInfo.paymentWay === 'BEER_CARD') {
      toast('啤酒卡支付暂未接入')
      return
    }
    uni.setStorageSync('payInfoData', payInfo)
    navigatePlaceholder('第三方支付')
  } catch (_) { }
}

const againBuy = async (item) => {
  if (item.orderItems.length > 1) {
    try {
      await buyAgain({ depotProduct: false, orderCode: item.orderCode })
      uni.switchTab({ url: '/pages/wine/index' })
    } catch (_) { }
  } else {
    navigatePlaceholder('单商品立即购买')
  }
}

const confirmDelivery = (item) => {
  uni.showModal({
    title: '提示', content: '您确定收到货了吗？',
    success: async (r) => {
      if (!r.confirm) return
      try {
        await confirmReceipt({ orderCode: item.orderCode })
        toast('确认收货成功')
        fetchOrderList(tabsActive.value)
      } catch (_) { }
    },
  })
}

const cancelConfirm = (item) => {
  uni.showModal({
    title: '提示', content: '您确定取消该订单吗？',
    success: async (r) => {
      if (!r.confirm) return
      try {
        await apiCancelOrder({ orderCode: item.orderCode, cause: '' })
        toast('订单取消成功')
        fetchOrderList(tabsActive.value)
      } catch (_) { }
    },
  })
}

const deleteConfirm = (item) => {
  uni.showModal({
    title: '提示', content: '您确定删除该订单吗？',
    success: async (r) => {
      if (!r.confirm) return
      try {
        await deleteOrder({ orderCode: item.orderCode })
        toast('订单删除成功')
        fetchOrderList(tabsActive.value)
      } catch (_) { }
    },
  })
}

const reOrder = async (item) => {
  try {
    const detail = await getOrderByCode({ orderCode: item.orderCode })
    const key = `reOrderItems_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`
    detail.orderItems = (detail.orderItems || []).filter(i => i.type === 'normal')
    uni.setStorageSync(key, detail)
    navigatePlaceholder('重新下单')
  } catch (_) { }
}

// ========== 生命周期 ==========
onLoad(() => {
  if (!userStore.isLogin) return
  uni.createSelectorQuery().in(instance).select('#tabs').boundingClientRect(rect => {
    if (rect) tabsScrollTop.value = rect.top
  }).exec()
})

onShow(async () => {
  if (!userStore.isLogin) return
  await refreshData()
})

// Skyline scroll-view 替代 onPageScroll
const onOrderScroll = (e) => {
  tabsFixed.value = e.detail.scrollTop >= tabsScrollTop.value
}

// Skyline scroll-view 替代 onPullDownRefresh
const onOrderRefresh = async () => {
  if (!userStore.isLogin) { refreshing.value = false; return }
  await refreshData()
  refreshing.value = false
}

// Skyline scroll-view 替代 onReachBottom
const onOrderScrollLower = () => {
  if (!userStore.isLogin) return
  const target = tabsActive.value === 'ALL' ? ordersAll.value : ordersAfter.value
  const params = tabsActive.value === 'ALL' ? paramsAll.value : paramsAfter.value
  if (params.page < target.totalPage - 1) {
    params.page += 1
    fetchOrderList(tabsActive.value, 'more')
  }
}

onUnmounted(() => {
  intervalMap.forEach(t => clearInterval(t))
  intervalMap.clear()
})
</script>

<style src="./order.css" scoped></style>
