<template>
  <view class="flex-root">
    <view class="root">
      <delivery-tabs />

      <view class="info-card" :class="{ 'info-card--plain': settlementStore.isThirdTransport }">
        <delivery-address @select-address="showAddressSheet = true" @open-settings="showLocationTip = true" />
        <delivery-time @select-express="openOptionDialog('express')" @show-compensate="showCompensateInfo = true" />
      </view>

      <order-goods @show-discount="showDiscountSheet = true" />
      <order-vip @open-vip="showMemberSheet = true" />
      <order-promotion @open="handlePromotionOpen" />
      <pay-type v-if="!settlementStore.isPickupCard" @open-invoice="showInvoiceSheet = true" />
    </view>

    <pay-bar :paying="paying" @show-discount="showDiscountSheet = true" @pay="handlePay" />

    <!-- 弹层 -->
    <sheet-address v-model:show="showAddressSheet" />

    <sheet-option v-model:show="showOptionSheet" :mode="optionDialog.mode" :title="optionDialog.title"
      :list="optionDialog.list" :value="optionDialog.value" @confirm="handleOptionConfirm" />

    <sheet-coupon-gifts v-model:show="showCouponGiftSheet" :list="couponGiftList" />

    <sheet-gifts v-model:show="showGiftSheet" :mode="giftDialog.mode" :title="giftDialog.title"
      :list="giftDialog.list" :selected="giftDialog.selected"
      :present-type="giftDialog.presentType" :max-num="giftDialog.maxNum" :purchase-second="giftDialog.purchaseSecond"
      :purchase-content="giftDialog.purchaseContent" :is-over-limit="giftDialog.isOverLimit"
      @confirm="handleGiftConfirm" />

    <sheet-discount v-model:show="showDiscountSheet" />
    <sheet-invoice v-model:show="showInvoiceSheet" />

    <sheet-password v-model:show="showPasswordSheet" :mode="passwordMode"
      @confirm="handlePasswordConfirm" @resend="settlementStore.sendBeerCardSmsAction()" />

    <sheet-member v-model:show="showMemberSheet" />

    <dialog-public :show="showAddressConfirm" title="地址确认" :buttons="addressConfirmButtons"
      :show-close="true" @update:show="showAddressConfirm = $event">
      <template #hero>
        <view class="modal-items">
          <text class="modal-item" v-for="(line, i) in addressConfirmItems" :key="i">{{ line }}</text>
        </view>
      </template>
    </dialog-public>

    <dialog-public :show="showLocationTip" title="定位服务未开启" content="开启定位后才能定位附近门店"
      :buttons="locationTipButtons" @update:show="showLocationTip = $event" />

    <dialog-public :show="showCompensateInfo" title="慢必赔"
      :content="settlementStore.settlementData?.slowWillCompensate?.info" :buttons="[{ text: '我知道了' }]"
      @update:show="showCompensateInfo = $event" />
  </view>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { onLoad, onShow, onUnload } from '@dcloudio/uni-app'
import { useSettlementStore, useLocateStore } from '@/store'
import { toast } from '@/utils'
import { decodeRouteData } from '@/utils/navigator'
import { encryptPassword } from '@/utils/request'
import DeliveryTabs from './components/delivery-tabs.vue'
import DeliveryAddress from './components/delivery-address.vue'
import DeliveryTime from './components/delivery-time.vue'
import OrderGoods from './components/order-goods.vue'
import OrderVip from './components/order-vip.vue'
import OrderPromotion from './components/order-promotion.vue'
import PayType from './components/pay-type.vue'
import PayBar from './components/pay-bar.vue'
import SheetAddress from './components/sheet-address.vue'
import SheetOption from './components/sheet-option.vue'
import SheetCouponGifts from './components/sheet-coupon-gifts.vue'
import SheetGifts from './components/sheet-gifts.vue'
import SheetDiscount from './components/sheet-discount.vue'
import SheetInvoice from './components/sheet-invoice.vue'
import SheetPassword from './components/sheet-password.vue'
import SheetMember from './components/sheet-member.vue'
import './ui.css'

const settlementStore = useSettlementStore()
const locateStore = useLocateStore()

const initialized = ref(false)
const paying = ref(false)
const passwordConfirmed = ref(false)
let routePayload = {}
const showAddressSheet = ref(false)
const showOptionSheet = ref(false)
const showCouponGiftSheet = ref(false)
const showGiftSheet = ref(false)
const showDiscountSheet = ref(false)
const showInvoiceSheet = ref(false)
const showPasswordSheet = ref(false)
const showMemberSheet = ref(false)
const showAddressConfirm = ref(false)
const showLocationTip = ref(false)
const showCompensateInfo = ref(false)
const passwordMode = ref('wallet')

const optionDialog = reactive({ kind: '', mode: 'activity', title: '', list: [], value: {} })
const createGiftDialog = () => ({
  kind: '', mode: 'gift', title: '', list: [], selected: [],
  presentType: 'LIMIT_NUM', maxNum: 0, purchaseSecond: 0, purchaseContent: '', isOverLimit: false,
})
const giftDialog = reactive(createGiftDialog())

const addressConfirmItems = computed(() => {
  const a = settlementStore.getAddressInfo || {}
  return [
    `收货人：${settlementStore.consigneeName}`,
    `手机号：${settlementStore.consigneeMobile}`,
    `收货地址：${a.addressName || ''}`,
  ]
})

const addressConfirmButtons = computed(() => [
  { text: '取消', plain: true },
  {
    text: '确定',
    onClick: () => {
      doCreateOrder()
      return false
    },
  },
])

const locationTipButtons = computed(() => [
  { text: '取消', plain: true },
  {
    text: '确定',
    onClick: () => {
      // #ifdef MP-WEIXIN
      wx.openSetting({
        success: async (res) => {
          if (res.authSetting?.['scope.userLocation']) {
            settlementStore.locationPermission = true
            await locateStore.getLocation()
            settlementStore.checkPosition()
            await settlementStore.firstSettlementAction()
          }
        },
      })
      // #endif
      return false
    },
  },
])

const couponGiftList = computed(() => {
  const sd = settlementStore.settlementData
  const so = settlementStore.storeOrder
  return sd?.orderPromotion?.giftType === 'COUPON'
    ? (sd?.orderOptionalComplimentaryGifts || [])
    : (so?.optionalComplimentaryGifts || [])
})

const optionActions = {
  activity: settlementStore.changePromotionAction,
  orderActivity: settlementStore.changeOrderActivityAction,
  coupon: settlementStore.changeCouponAction,
  express: settlementStore.changeThirdDeliveryAction,
}
const giftActions = {
  storeGifts: settlementStore.changeGiftsAction,
  raisePrice: settlementStore.changeRaisePriceAction,
  orderGifts: settlementStore.changeOrderGiftsAction,
  specialPurchase: settlementStore.confirmSpecialPurchaseAction,
}

const openOptionDialog = (kind) => {
  const so = settlementStore.storeOrder
  const sd = settlementStore.settlementData
  const configs = {
    activity: {
      mode: 'activity', title: '选择促销活动',
      list: so?.optionalPromotions || [], value: settlementStore.selectCuXiaoActivity,
    },
    orderActivity: {
      mode: 'activity', title: '选择订单活动',
      list: sd?.orderPromotionGifts || [], value: settlementStore.selectOrderActivity,
    },
    coupon: { mode: 'coupon', title: '选择优惠券', list: so?.coupons || [], value: so?.coupon },
    express: {
      mode: 'express', title: '选择物流快递',
      list: settlementStore.thirdDelivery, value: settlementStore.selectThirdDelivery,
    },
  }
  Object.assign(optionDialog, configs[kind], { kind })
  showOptionSheet.value = true
}

const openGiftDialog = (kind) => {
  const so = settlementStore.storeOrder
  const sd = settlementStore.settlementData
  const mso = settlementStore.form.mallStoreOrder
  const configs = {
    storeGifts: {
      mode: 'gift', title: '选择赠品', list: so?.optionalComplimentaryGifts || [],
      selected: mso.selectedComplimentaryGifts, presentType: so?.productsPresentType || 'LIMIT_NUM',
      maxNum: so?.promotion?.giftUsableNum || 0,
    },
    raisePrice: {
      mode: 'raisePrice', title: '选择加购商品', list: so?.optionalRaisePriceProducts || [],
      selected: mso.raisePriceProducts, purchaseSecond: so?.purchaseSecond || 0,
    },
    orderGifts: {
      mode: 'gift', title: '选择订单赠品', list: sd?.orderOptionalComplimentaryGifts || [],
      selected: mso.orderSelectedComplimentaryGifts, presentType: sd?.orderProductsPresentType || 'LIMIT_NUM',
      maxNum: sd?.orderPromotion?.giftUsableNum || 0, isOverLimit: !!sd?.orderPromotion?.isOverLimit,
    },
    specialPurchase: {
      mode: 'specialPurchase', title: '特惠加价购', list: sd?.optionalPurchaseProducts || [],
      selected: mso.purchaseItems, purchaseSecond: sd?.purchaseSecond || 0,
      purchaseContent: sd?.purchaseContent || '',
    },
  }
  Object.assign(giftDialog, createGiftDialog(), configs[kind], { kind })
  showGiftSheet.value = true
}

const handleOptionConfirm = (item) => optionActions[optionDialog.kind](item)
const handleGiftConfirm = (result) => giftActions[giftDialog.kind](result)
const handlePromotionOpen = (kind) => {
  if (kind === 'couponGifts') showCouponGiftSheet.value = true
  else if (['activity', 'orderActivity', 'coupon'].includes(kind)) openOptionDialog(kind)
  else openGiftDialog(kind)
}

const doCreateOrder = async () => {
  showAddressConfirm.value = false
  paying.value = true
  try {
    const need = (await settlementStore.createOrderAction())?.need
    if (need === 'walletPassword' || need === 'beerCode') {
      passwordMode.value = need === 'walletPassword' ? 'wallet' : 'beer'
      passwordConfirmed.value = false
      showPasswordSheet.value = true
      if (need === 'beerCode') await settlementStore.sendBeerCardSmsAction()
      return
    }
    const paid = await settlementStore.payOrderAction({ paymentType: 'WECHAT' })
    settlementStore.finishPay(paid)
  } catch (err) {
    settlementStore.hasClickedPayFlag = false
    console.error('[settlement] createOrder', err)
  } finally {
    paying.value = false
  }
}

const handlePay = () => {
  const validation = settlementStore.validateBeforePay()
  if (!validation.ok) {
    const action = validation.action
    if (action === 'selectAddress') showAddressSheet.value = true
    else if (action === 'locationTip') showLocationTip.value = true
    else if (action === 'detailAddress') toast('请填写详细地址')
    else if (['storeGifts', 'raisePrice', 'orderGifts', 'specialPurchase'].includes(action)) {
      openGiftDialog(action)
    } else if (action === 'thirdDelivery') openOptionDialog('express')
    return
  }
  if (!settlementStore.isPickup) showAddressConfirm.value = true
  else doCreateOrder()
}

const handlePasswordConfirm = async (code) => {
  paying.value = true
  try {
    let paid = false
    if (passwordMode.value === 'wallet') {
      const pwd = encryptPassword(code)
      if (settlementStore.payInfoData?.composeFlag) {
        await settlementStore.verifyWalletPasswordAction(pwd)
        paid = await settlementStore.payComposeWxAction()
      } else {
        paid = await settlementStore.payOrderAction({ paymentType: 'WALLET', tradePwd: pwd })
      }
    } else {
      paid = await settlementStore.payOrderAction({ paymentType: 'BEER_CARD', tradePwd: code })
    }
    passwordConfirmed.value = true
    showPasswordSheet.value = false
    settlementStore.finishPay(paid)
  } catch (err) {
    toast('支付失败，请重试')
    settlementStore.hasClickedPayFlag = false
  } finally {
    paying.value = false
  }
}

watch(showPasswordSheet, (val, oldVal) => {
  if (!val && oldVal && !passwordConfirmed.value) {
    toast('您取消了本笔订单支付！')
    settlementStore.hasClickedPayFlag = false
    uni.switchTab({ url: '/pages/order/index' })
  }
})

onLoad((options) => {
  routePayload = decodeRouteData(options)
})

onShow(async () => {
  if (!initialized.value) {
    initialized.value = true
    await settlementStore.initialize(routePayload)
  } else if (settlementStore.isPickup) {
    settlementStore.setShowDepot()
    await settlementStore.refreshSettlementAction()
  }
})

onUnload(() => {
  settlementStore.hasClickedPayFlag = false
})
</script>

<style scoped>
.flex-root {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #f5f5f5;
}

.root {
  padding: 24rpx;
}

.info-card {
  position: relative;
  padding: 30rpx 24rpx;
  background-color: #fff;
  border-radius: 30rpx 30rpx 12rpx 12rpx;
  background-image: url('https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/takeout/confirmOrder/info-map.png');
  background-repeat: no-repeat;
  background-size: 686rpx 220rpx;
}

.info-card--plain {
  padding: 0;
  background-color: transparent;
  background-image: none;
  border-radius: 0;
}
</style>
