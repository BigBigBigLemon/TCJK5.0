<template>
  <view class="root">
    <custom-navbar title="订单详情" />
    <!-- ========== 订单状态 ========== -->
    <order-state :order-detail="orderDetail" :sticky-top="navigationBarHeight" :is-stuck="stickyActive"
      @get-detail="getDetail" />

    <!-- 骑手位置地图 (配送中 + 有坐标时显示) -->
    <view v-if="showMap" class="map-wrap">
      <tencent-map ref="mapRef" :latitude="mapCenter.latitude" :longitude="mapCenter.longitude" :markers="markers"
        coord-system="bd09" @region-change="onRegionChange" @marker-tap="onMarkerTap" @map-tap="onMapTap"
        @updated="onMapUpdated" @locate-success="onLocateSuccess" @locate-fail="onLocateFail" />
    </view>
    <!-- ========== 门店配送 ========== -->
    <view v-if="isStoreDelivery" class="deliver-card card" :style="{ 'margin-top': showMap ? '-120rpx' : '32rpx' }">
      <template v-if="!isClosed">
        <!-- 送达时间 -->
        <text class="deliver-expect-time font-w700">
          <text v-if="isWaitPay">现在付款，</text>预计
          <text class="expect-highlight">{{ getDeliveryTimeText(isAppointment ? 'MM月dd日 hh:mm' : 'hh:mm') }}</text>
          <text v-if="isAppointment">前</text>送达
        </text>
        <!-- 收货地址 -->
        <view class="consignee-address font-w700">
          <text class="addresstext">{{ consigneeAddress }}</text>
        </view>
        <!-- 收货人 -->
        <view class="consignee-name">{{ orderDetail.consignee.consigneeName }}&emsp;{{
          orderDetail.consignee.consigneeMobile }}</view>
        <!-- 慢必赔 -->
        <view v-if="orderDetail.slowWillCompensateInfo" class="mbp">
          <image class="mbp-icon" :src="`${imgPrefix}wxa4.0/takeout/confirmOrder/manbipei.png`" mode="aspectFit" />
          <text class="mbp-text">{{ orderDetail.slowWillCompensateInfo }}</text>
        </view>
      </template>
      <!-- 低部操作按钮 (催单/取消/联系门店/联系骑手) -->
      <view v-if="topButtons.length" class="delivertime-operate">
        <view v-for="btn in topButtons" :key="btn.action"
          :class="['operate-btn', btn.action, { 'operate-btn--disable': !btn.hasAction }]"
          @click="onBottomBtnClick(btn)">
          <image class="operate-icon" :src="getOperateIcon(btn.action)" mode="aspectFit" />
          <text class="operate-label">{{ btn.title }}</text>
        </view>
      </view>
    </view>

    <!-- ========== 自提 ========== -->
    <view v-if="isSelfPickup" class="self-card card">
      <view class="store-name font-w700">{{ orderDetail.depotName }}</view>
      <view class="store-tel">{{ orderDetail.telPhone }}</view>
    </view>
    <view v-if="isSelfPickup && selfCode" class="self-card card">
      <umi-barcode type="barcode" format="code128" :value="selfCode" :height="140" :width="600" :margin="0" />
      <view class="self-code">自提码：<text class="self-code-num">{{ selfCode }}</text></view>
      <view class="tip">凭自提码提货</view>
    </view>

    <!-- ==========  三方物流 ========== -->
    <view v-if="isThirdDelivery" class="third-card card">
      <view class="consignee-address font-w700">{{ consigneeAddress }}</view>
      <view class="consignee-name">{{ orderDetail.consignee.consigneeName }}&emsp;{{
        orderDetail.consignee.consigneeMobile }}</view>
      <view class="express">
        <text class="font-w700">送货物流</text>
        <text>{{ orderDetail.delivery?.expressName }}</text>
      </view>
    </view>
    <!-- ========== 订单商品区域 ========== -->
    <view class="card">
      <view class="order-store-info">
        <text class="store-name font-w700">{{ orderDetail.depotName }}</text>
        <text class="store-sub">{{ orderDetail.shortName }}</text>
      </view>
      <view class="order-list">
        <view v-for="item in orderDetail.orderItems" :key="item.productId" class="order-item">
          <image class="order-item-img" :src="`${imgPrefix}${item.logo || 'wxaNew/tcjk_1.png'}`" mode="aspectFill"
            lazy-load />
          <view class="item-rightbox">
            <view class="item-header">
              <text class="item-name text-ellipsis">{{ item.productName }}</text>
              <text class="item-num">x{{ item.quantity }}</text>
            </view>
            <view v-if="item.showIce" class="orderinfo">
              <text v-if="item.iceQuantity === 0">全常温</text>
              <text v-else-if="item.iceQuantity === item.quantity">全冰镇</text>
              <template v-else-if="item.iceQuantity < item.quantity">
                <text>冰镇*{{ item.iceQuantity }}</text>
                <text>常温*{{ item.quantity - item.iceQuantity }}</text>
              </template>
            </view>
            <view class="pricebox">
              <text class="item-price num-font"><text class="price-symbol">￥</text>{{ formatMoney(item.price) }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- ========== 计算商品金额区域 ========== -->
    <view class="card">
      <view class="card-child">
        <text class="label">商品总额</text>
        <view class="rightbox">
          <text class="price num-font"><text class="price-symbol num-font">￥</text>{{
            formatMoney(orderDetail.orderProductPriceTotal)
            }}</text>
        </view>
      </view>
      <!-- 优惠金额 (点击展开/收起明细) -->
      <view class="card-child" @click="showDiscountAmount = !showDiscountAmount">
        <text class="label">优惠金额</text>
        <view class="rightbox flex-start discount-color">
          <text class="minus discount-color">-</text>
          <text class="price discount-color num-font"><text class="price-symbol discount-color">￥</text>{{
            formatMoney(totalDiscount) }}</text>
          <view class="arrow-icon" :class="{ 'arrow-icon--expanded': showDiscountAmount }">
            <uni-icons type="right" color="#999" size="14" />
          </view>
        </view>
      </view>

      <!-- 折扣明细抽屉 -->
      <view class="count-drawer" :class="{ 'count-drawer--expanded': showDiscountAmount }">
        <view v-for="item in discountDetails" :key="item.label" class="card-child card-child--sub">
          <text class="label disable">{{ item.label }}</text>
          <view class="rightbox">
            <text class="minus discount-color">-</text>
            <text class="price discount-color num-font"><text class="price-symbol discount-color">￥</text>{{
              formatMoney(item.value) }}</text>
          </view>
        </view>
      </view>
      <view class="card-child">
        <text class="label">积分</text>
        <view class="rightbox">
          <text class="minus discount-color">-</text>
          <text class="price discount-color num-font"><text class="price-symbol discount-color">￥</text>{{
            formatMoney(orderDetail.discountIntegralConsume)
            }}</text>
        </view>
      </view>
      <view class="card-child">
        <text class="label">包装费</text>
        <view class="rightbox">
          <text class="price num-font"><text class="price-symbol num-font">￥</text>{{
            formatMoney(orderDetail.packingFee)
            }}</text>
        </view>
      </view>
      <view class="card-child">
        <text class="label">配送费</text>
        <view class="rightbox">
          <text v-if="orderDetail.actualDeliveryFee" class="deliveryFeeTips">已减免配送费</text>
          <text v-if="orderDetail.actualDeliveryFee" class="actualDeliveryFee">¥{{ orderDetail.actualDeliveryFee
            }}</text>
          <text class="price num-font"><text class="price-symbol num-font">￥</text>{{
            formatMoney(orderDetail.deliveryFee)
            }}</text>
        </view>
      </view>
      <view class="counttotal">
        <text class="counttotal-discount">共优惠：<text class="discount-price discount-color num-font"><text
              class="pay-symbol discount-color num-font">￥</text>{{ formatMoney(totalDiscount) }}</text></text>
        <text class="counttotal-pay">总额<text class="pay-price num-font"><text class="pay-symbol num-font">￥</text>{{
          formatMoney(orderDetail.payableAmount) }}</text></text>
      </view>
    </view>

    <!-- ========== 订单备注 ========== -->
    <view class="card">
      <view class="card-child">
        <text class="label">订单备注</text>
        <view class="rightbox">
          <text class="info-text">{{ orderDetail.userRemark || '无备注' }}</text>
        </view>
      </view>
    </view>

    <!-- ========== 订单信息 ========== -->
    <view class="card">
      <view v-if="!isSelfPickup && orderDetail.consignee" class="card-child">
        <text class="label">配送地址</text>
        <view class="rightbox">
          <text class="info-text">{{ orderDetail.consignee.consigneeAddress }}
            {{ orderDetail.consignee.consigneeName }} {{ orderDetail.consignee.consigneeMobile }}</text>
        </view>
      </view>
      <view class="card-child">
        <text class="label">订单编号</text>
        <view class="rightbox">
          <text class="info-text">{{ orderDetail.orderCode }}</text>
          <view class="btn-copy" @click="copyContent(orderDetail.orderCode)">复制</view>
        </view>
      </view>
      <template v-if="orderDetail.orderPaymentVos?.length">
        <view class="card-child payment-header">
          <text class="label">支付方式</text>
        </view>
        <view v-for="item in orderDetail.orderPaymentVos" :key="item.paymentWay" class="card-child">
          <text class="label payment-label">{{ item.paymentWayText }}</text>
          <view class="rightbox">
            <text class="paynum num-font"><text class="price-symbol">￥</text>{{ formatMoney(item.paidAmount) }}</text>
          </view>
        </view>
      </template>
      <view class="card-child">
        <text class="label">配送方式</text>
        <view class="rightbox">
          <text class="info-text">{{ orderDetail.delivery?.deliveryName }}</text>
        </view>
      </view>
      <view class="card-child">
        <text class="label">下单时间</text>
        <view class="rightbox">
          <text class="info-text">{{ timestampToDate(orderDetail.createOrderTime) }}</text>
        </view>
      </view>
      <view class="card-child">
        <text class="label">{{ isSelfPickup ? '自提时间' : '预计送达时间' }}</text>
        <view class="rightbox">
          <text class="info-text">{{ getDeliveryTimeText('yyyy-MM-dd hh:mm') }}</text>
        </view>
      </view>
      <view v-if="orderDetail.delivery?.receiveTimestamp" class="card-child">
        <text class="label">实际送达时间</text>
        <view class="rightbox">
          <text class="info-text">{{ timestampToDate(orderDetail.delivery.receiveTimestamp) }}</text>
        </view>
      </view>
    </view>

    <!-- ========== 底部 fixed 支付按钮栏 ========== -->
    <view v-if="orderButtons.length" class="paybox">
      <view v-if="moreOrderButtons.length" class="morebox">
        <view v-if="showMoreBtn" class="more-mask" @click.stop="showMoreBtn = false"></view>
        <view class="more-btn" @click.stop="showMoreBtn = !showMoreBtn">更多</view>
        <view v-if="showMoreBtn" class="btnlist">
          <view class="btnlist-arrow" />
          <text v-for="btn in moreOrderButtons" :key="btn.action" class="btnlist-item"
            @click.stop="onMainBtnClick(btn.action)">{{ btn.title }}</text>
        </view>
      </view>
      <view v-for="item in orderButtons" :key="item.action"
        :class="['paybtn', item.action, { 'paybtn--main': isPrimaryAction(item.action) }]"
        :plain="!isPrimaryAction(item.action)" @click.stop="onMainBtnClick(item.action)">{{ item.title }}</view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad, onPageScroll } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { getOrderByCode, confirmReceipt, cancelOrder, deleteOrder, getPaymentType, reminderOrder } from '@/api/order'
import { buyAgain } from '@/api/cart'
import { getProductDetail } from '@/api/product'
import { formatMoney, timestampToDate, copyContent, toast } from '@/utils'
import OrderState from './components/order-state.vue'
import UmiBarcode from '@/uni_modules/umi-barcode/components/umi-barcode/umi-barcode.vue'
import { getNavInfo } from '@/utils/nav'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX

/** 顶部操作按钮图标映射表 (action → 正常态 URL, disabled 用 CSS opacity 实现) */
const operateIconMap = {
  REMINDER_ORDER: 'wxa4.0/order/operate-cuidan.png',
  CANCEL_ORDER: 'wxa4.0/order/operate-cancel.png',
  CONTACT_STORE: 'wxa4.0/order/operate-lxmd.png',
  CONTACT_DELIVERYMAN: 'wxa4.0/order/operate-lxqs.png',
}
const getOperateIcon = (action) => imgPrefix + (operateIconMap[action] || '')
const userStore = useUserStore()

// custom-navbar 高度 (sticky top 偏移, 让状态卡粘在导航栏正下方)
const navigationBarHeight = getNavInfo().navigationBarHeight

// ========== 状态 ==========
const orderCode = ref('')
const orderDetail = ref({})
const showDiscountAmount = ref(false)
const showMoreBtn = ref(false)

/** sticky 吸顶状态: 组件上方 32rpx 间距, 滚过就吸顶 */
const stickyActive = ref(false)

// ========== 计算属性 ==========
// ========== 配送方式 (基于 deliverType + isAppointment) ==========
const deliverType = computed(() => orderDetail.value?.delivery?.deliverType)
const isSelfPickup = computed(() => deliverType.value === 'USER_TRANSPORT')
const isStoreDelivery = computed(() => deliverType.value === 'STORE_TRANSPORT')
const isThirdDelivery = computed(() => deliverType.value === 'THRID_TRANSPORT')
const isAppointment = computed(() => !!orderDetail.value?.delivery?.isAppointment)
// ========== 订单状态 ==========
const isWaitPay = computed(() => orderDetail.value.nowState === 'WAIT_PAY') // 待付款
const isClosed = computed(() => orderDetail.value.nowState === 'CLOSE') // 已关闭
// ========== 自提码 ==========
const selfCode = computed(() => orderDetail.value.delivery?.selfCode || '')

// ========== 按钮展示 ==========
const topButtons = computed(() => orderDetail.value.orderTopButtons || [])
const orderButtons = computed(() => orderDetail.value.orderButtons || [])
const moreOrderButtons = computed(() => orderDetail.value.moreOrderButtons || [])

// ========== 收货地址 ==========
const consigneeAddress = computed(() => {
  return orderDetail.value.consignee?.consigneeAddress?.replace(/&&/g, ' ') || ''
})
const totalDiscount = computed(() => {
  const d = orderDetail.value
  return (d.discountCouponMoneyTotal || 0) + (d.discountPriceMoneyTotal || 0) + (d.discountPromotionMoneyTotal || 0)
})

/** 折扣明细 — 抽屉展开的数据驱动 */
const discountDetails = computed(() => {
  const d = orderDetail.value
  return [
    { label: '优惠券', value: d.discountCouponMoneyTotal },
    { label: '会员折扣', value: d.discountPriceMoneyTotal },
    { label: '优惠活动', value: d.discountPromotionMoneyTotal },
  ]
})

// ========== 骑手位置地图 ==========
/** 坐标提取工具: 父对象 + 经纬度字段名 → { latitude, longitude } | null */
const toCoord = (obj, latKey, lngKey) => {
  if (!obj) return null
  const lat = obj[latKey], lng = obj[lngKey]
  if (lat == null || lng == null) return null
  return { latitude: Number(lat), longitude: Number(lng) }
}

/** 骑手坐标 */
const riderCoord = computed(() => toCoord(orderDetail.value.delivery, 'shipLat', 'shipLon'))
/** 收货地址坐标 */
const addressCoord = computed(() => toCoord(orderDetail.value.consignee, 'consigneeLat', 'consigneeLon'))
/** 门店坐标 */
const storeCoord = computed(() => toCoord(orderDetail.value, 'depotLat', 'depotLon'))

/** 地图展示条件: 门店配送 + 配送中状态 */
const DELIVERY_STATES = ['WAIT_PICKING', 'PICKING', 'WAIT_DELIVERY', 'WAIT_RECEIVE']
const showMap = computed(() => {
  return isStoreDelivery.value
    && DELIVERY_STATES.includes(orderDetail.value.nowState)
})

/** 地图初始中心 — 取第二个 marker 坐标, 渲染完后 fitToMarkers 会自动调整视野 */
const DEFAULT_CENTER = { latitude: 37.788308, longitude: 112.56496 }
const mapCenter = computed(() => markers.value[1] || DEFAULT_CENTER)

/**
 * 地图 markers — 始终展示两个点:
 *   有骑手坐标 → 骑手位置 + 收货地址
 *   无骑手坐标 → 门店位置 + 收货地址
 */
const markers = computed(() => {
  const list = []
  if (riderCoord.value) {
    list.push({
      id: 1,
      ...riderCoord.value,
      title: '骑手位置',
      width: 32, height: 32,
      iconPath: imgPrefix + 'wxa4.0/other/map-delivery.png',
    })
  } else if (storeCoord.value) {
    list.push({
      id: 1,
      ...storeCoord.value,
      title: '门店位置',
      width: 32, height: 32,
      iconPath: imgPrefix + 'wxa4.0/other/map-tcjk.png',
    })
  }
  if (addressCoord.value) {
    list.push({
      id: 2,
      ...addressCoord.value,
      title: '收货地址',
      width: 32, height: 32,
      iconPath: imgPrefix + 'wxa4.0/other/map-consignee.png',
    })
  }
  return list
})

const mapRef = ref(null)

/** 地图渲染完成 → 自动 fit 到所有 markers, 骑手/地址同屏可见 */
const onMapUpdated = () => {
  const pts = markers.value.map((m) => ({ latitude: m.latitude, longitude: m.longitude }))
  mapRef.value?.fitToMarkers(pts, 190)
}

/** 地图事件 — 仅 log, 业务可按需扩展 */
const onRegionChange = (e) => { console.log('[map] region-change:', e) }
const onMarkerTap = (e) => { console.log('[map] marker-tap:', e) }
const onMapTap = (e) => { console.log('[map] map-tap:', e) }
const onLocateSuccess = (e) => { console.log('[map] locate-success:', e) }
const onLocateFail = (e) => { console.log('[map] locate-fail:', e) }

const getDeliveryTimeText = (format) => {
  const d = orderDetail.value.delivery
  if (!d) return ''
  const ts = d.isAppointment ? d.expectDeliveryTimestampRight : d.expectDeliveryTimestamp
  if (!ts) return ''
  return timestampToDate(ts, format)
}


/** isPrimaryAction 判断主按钮 (实心样式) */
const isPrimaryAction = (action) => ['go_payment', 'again_buy'].includes(action)
const navigatePlaceholder = (name) => toast(`${name}开发中`)

// ========== 数据请求 ==========
const getDetail = async () => {
  try {
    const data = await getOrderByCode({ orderCode: orderCode.value })
    if (data.slowWillCompensate?.info) {
      data.slowWillCompensateInfo = data.slowWillCompensate.info.replace(/\$\{|}/g, '')
    }
    orderDetail.value = data
  } catch (e) {
    console.warn('[detail] getDetail failed:', e?.errMsg || e)
  }
}

// ========== 按钮事件 ==========
const onBottomBtnClick = (btn) => {
  if (!btn.hasAction) return
  switch (btn.action) {
    case 'REMINDER_ORDER': remindOrder(); break
    case 'CANCEL_ORDER': onMainBtnClick('cancel'); break
    case 'CONTACT_STORE': contactStore(); break
    case 'CONTACT_DELIVERYMAN': contactRider(); break
  }
}

const onMainBtnClick = (action) => {
  showMoreBtn.value = false
  switch (action) {
    case 'go_payment': goPay(); break
    case 'again_buy': againBuy(); break
    case 'conform_delivery': confirmDelivery(); break
    case 'apply_returns': // 申请售后
      uni.navigateTo({ url: `/pages-sub/order/return/return?orderCode=${orderDetail.value?.orderCode || ''}&scene=apply` })
      break
    case 'lookup_return': // 售后进度
      uni.navigateTo({ url: `/pages-sub/order/return/return?orderCode=${orderDetail.value?.orderCode || ''}&scene=detail` })
      break
    case 'cancel': confirmCancel(); break
    case 'delete_order': confirmDelete(); break
    case 'go_comments': jumpToEvaluate(orderDetail.value); break
    case 're_order': reOrder(); break
  }
}
const jumpToEvaluate = (item) => {
  uni.navigateTo({ url: `/pages-sub/order/evaluate/index?orderCode=${item.orderCode}` })
}
const goPay = async () => {
  try {
    const res = await getPaymentType({ userId: userStore.memberId, orderCode: orderDetail.value.orderCode })
    const payInfo = {
      composeFlag: res.composeFlag, walletFlag: res.walletFlag,
      paymentWay: orderDetail.value.paymentWay,
      otherPayAmount: res.otherPayAmount, walletPayAmount: res.walletPayAmount,
      payableTotalAmount: orderDetail.value.payableAmount,
      orderCode: orderDetail.value.orderCode, summaryOrder: false,
      endPayTime: orderDetail.value.endPayTime, deliverType: orderDetail.value.deliverType,
    }
    if (payInfo.composeFlag || payInfo.paymentWay === 'WALLET') { toast('钱包/组合支付暂未接入'); return }
    if (payInfo.paymentWay === 'BEER_CARD') { toast('啤酒卡支付暂未接入'); return }
    uni.setStorageSync('payInfoData', payInfo)
    navigatePlaceholder('第三方支付')
  } catch (e) { console.warn('[detail] goPay failed:', e?.errMsg || e) }
}

const againBuy = async () => {
  try {
    await buyAgain({ depotProduct: false, orderCode: orderDetail.value.orderCode })
    uni.switchTab({ url: '/pages/wine/index' })
  } catch (e) { console.warn('[detail] againBuy failed:', e?.errMsg || e) }
}

const confirmDelivery = () => {
  uni.showModal({
    title: '提示', content: '您确定收到货了吗？',
    success: async (r) => {
      if (!r.confirm) return
      try { await confirmReceipt({ orderCode: orderDetail.value.orderCode }); toast('确认收货成功'); getDetail() }
      catch (e) { console.warn('[detail] confirmDelivery failed:', e?.errMsg || e) }
    }
  })
}
const confirmCancel = () => {
  uni.showModal({
    title: '提示', content: '您确定取消该订单吗？',
    success: async (r) => {
      if (!r.confirm) return
      try { await cancelOrder({ orderCode: orderDetail.value.orderCode, cause: '' }); toast('订单取消成功'); setTimeout(() => uni.navigateBack(), 800) }
      catch (e) { console.warn('[detail] confirmCancel failed:', e?.errMsg || e) }
    }
  })
}
const confirmDelete = () => {
  uni.showModal({
    title: '提示', content: '您确定删除该订单吗？',
    success: async (r) => {
      if (!r.confirm) return
      try { await deleteOrder({ orderCode: orderDetail.value.orderCode }); toast('订单删除成功'); setTimeout(() => uni.navigateBack(), 800) }
      catch (e) { console.warn('[detail] confirmDelete failed:', e?.errMsg || e) }
    }
  })
}
const reOrder = async () => {
  try { await getProductDetail({ productCode: orderDetail.value.orderItems?.[0]?.productCode }); navigatePlaceholder('重新下单') }
  catch (e) { console.warn('[detail] reOrder failed:', e?.errMsg || e) }
}
const remindOrder = async () => {
  try { await reminderOrder({ orderCode: orderCode.value }); toast('催单成功'); getDetail() }
  catch (e) { console.warn('[detail] remindOrder failed:', e?.errMsg || e) }
}
const contactStore = () => { makePhoneCall(orderDetail.value.telPhone) }
const contactRider = () => { makePhoneCall(orderDetail.value.delivery?.shipMobile) }

/** 通用拨号 — 有号码直接拨, 空值提示 */
const makePhoneCall = (phone) => {
  if (!phone) { toast('号码为空，拨打失败'); return }
  uni.makePhoneCall({ phoneNumber: phone })
}

// ========== 生命周期 ==========
onLoad((options) => {
  orderCode.value = options.orderCode || '1025-00081728'
  if (orderCode.value) getDetail()
})

/** sticky 吸顶阈值: 组件上方 margin-top: 32rpx, 换算成 px */
const STICKY_THRESHOLD = uni.upx2px(32)

onPageScroll((e) => {
  stickyActive.value = e.scrollTop >= STICKY_THRESHOLD
})
</script>

<style scoped>
.discount-color {
  color: #ff581B !important;
}

.root {
  padding-bottom: 160rpx;
  background-color: var(--color-bg);
}

.card {
  padding: 32rpx;
  margin: 32rpx 32rpx 0;
  border-radius: 12rpx;
  background-color: #fff;
}

/* ===============================================
 * 送达时间卡片
 * =============================================== */
.deliver-card {
  position: relative;
  z-index: 1;
}

/* 预计时间 */
.deliver-expect-time {
  line-height: 42rpx;
  font-size: 28rpx;
  font-weight: 500;
}

.expect-highlight {
  margin: 0 8rpx;
  font-size: 40rpx;
  font-weight: 600;
  color: var(--brand-primary);
}

/* 收货地址 */
.consignee-address {
  display: flex;
  align-items: center;
}

.consignee-address .addresstext {
  flex: 1;
  line-height: 42rpx;
  font-size: 28rpx;
  font-weight: 500;
  display: -webkit-box;
  line-clamp: 2;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* 收货人 */
.consignee-name {
  display: block;
  margin-top: 16rpx;
  line-height: 36rpx;
  font-size: 24rpx;
  color: #757575;
}

/* ===== 慢必赔 (旧 .mbp, 伪元素换成 view) ===== */
.mbp {
  position: relative;
  display: flex;
  align-items: center;
  height: 52rpx;
  margin-top: 32rpx;
  background-color: #edf2fd;
  border-radius: 8rpx;
}

.mbp-icon {
  width: 124rpx;
  height: 52rpx;
  margin-right: 24rpx;
}

/* 地图 */
.map-wrap {
  margin-top: -160rpx;
  height: 800rpx;
  border-radius: 12rpx;
  overflow: hidden;
}

.mbp-text {
  font-size: 22rpx;
  font-weight: 500;
  color: var(--brand-primary);
}

/* ===== 顶部操作按钮 (旧 .delivertime-operate, 伪元素图标→view, 去 gap 用 margin) ===== */
.delivertime-operate {
  display: flex;
  align-items: center;
  border-top: 1rpx solid #ccc;
  padding-top: 30rpx;
  margin-top: 40rpx;
  flex-wrap: nowrap;
}

.operate-btn {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

/* disabled 状态: 整按钮 (图标+文字) 一起变淡 */
.operate-btn--disable {
  opacity: 0.5;
}

.operate-label {
  padding: 10rpx;
  line-height: 36rpx;
  text-align: center;
  font-size: 24rpx;
}

.operate-icon {
  width: 56rpx;
  height: 56rpx;
  margin-bottom: 8rpx;
}

/* 自提卡片 */
.self-card .store-name {
  font-size: 36rpx;
  color: #111;
}

.self-card .store-tel {
  font-size: 26rpx;
  color: #999;
  margin-top: 12rpx;
}

.self-card .self-code-num {
  font-size: 32rpx;
  font-weight: 700;
  color: var(--brand-primary);
}

.self-card .self-code {
  margin-top: 18rpx;
  text-align: center;
}

.self-card .tip {
  font-size: 24rpx;
  color: #999;
  text-align: center;
}

/* 三方物流卡片 */
.third-card .consignee-address {
  font-size: 32rpx;
  line-height: 42rpx;
  font-weight: 700;
  color: #111;
}

.third-card .consignee-name {
  font-size: 26rpx;
  color: #757575;
  margin: 16rpx 0 32rpx 0;
}

.third-card .express {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 32rpx;
  border-top: 2rpx dashed #ccc;
}

/* ===============================================
 * 订单商品区域
 * =============================================== */

/* 头部 */
.order-store-info {
  display: flex;
  align-items: center;
  height: 36rpx;
}

.store-name {
  font-size: 24rpx;
}

.store-sub {
  height: 32rpx;
  line-height: 32rpx;
  padding: 0 12rpx;
  margin-left: 12rpx;
  font-size: 20rpx;
  border-radius: 24rpx 12rpx 2rpx 24rpx;
  background-color: #FFD01C;
}

/* 商品列表 */
.order-list {
  margin-top: 16rpx;
}

.order-item {
  display: flex;
  padding: 24rpx 0;
}

.order-item-img {
  flex-shrink: 0;
  width: 144rpx;
  height: 144rpx;
  background-color: #F6F6F6;
  border-radius: 4rpx;
}

/* 商品右侧区域 */
.item-rightbox {
  flex: 1;
  position: relative;
  margin-left: 16rpx;
  overflow: hidden;
}

.item-header {
  display: flex;
  justify-content: space-between;
  max-height: 68rpx;
}

.item-name {
  line-height: 34rpx;
  font-size: 24rpx;
  font-weight: 500;
  display: -webkit-box;
  line-clamp: 2;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.item-num {
  margin-left: 16rpx;
  line-height: 34rpx;
  font-size: 24rpx;
  font-weight: 600;
  color: #999;
}

.orderinfo {
  display: flex;
  align-items: center;
  overflow: hidden;
}

.orderinfo text {
  display: block;
  line-height: 32rpx;
  font-size: 20rpx;
  color: #999;
}

/* 价格区 */
.pricebox {
  position: absolute;
  right: 0;
  bottom: 8rpx;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.item-price {
  display: flex;
  align-items: center;
  height: 32rpx;
  font-size: 32rpx;
  font-weight: 600;
  color: var(--brand-primary);
}

.price-symbol {
  margin-right: 2rpx;
  font-size: 20rpx;
  color: var(--brand-primary);
}

/* ===============================================
 * 计算区域
 * =============================================== */

/* 卡片内通用行 */
.card-child {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 68rpx;
}

.card-child .label {
  flex-shrink: 0;
  line-height: 68rpx;
  font-size: 24rpx;
  font-weight: 500;
}

.card-child .label.disable {
  color: #757575;
}

.card-child .rightbox {
  flex: 1;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  position: relative;
  margin-left: 32rpx;
  overflow: hidden;
}

.card-child .rightbox .minus {
  margin-right: 4rpx;
  font-size: 28rpx;
  font-weight: 700;
}

.card-child .rightbox .price {
  line-height: 68rpx;
  font-size: 32rpx;
  font-weight: 600;
  color: var(--brand-primary);
}

/* 配送费提示 */
.deliveryFeeTips {
  font-size: 22rpx;
  color: #FF573E;
}

.actualDeliveryFee {
  display: inline-block;
  padding: 0 10rpx;
  font-size: 22rpx;
  color: #999;
  text-decoration: line-through;
}

/* 展开/收起箭头 — uni-icons 右箭头 + transform 旋转 90deg 变下箭头 */
.arrow-icon {
  display: inline-flex;
  margin-left: 8rpx;
  transition: transform 0.2s;
}

.arrow-icon--expanded {
  transform: rotate(90deg);
}

/* 折扣明细抽屉 — max-height 过渡实现平滑展开/收起 */
.count-drawer {
  overflow: hidden;
  max-height: 0;
  transition: max-height 0.3s ease;
}

.count-drawer--expanded {
  max-height: 500rpx;
}

/* 抽屉内子行 — 视觉缩进 */
.card-child--sub {
  padding-left: 32rpx;
}

/* 总额行 */
.counttotal {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  border-top: 2rpx dotted #ccc;
  padding-top: 32rpx;
  margin-top: 16rpx;
}

.counttotal .counttotal-discount,
.counttotal .counttotal-pay {
  margin-left: 32rpx;
  line-height: 40rpx;
  font-size: 24rpx;
  font-weight: 500;
}

.discount-price {
  font-size: 32rpx;
}

.pay-price {
  margin-left: 16rpx;
  font-size: 40rpx;
  font-weight: 600;
  color: var(--brand-primary);
}

.pay-symbol {
  margin-right: 2rpx;
  font-size: 24rpx;
  font-weight: 700;
}

/* ===============================================
 * 公共列表
 * =============================================== */

.card-child .rightbox .info-text {
  flex: 1;
  line-height: 34rpx;
  text-align: right;
  font-size: 24rpx;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}


.btn-copy {
  height: 32rpx;
  padding: 2rpx 12rpx;
  margin-left: 8rpx;
  font-size: 20rpx;
  border-radius: 24rpx 12rpx 2rpx 24rpx;
  background-color: var(--brand-primary);
  color: #fff;
  line-height: 32rpx;
  text-align: center;
}

.card-child .rightbox .paynum {
  flex: 1;
  text-align: right;
  font-size: 32rpx;
  font-weight: 600;
  color: var(--brand-primary);
}

/* 支付方式子行 */
.card-child.payment-header {
  border-bottom: 1rpx solid #eee;
  margin-bottom: 8rpx;
}

.payment-label {
  color: #757575;
  font-weight: 400;
  font-size: 26rpx;
  padding-left: 32rpx;
}

/* ===============================================
 * 底部 fixed 按钮栏
 * =============================================== */
.paybox {
  position: fixed;
  z-index: 10;
  bottom: 0;
  left: 0;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  width: 100%;
  height: 120rpx;
  padding: 0 32rpx;
  box-sizing: border-box;
  background-color: #fff;
  box-shadow: 0 -10rpx 40rpx 0 rgba(31, 40, 51, 0.05);
  padding-bottom: 32rpx;
}

.paybtn {
  width: 144rpx;
  height: 64rpx;
  line-height: 64rpx;
  text-align: center;
  font-size: 24rpx;
  font-weight: 500;
  border-radius: 32rpx 32rpx 8rpx 32rpx;
  border: 1rpx solid var(--brand-primary);
  background-color: #fff;
  color: var(--brand-primary);
  margin-left: 24rpx;
}

.paybtn--main {
  background-color: var(--brand-primary);
  color: #fff;
  border: none;
}

/* 更多下拉 */
.morebox {
  position: relative;
  height: 64rpx;
  margin-right: auto;
}

.more-mask {
  position: fixed;
  z-index: 1;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: transparent;
}

.more-btn {
  position: relative;
  z-index: 2;
  height: 64rpx;
  line-height: 64rpx;
  padding: 0 16rpx;
  font-size: 24rpx;
  font-weight: 700;
  color: var(--brand-primary);
  background-color: transparent;
}

.btnlist {
  position: absolute;
  z-index: 1000;
  bottom: 76rpx;
  width: 260rpx;
  background-color: #fff;
  border-radius: 16rpx;
  box-shadow: 0 2rpx 16rpx rgba(0, 0, 0, 0.1);
}

.btnlist-arrow {
  position: absolute;
  bottom: -12rpx;
  left: 24rpx;
  width: 0;
  height: 0;
  border-width: 12rpx 12rpx;
  border-style: solid;
  border-color: #fff transparent transparent transparent;
}

.btnlist-item {
  display: block;
  padding: 0 32rpx;
  line-height: 90rpx;
  font-size: 24rpx;
  font-weight: 700;
  color: var(--brand-primary);
  text-align: left;
}
</style>
