<template>
  <view class="flex-root">
    <custom-navbar title="确认订单" bg-color="#ffffff" />

    <scroll-view scroll-y type="list" class="page-scroll">
      <view class="root">
      <settlement-tabs
        :from="settlementStore.from"
        :waisong-name="settlementStore.waisongName"
        :hidden="settlementStore.isReOrder"
        @change="handleSwitchDelivery"
      />

      <view class="info-card" :class="{ 'info-card--plain': settlementStore.isThirdTransport }">
        <settlement-address
          :from="settlementStore.from"
          :is-re-order="settlementStore.isReOrder"
          :no-choosed-address="settlementStore.noChoosedAddress"
          :no-choosed-depot="settlementStore.noChoosedDepot"
          :location-permission="settlementStore.locationPermission"
          :address-name="settlementStore.getAddressInfo?.addressName"
          :label-name="settlementStore.getAddressInfo?.labelName"
          :consignee-name="settlementStore.consigneeName"
          :consignee-mobile="settlementStore.consigneeMobile"
          :nick-name="userStore.userInfo?.nickName"
          :mobile="userStore.userInfo?.mobile"
          :store-name="settlementStore.storeData?.name"
          :detail-address="settlementStore.form.address"
          :has-address-id="!!settlementStore.getAddressInfo?.id"
          :input-focus="settlementStore.inputFocus"
          @select-address="showAddressSheet = true"
          @open-settings="showLocationTip = true"
          @select-store="handleSelectStore"
          @update:detail-address="settlementStore.form.address = $event"
          @focus="handleDetailFocus"
          @blur="settlementStore.inputFocus = false"
        />

        <settlement-time
          :from="settlementStore.from"
          :is-third-transport="settlementStore.isThirdTransport"
          :is-appointment="!!settlementStore.deliveryReq?.isAppointment"
          :depot-resp-vo="settlementStore.storeOrder?.depotRespVo"
          :express-name="settlementStore.selectThirdDelivery?.expressName"
          :express-amount="settlementStore.selectThirdDelivery?.amount"
          :slow-will-compensate="!!settlementStore.settlementData?.slowWillCompensate"
          :short-info="settlementStore.settlementData?.slowWillCompensate?.shortInfo"
          :no-immediately="!!settlementStore.storeOrder?.noImmediately"
          :time-reset-key="settlementStore.timeResetKey"
          @select-time="handleSelectTime"
          @select-express="openOptionDialog('express')"
          @show-compensate="showCompensateInfo = true"
        />
      </view>

      <settlement-goods
        :items="settlementStore.items"
        :store-name="settlementStore.storeData?.name || settlementStore.reOrderData?.depotName"
        :store-short-name="settlementStore.storeData?.shortName || settlementStore.reOrderData?.shortName"
        :img-prefix="imgPrefix"
        :discount-money-total="settlementStore.settlementData?.discountMoneyTotal || 0"
        :payable-total-amount="settlementStore.settlementData?.payableTotalAmount || 0"
        @show-discount="showDiscountSheet = true"
      />

      <settlement-vip
        :vip-type="settlementStore.vipType"
        :from="settlementStore.from"
        :member-type-delivery-vo="settlementStore.storeOrder?.memberTypeDeliveryVo"
        @open-vip="showMemberSheet = true"
        @toggle-priority="settlementStore.changePriorityDeliveryAction"
      />

      <settlement-promotion
        :settlement-data="settlementStore.settlementData"
        :form="settlementStore.form"
        :img-prefix="imgPrefix"
        @open-activity="openOptionDialog('activity')"
        @open-order-activity="openOptionDialog('orderActivity')"
        @open-gifts="openGiftDialog('storeGifts')"
        @open-raise-price="openGiftDialog('raisePrice')"
        @open-order-gifts="openGiftDialog('orderGifts')"
        @open-coupon-gifts="showCouponGiftSheet = true"
        @open-coupon="openOptionDialog('coupon')"
        @toggle-integral="settlementStore.changeIntegralAction"
        @update:invt="settlementStore.form.mallStoreOrder.franchiser.invt = $event"
        @blur-invt="settlementStore.changeInvtAction(settlementStore.form.mallStoreOrder.franchiser.invt)"
      />

      <settlement-paytype
        :pay-type="settlementStore.payType"
        :beercard-balance="settlementStore.beercardBalance"
        :has-turned-on-wallet="!!userStore.userInfo?.hasTurnedOnWallet"
        :wallet-balance="settlementStore.settlementData?.balanceRespVo?.balance || userStore.userInfo?.walletBalance || 0"
        :payable-total-amount="settlementStore.settlementData?.payableTotalAmount || 0"
        :invoice-flag="!!settlementStore.settlementData?.invoiceFlag"
        :order-invoice-info-str="settlementStore.settlementData?.orderInvoiceInfoStr"
        :slow-info="settlementStore.settlementData?.slowWillCompensate?.info"
        :discount-title="settlementStore.settlementData?.discountTitleJson?.discountTitle"
        :vip-type="settlementStore.vipType"
        :img-prefix="imgPrefix"
        :user-remark="settlementStore.form.userRemark"
        @change-pay-type="settlementStore.changePayTypeAction"
        @open-wallet-register="navigate('/pages-sub/user/wallet/register')"
        @open-wallet-recharge="navigate('/pages-sub/user/wallet/wallet')"
        @open-beer-card-register="navigate('/pages-sub/user/beerCard/beerCard')"
        @open-beer-card-recharge="navigate('/pages-sub/user/beerCard/beerCard')"
        @open-invoice="showInvoiceSheet = true"
        @update:user-remark="settlementStore.form.userRemark = $event"
      />
      </view>
    </scroll-view>

    <settlement-paybar
      :payable-total-amount="settlementStore.settlementData?.payableTotalAmount || 0"
      :discount-money-total="settlementStore.settlementData?.discountMoneyTotal || 0"
      :paying="paying"
      @show-discount="showDiscountSheet = true"
      @pay="handlePay"
    />

    <!-- 弹层 -->
    <settlement-address-sheet
      v-model:show="showAddressSheet"
      :current-id="settlementStore.getAddressInfo?.id"
      @select="handleSelectAddress"
    />

    <settlement-option-sheet
      v-model:show="showOptionSheet"
      :mode="optionDialog.mode"
      :title="optionDialog.title"
      :list="optionDialog.list"
      :value="optionDialog.value"
      @confirm="handleOptionConfirm"
    />

    <settlement-coupon-gifts-sheet
      v-model:show="showCouponGiftSheet"
      :list="couponGiftList"
    />

    <settlement-gifts-sheet
      v-model:show="showGiftSheet"
      :mode="giftDialog.mode"
      :title="giftDialog.title"
      :list="giftDialog.list"
      :selected="giftDialog.selected"
      :img-prefix="imgPrefix"
      :present-type="giftDialog.presentType"
      :max-num="giftDialog.maxNum"
      :purchase-second="giftDialog.purchaseSecond"
      :purchase-content="giftDialog.purchaseContent"
      :is-over-limit="giftDialog.isOverLimit"
      @confirm="handleGiftConfirm"
    />

    <settlement-discount-sheet
      v-model:show="showDiscountSheet"
      :data="settlementStore.settlementData"
      :from="settlementStore.from"
    />

    <settlement-invoice-sheet
      v-model:show="showInvoiceSheet"
      :order-invoice-info="settlementStore.settlementData?.orderInvoiceInfo"
      @confirm="settlementStore.confirmInvoiceAction"
    />

    <settlement-password-sheet
      v-model:show="showPasswordSheet"
      :mode="passwordMode"
      :title="passwordMode === 'wallet' ? '电子钱包支付密码' : '啤酒卡验证码'"
      @confirm="handlePasswordConfirm"
      @resend="settlementStore.sendBeerCardSmsAction()"
    />

    <settlement-member-sheet v-model:show="showMemberSheet" />

    <settlement-modal
      :show="showAddressConfirm"
      title="地址确认"
      :items="addressConfirmItems"
      :buttons="addressConfirmButtons"
      :show-close="true"
      @update:show="showAddressConfirm = $event"
    />

    <settlement-modal
      :show="showLocationTip"
      title="定位服务未开启"
      content="开启定位后才能定位附近门店"
      :buttons="locationTipButtons"
      @update:show="showLocationTip = $event"
    />

    <settlement-modal
      :show="showCompensateInfo"
      title="慢必赔"
      :content="settlementStore.settlementData?.slowWillCompensate?.info"
      :buttons="[{ text: '我知道了' }]"
      @update:show="showCompensateInfo = $event"
    />
  </view>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { onLoad, onShow, onUnload } from '@dcloudio/uni-app'
import { useSettlementStore, useUserStore, useLocateStore } from '@/store'
import { navigate, toast } from '@/utils'
import { decodeRouteData } from '@/utils/navigator'
import { encryptPassword } from '@/utils/request'
import SettlementTabs from './components/settlement-tabs.vue'
import SettlementAddress from './components/settlement-address.vue'
import SettlementTime from './components/settlement-time.vue'
import SettlementGoods from './components/settlement-goods.vue'
import SettlementVip from './components/settlement-vip.vue'
import SettlementPromotion from './components/settlement-promotion.vue'
import SettlementPaytype from './components/settlement-paytype.vue'
import SettlementPaybar from './components/settlement-paybar.vue'
import SettlementAddressSheet from './components/settlement-address-sheet.vue'
import SettlementOptionSheet from './components/settlement-option-sheet.vue'
import SettlementCouponGiftsSheet from './components/settlement-coupon-gifts-sheet.vue'
import SettlementGiftsSheet from './components/settlement-gifts-sheet.vue'
import SettlementDiscountSheet from './components/settlement-discount-sheet.vue'
import SettlementInvoiceSheet from './components/settlement-invoice-sheet.vue'
import SettlementPasswordSheet from './components/settlement-password-sheet.vue'
import SettlementMemberSheet from './components/settlement-member-sheet.vue'
import SettlementModal from './components/settlement-modal.vue'
import './ui.css'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const settlementStore = useSettlementStore()
const userStore = useUserStore()
const locateStore = useLocateStore()

const initialized = ref(false)
const paying = ref(false)
const passwordConfirmed = ref(false)
const routePayload = ref({})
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
const giftDialog = reactive({
  kind: '',
  mode: 'gift',
  title: '',
  list: [],
  selected: [],
  presentType: 'LIMIT_NUM',
  maxNum: 0,
  purchaseSecond: 0,
  purchaseContent: '',
  isOverLimit: false,
})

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

const openOptionDialog = (kind) => {
  const so = settlementStore.storeOrder
  const sd = settlementStore.settlementData
  optionDialog.kind = kind
  if (kind === 'activity') {
    Object.assign(optionDialog, {
      mode: 'activity', title: '选择促销活动',
      list: so?.optionalPromotions || [], value: settlementStore.selectCuXiaoActivity,
    })
  } else if (kind === 'orderActivity') {
    Object.assign(optionDialog, {
      mode: 'activity', title: '选择订单活动',
      list: sd?.orderPromotionGifts || [], value: settlementStore.selectOrderActivity,
    })
  } else if (kind === 'coupon') {
    Object.assign(optionDialog, {
      mode: 'coupon', title: '选择优惠券',
      list: so?.coupons || [], value: so?.coupon,
    })
  } else {
    Object.assign(optionDialog, {
      mode: 'express', title: '选择物流快递',
      list: settlementStore.thirdDelivery, value: settlementStore.selectThirdDelivery,
    })
  }
  showOptionSheet.value = true
}

const handleOptionConfirm = async (item) => {
  if (optionDialog.kind === 'activity') await settlementStore.changePromotionAction(item)
  else if (optionDialog.kind === 'orderActivity') await settlementStore.changeOrderActivityAction(item)
  else if (optionDialog.kind === 'coupon') await settlementStore.changeCouponAction(item)
  else if (optionDialog.kind === 'express') await settlementStore.changeThirdDeliveryAction(item)
}

const openGiftDialog = (kind) => {
  const so = settlementStore.storeOrder
  const sd = settlementStore.settlementData
  const mso = settlementStore.form.mallStoreOrder
  giftDialog.kind = kind
  if (kind === 'storeGifts') {
    Object.assign(giftDialog, {
      mode: 'gift', title: '选择赠品',
      list: so?.optionalComplimentaryGifts || [],
      selected: mso.selectedComplimentaryGifts,
      presentType: so?.productsPresentType || 'LIMIT_NUM',
      maxNum: so?.promotion?.giftUsableNum || 0,
      purchaseSecond: 0, purchaseContent: '', isOverLimit: false,
    })
  } else if (kind === 'raisePrice') {
    Object.assign(giftDialog, {
      mode: 'raisePrice', title: '选择加购商品',
      list: so?.optionalRaisePriceProducts || [],
      selected: mso.raisePriceProducts,
      presentType: 'LIMIT_NUM', maxNum: 0,
      purchaseSecond: so?.purchaseSecond || 0, purchaseContent: '', isOverLimit: false,
    })
  } else if (kind === 'orderGifts') {
    Object.assign(giftDialog, {
      mode: 'gift', title: '选择订单赠品',
      list: sd?.orderOptionalComplimentaryGifts || [],
      selected: mso.orderSelectedComplimentaryGifts,
      presentType: sd?.orderProductsPresentType || 'LIMIT_NUM',
      maxNum: sd?.orderPromotion?.giftUsableNum || 0,
      purchaseSecond: 0, purchaseContent: '',
      isOverLimit: !!sd?.orderPromotion?.isOverLimit,
    })
  } else {
    Object.assign(giftDialog, {
      mode: 'specialPurchase', title: '特惠加价购',
      list: sd?.optionalPurchaseProducts || [],
      selected: mso.purchaseItems,
      presentType: 'LIMIT_NUM', maxNum: 0,
      purchaseSecond: sd?.purchaseSecond || 0,
      purchaseContent: sd?.purchaseContent || '', isOverLimit: false,
    })
  }
  showGiftSheet.value = true
}

const handleGiftConfirm = async (result) => {
  if (giftDialog.kind === 'storeGifts') await settlementStore.changeGiftsAction(result)
  else if (giftDialog.kind === 'raisePrice') await settlementStore.changeRaisePriceAction(result)
  else if (giftDialog.kind === 'orderGifts') await settlementStore.changeOrderGiftsAction(result)
  else settlementStore.confirmSpecialPurchaseAction(result)
}

const handleSelectTime = async (slot) => {
  await settlementStore.setDeliveryTimeAction(slot)
}

const handleSelectAddress = async (address) => {
  await settlementStore.changeAddressAction(address)
}

const handleSwitchDelivery = async (type) => {
  await settlementStore.switchDeliveryTypeAction(type)
}

const handleSelectStore = () => {
  navigate('/pages-sub/store/list?mode=select')
}

const handleDetailFocus = () => {
  settlementStore.inputFocus = true
}

const doCreateOrder = async () => {
  showAddressConfirm.value = false
  paying.value = true
  try {
    const { need } = await settlementStore.createOrderAction()
    if (need === 'walletPassword') {
      passwordMode.value = 'wallet'
      passwordConfirmed.value = false
      showPasswordSheet.value = true
    } else if (need === 'beerCode') {
      passwordMode.value = 'beer'
      passwordConfirmed.value = false
      showPasswordSheet.value = true
      await settlementStore.sendBeerCardSmsAction()
    } else {
      const paid = await settlementStore.payOrderAction({ paymentType: 'WECHAT' })
      settlementStore.finishPay(paid)
    }
  } catch (err) {
    settlementStore.hasClickedPayFlag = false
    console.error('[settlement] createOrder', err)
  } finally {
    paying.value = false
  }
}

const handlePay = async () => {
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
  if (settlementStore.from === 'waisong') showAddressConfirm.value = true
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
  routePayload.value = decodeRouteData(options)
})

onShow(async () => {
  if (!initialized.value) {
    initialized.value = true
    await settlementStore.initialize(routePayload.value)
  } else if (settlementStore.from === 'ziqu') {
    settlementStore.setShowDepot('ziqu')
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
.page-scroll {
  flex: 1;
  min-height: 0;
  overflow: auto;
}
.root {
  padding: 0 32rpx 32rpx;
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
