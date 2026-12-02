<template>
  <custom-navbar title="订单" :showBack="false" />
  <scroll-view scroll-y type="custom" class="order-page" :show-scrollbar="false"
    :style="{ height: scrollAreaHeight + 'px' }" :scroll-top="orderScrollTop" :refresher-enabled="true"
    :refresher-triggered="refreshing" @refresherrefresh="onOrderRefresh" @scrolltolower="onOrderScrollLower">
    <!-- 第一块 root: 未登录 / 常买列表 -->
    <view class="root">
      <!-- 未登录 -->
      <view v-if="!userStore.isLogin" class="no-login flex-col-center">
        <empty-data first-line="您还没有登录" second-line="请登录后查看订单" :img-url="imgPrefix + 'wxa4.0/noData.png'" />
        <view class="btn-login" :style="{ backgroundImage: `url(${imgPrefix}wxa4.0/other/toLogin.png)` }"
          @click="loginModalShow = true"></view>
        <dialog-login v-model:show="loginModalShow" @login-success="onLoginSuccess" />
      </view>

      <!-- 已登录: 常买列表 -->
      <view v-if="userStore.isLogin && likeList.length" class="like flex-col animate-fade-down animate-delay-1">
        <image class="like-bg" :src="imgPrefix + 'wxa4.0/order/like-bgimg.png'" mode="aspectFill" />
        <image class="text-changmai" :src="imgPrefix + 'wxa4.0/other/text-changmai.png'" mode="aspectFill" />
        <scroll-view class="like-list" :scroll-x="true" enable-flex :show-scrollbar="false">
          <view class="like-list-item" v-for="item in likeList" :key="item.productCode">
            <image class="radius-sm" lazy-load :src="imgPrefix + (item.logo || 'wxaNew/tcjk_1.png')"
              mode="aspectFill" />
            <text class="name text-ellipsis font-w700">{{ item.name }}</text>
            <text class="num text-ellipsis text-color-tertiary">{{ item.saleCountTip }}</text>
          </view>
        </scroll-view>
      </view>
    </view>

    <!-- tabs 吸顶区 (sticky-header 必须是 scroll-view 的直接子节点) -->
    <sticky-header v-if="userStore.isLogin">
      <custom-tabs v-model:active="tabsActive" :items="tabs" :item-width="150" :item-height="86" :gap="40" :padding="32"
        :show-shadow="true" @change="onTabChange" />
    </sticky-header>

    <!-- 第二块 root: 订单列表 + 空状态 -->
    <view class="root" v-if="userStore.isLogin">
      <!-- 订单列表 -->
      <view class="orderlist" v-if="currentLoaded && currentOrders.content.length">
        <view v-for="item in currentOrders.content" :key="item.orderCode" class="order-child"
          @click="jumpToDetail(item)">
          <!-- 头部 -->
          <view class="header">
            <text v-if="!item.returnCode" class="text-color-primary font-w900 text-md">订单编号：{{ item.orderCode }}</text>
            <text v-else class="text-color-primary font-w900 text-md">退单编号：{{ item.returnCode }}</text>
            <text class="status" :class="{ 'text-color-accent': item.nowState === 'WAIT_PAY' }">
              <template v-if="item.nowState === 'WAIT_PAY'">{{ item.countdownStr }} </template>
              {{ item.nowStateStr }}
            </text>
          </view>

          <!-- 店铺 -->
          <view class="dianpu">
            <text class="delivery-tag text-sm">{{ item.deliveryTypeLabel }}</text>
            <text class="text-color-tertiary text-sm">同城酒库 {{ item.shortName }} 为您服务</text>
          </view>

          <!-- 商品 + 金额 -->
          <view class="order-child-count">
            <view class="imgbox">
              <image v-for="(orderItem, idx) in (item.orderItems || []).slice(0, 3)" :key="orderItem.productId || idx"
                lazy-load :src="imgPrefix + (orderItem.logo || 'wxaNew/tcjk_1.png')" mode="aspectFill" />
            </view>
            <view class="pricebox">
              <text class="num-font text-color-primary">{{ formatMoney(item.payableAmount) }}</text>
              <text class="text-color-tertiary text-sm">共{{ item.quantity }}件</text>
            </view>
          </view>

          <!-- 底部按钮 -->
          <view class="footer" @click.stop>
            <!-- 更多 -->
            <view v-if="item.moreDisplayedButtons?.length" class="morebox">
              <view v-if="item.showMoreBtn" class="mask" @click.stop="toggleMore(item)"></view>
              <button class="btn-more text-color-brand" @click.stop="toggleMore(item)">更多</button>
              <view v-if="item.showMoreBtn" class="btnlist">
                <text v-for="btn in item.moreDisplayedButtons" :key="btn.action" class="text-color-brand"
                  @click.stop="btnClick(item, btn.action)">{{ btn.title }}</text>
              </view>
            </view>
            <!-- 售后状态 -->
            <text v-if="item.afterSalesStatus" class="after-sale-state text-color-accent">{{ item.afterSalesStatus
              }}</text>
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

      <!-- 空状态 (仅在首次加载完成后才展示, 避免闪现) -->
      <view class="noDatabox" v-if="currentLoaded && currentOrders.totalSize === 0">
        <empty-data first-line="订单空空如也，快去选购吧" :img-url="'wxa4.0/noData.png'" />
      </view>
    </view>
  </scroll-view>
</template>

<script setup>
import { ref, computed, nextTick, onUnmounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { getOrderList, getOrderByCode, confirmReceipt, cancelOrder as apiCancelOrder, deleteOrder, getPaymentType } from '@/api/order'
import { getRecommendProducts } from '@/api/product'
import { buyAgain } from '@/api/cart'
import { formatMoney, toast } from '@/utils'
import { getNavInfo } from '@/utils/nav'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const userStore = useUserStore()

// scroll-view 精确高度 = 窗口高度 - 导航栏高度
const scrollAreaHeight = computed(() => {
  const nav = getNavInfo()
  return nav.windowHeight - nav.navigationBarHeight
})

// ========== 状态 ==========
const loginModalShow = ref(false)

const tabs = [
  { key: 'ALL', label: '全部订单' },
  { key: 'AFTER_SALE', label: '退款/售后' },
]
const tabsActive = ref('ALL')

// Skyline scroll-view 替代 onPageScroll / onPullDownRefresh / onReachBottom
const orderScrollTop = ref(0)
const refreshing = ref(false)

const likeList = ref([])
const ordersAll = ref({ content: [], totalPage: 0, totalSize: 0, loaded: false })
const ordersAfter = ref({ content: [], totalPage: 0, totalSize: 0, loaded: false })
const paramsAll = ref({ page: 0, size: 20 })
const paramsAfter = ref({ page: 0, size: 20 })

// 所有 WAIT_PAY 订单的定时器句柄 (onUnmounted 时清理)
const intervalMap = new Map()

const currentOrders = computed(() => tabsActive.value === 'ALL' ? ordersAll.value : ordersAfter.value)

// 当前 tab 首次请求是否已完成
const currentLoaded = computed(() => currentOrders.value.loaded)

// ========== 辅助: 统一 view → ref 的映射, 避免三元表达式重复 ==========
const getListRef = (view) => view === 'ALL' ? ordersAll : ordersAfter
const getParamsRef = (view) => view === 'ALL' ? paramsAll : paramsAfter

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
  } catch (e) { console.warn('[order] fetchLikeList failed:', e?.errMsg || e) }
}

const fetchOrderList = async (view, more) => {
  if (!userStore.isLogin) return
  const params = { ...getParamsRef(view).value, view }
  try {
    const res = await getOrderList(params)
    res.content.forEach(item => {
      item.showMoreBtn = false
      if (item.nowState === 'WAIT_PAY') startCountdown(item)
    })
    const target = getListRef(view)
    target.value = {
      content: more === 'more' ? [...target.value.content, ...res.content] : res.content,
      totalPage: res.totalPage,
      totalSize: res.totalSize,
      loaded: true,
    }
  } catch (e) {
    console.warn('[order] fetchOrderList failed:', e?.errMsg || e)
    // 首次请求失败也要标记 loaded, 否则空状态永远不显示
    if (!more) {
      const target = getListRef(view)
      target.value = { ...target.value, loaded: true }
    }
  }
}

// ========== 倒计时 ==========
const startCountdown = (item) => {
  // 定时器已在跑 → 跳过, 避免切 tab / 刷新列表时反复重建
  if (intervalMap.has(item.orderCode)) return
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
/** 切换 tab 时触发 */
const onTabChange = (key) => {
  // 滚动到顶部, 避免列表加载时滚动到顶部位置
  orderScrollTop.value = 0
}
const toggleMore = (item) => {
  item.showMoreBtn = !item.showMoreBtn
}

const jumpToDetail = (item) => {
  uni.navigateTo({ url: `/pages-sub/order/details/details?orderCode=${item.orderCode}` })
}

const jumpToEvaluate = (item) => {
  uni.navigateTo({ url: `/pages-sub/order/evaluate/index?orderCode=${item.orderCode}` })
}

/**
 * 按钮点击分发
 */
const btnClick = (item, action) => {
  item.showMoreBtn = false
  switch (action) {
    case 'go_payment': goPay(item); break
    case 'again_buy': againBuy(item); break
    case 'conform_delivery': confirmDelivery(item); break
    case 'apply_returns': // 售后申请
      uni.navigateTo({ url: `/pages-sub/order/return/return?orderCode=${item.orderCode}&scene=apply` })
      break
    case 'lookup_return': // 售后进度
      uni.navigateTo({ url: `/pages-sub/order/return/return?orderCode=${item.orderCode}&scene=detail` })
      break
    case 'cancel': cancelConfirm(item); break
    case 'delete_order': deleteConfirm(item); break
    case 'go_comments': jumpToEvaluate(item); break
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
  } catch (e) { console.warn('[order] goPay failed:', e?.errMsg || e) }
}

const againBuy = async (item) => {
  if (item.orderItems.length > 1) {
    try {
      await buyAgain({ depotProduct: false, orderCode: item.orderCode })
      uni.switchTab({ url: '/pages/wine/index' })
    } catch (e) { console.warn('[order] againBuy failed:', e?.errMsg || e) }
  } else {
    navigatePlaceholder('单商品立即购买')
  }
}

// 统一确认弹窗: confirmDelivery / cancelConfirm / deleteConfirm 结构相同
const confirmAction = (content, apiCall, successToast) => {
  uni.showModal({
    title: '提示', content,
    success: async (r) => {
      if (!r.confirm) return
      try {
        await apiCall()
        toast(successToast)
        fetchOrderList(tabsActive.value)
      } catch (e) { console.warn('[order] confirmAction failed:', e?.errMsg || e) }
    },
  })
}

const confirmDelivery = (item) => confirmAction(
  '您确定收到货了吗？',
  () => confirmReceipt({ orderCode: item.orderCode }), '确认收货成功'
)

const cancelConfirm = (item) => confirmAction(
  '您确定取消该订单吗？',
  () => apiCancelOrder({ orderCode: item.orderCode, cause: '' }), '订单取消成功'
)

const deleteConfirm = (item) => confirmAction(
  '您确定删除该订单吗？',
  () => deleteOrder({ orderCode: item.orderCode }), '订单删除成功'
)

const reOrder = async (item) => {
  try {
    const detail = await getOrderByCode({ orderCode: item.orderCode })
    const key = `reOrderItems_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`
    detail.orderItems = (detail.orderItems || []).filter(i => i.type === 'normal')
    uni.setStorageSync(key, detail)
    navigatePlaceholder('重新下单')
  } catch (e) { console.warn('[order] reOrder failed:', e?.errMsg || e) }
}


// 自定义下拉刷新
const onOrderRefresh = async () => {
  if (!userStore.isLogin) { refreshing.value = false; return }
  refreshing.value = true
  try { await refreshData() }
  finally { refreshing.value = false }
}

// 自定义上拉加载更多
const onOrderScrollLower = () => {
  if (!userStore.isLogin) return
  const view = tabsActive.value
  const target = getListRef(view).value
  const params = getParamsRef(view).value
  if (params.page < target.totalPage - 1) {
    params.page += 1
    fetchOrderList(view, 'more')
  }
}

// ========== 生命周期 ==========
onShow(async () => {
  if (!userStore.isLogin) return
  await refreshData()
})

onUnmounted(() => {
  intervalMap.forEach(t => clearInterval(t))
  intervalMap.clear()
})
</script>

<style src="./order.css" scoped></style>
