import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import {
  getFirstSettlement,
  getSettlement,
  switchSettlementDepot,
  createSettlementOrder,
  paySettlementOrder,
  paySettlementOrderV3,
  getSettlementPayState,
  getInvoiceTitleList,
} from '@/api/mallOrder'
import { getUserNearAddress } from '@/api/address'
import { rechargePlus, rechargeVip, rechargePlusUpgradeVip } from '@/api/member'
import { verifyConsumePassword } from '@/api/wallet'
import { sendBeerCardChangePwdSms } from '@/api/beerCard'
import { createPickupOrderPay } from '@/api/pickup'
import { useUserStore } from './user'
import { useAddressStore } from './address'
import { useDepotStore } from './depot'
import { useLocateStore } from './locate'
import { setCommonParams } from '@/utils/request'
import { getOpenId } from '@/utils/auth'
import { setStorage, getStorage, removeStorage } from '@/utils/storage'
import { toast } from '@/utils'
import {
  DELIVER_TYPE,
  SCENE,
  isEmptyObject,
  getAddressDetailPart,
  getVipType,
} from '@/pages-sub/settlement/helpers'

const PAY_INFO_KEY = 'payInfoData'

const BIZ_CODE = {
  STOCK_SHORTAGE_FIRST: 5555,
  DEPOT_SWITCH_OK: 8713,
  DEPOT_SWITCH_SHORTAGE: 8714,
  CREATE_ORDER_FAIL: 8710,
}

const showBizModal = (content, opts = {}) => new Promise((resolve) => {
  uni.hideToast()
  uni.showModal({
    title: '提示',
    content,
    confirmText: '我知道了',
    ...opts,
    success: (res) => resolve(!!res.confirm),
    fail: () => resolve(false),
  })
})

const backToWineMenu = (message) => {
  setStorage('showToast', message)
  uni.switchTab({ url: '/pages/wine/index' })
}

const createInitialForm = () => ({
  address: '',
  selectIntegralConsume: false,
  walletFlag: false,
  userRemark: '',
  mallStoreOrder: {
    promotion: {},
    selectedComplimentaryGifts: [],
    raisePriceProducts: [],
    orderSelectedComplimentaryGifts: [],
    coupon: {},
    franchiser: { invt: undefined },
    purchaseItems: [],
    deliveryReq: {},
  },
})

export const useSettlementStore = defineStore('settlement', () => {
  const userStore = useUserStore()
  const addressStore = useAddressStore()
  const depotStore = useDepotStore()
  const locateStore = useLocateStore()

  // ===== 场景与配送方式 (页面状态) =====
  const scene = ref(SCENE.MALL)
  const deliverType = ref(DELIVER_TYPE.STORE)
  const cardType = ref('LUXURY_GOODS_CARD')
  const cardItems = ref([])
  const isBuyNow = ref(false)
  const isReOrder = ref(false)
  const buyNowParams = ref({})
  const reOrderData = ref({})
  const reOrderParams = ref({})
  const locationPermission = ref(false)

  // ===== 门店与试算 =====
  const storeData = ref({})
  const commonParams = ref({})
  const settlementData = ref({})
  const beercardBalance = ref({})
  const hasClickedPayFlag = ref(false)
  const timeResetKey = ref(0)
  /** 结构切换 (配送方式/地址/门店) 后, 时间组件只重置选中态, 不再自动触发结算 */
  const timeAutoRefresh = ref(true)

  // ===== 表单与选择态 =====
  const form = ref(createInitialForm())
  const payType = ref('WECHAT')
  const thirdDelivery = ref([])
  const selectThirdDelivery = ref({})
  const selectCuXiaoActivity = ref({})
  const selectOrderActivity = ref({})
  const payInfoData = ref({})
  const noChoosedAddress = ref(true)
  const noChoosedDepot = ref(true)
  const inputFocus = ref(false)

  // ===== 派生状态 =====
  /**
   * 地址选择优先级:
   *   1. 用户选择的地址 (chosenAddress)
   *   2. 实时定位地址 (currentLocationMarker, 含逆地址解析的 addressName)
   *   3. 系统默认地址 (defaultAddress, systemDefault: true)
   */
  const getAddressInfo = computed(() => {
    if (isReOrder.value) {
      const c = reOrderData.value?.consignee || {}
      const fullAddress = c.consigneeAddress || ''
      return {
        id: c.consigneeId,
        addressName: fullAddress,
        detailAddress: getAddressDetailPart(fullAddress),
        consigneeName: c.consigneeName,
        consigneeMobile: c.consigneeMobile,
        loginLat: c.consigneeLat,
        loginLon: c.consigneeLon,
        systemDefault: false,
      }
    }
    if (!isEmptyObject(addressStore.chosenAddress)) return addressStore.chosenAddress
    if (!isEmptyObject(locateStore.currentLocationMarker)) return locateStore.currentLocationMarker
    return addressStore.defaultAddress
  })

  const vipType = computed(() => getVipType(userStore.userInfo?.type))
  const deliveryReq = computed(() => form.value.mallStoreOrder.deliveryReq)
  const storeOrder = computed(() => settlementData.value?.storeOrder || {})
  const items = computed(() => storeOrder.value?.items || [])
  /** 页面状态: 门店自提 */
  const isPickup = computed(() => deliverType.value === DELIVER_TYPE.USER)
  /** 页面状态: 提货卡结算 */
  const isPickupCard = computed(() => scene.value === SCENE.PICKUP_CARD)
  const isThirdTransport = computed(() => deliverType.value === DELIVER_TYPE.THIRD)
  /** 配送 Tab 文案 (三方物流 → 物流配送) */
  const deliveryTabLabel = computed(() => (isThirdTransport.value ? '物流配送' : '配送上门'))
  const hasOptionalPurchase = computed(() => (settlementData.value?.optionalPurchaseProducts || []).length > 0)

  /** 收货人展示名 */
  const consigneeName = computed(() =>
    getAddressInfo.value?.consigneeName || userStore.userInfo?.nickName || ''
  )
  /** 收货人手机号 */
  const consigneeMobile = computed(() =>
    getAddressInfo.value?.consigneeMobile || userStore.userInfo?.mobile || ''
  )
  /** 初始化: 解析结构化入参 (navigateWithData) */
  const initialize = async (payload = {}) => {
    scene.value = payload.scene === SCENE.PICKUP_CARD ? SCENE.PICKUP_CARD : SCENE.MALL
    cardType.value = payload.cardType || 'LUXURY_GOODS_CARD'
    cardItems.value = payload.items || []
    deliverType.value = isPickupCard.value || payload.deliverType === DELIVER_TYPE.USER
      ? DELIVER_TYPE.USER
      : DELIVER_TYPE.STORE
    isBuyNow.value = !!payload.isBuyNow || payload.mode === 'buyNow'
    isReOrder.value = !!payload.reOrder || payload.mode === 'reOrder'
    buyNowParams.value = payload.buyNowParams || {}
    reOrderData.value = payload.reOrderData || {}
    reOrderParams.value = {
      originDepotCode: payload.originDepotCode || '',
      originOrderCode: payload.originOrderCode || '',
      shipManCode: payload.shipManCode || '',
    }
    form.value = createInitialForm()
    form.value.userRemark = payload.userRemark || ''
    payType.value = 'WECHAT'
    hasClickedPayFlag.value = false

    locationPermission.value = await locateStore.checkPermission()
    setShowDepot()
    checkPosition()
    await firstSettlementAction()
  }

  /** 场景公共参数 (提货卡: 卡类型/渠道; 商城: 配送范围) */
  const buildCommonParams = () => isPickupCard.value
    ? {
        cartModel: 'PICKUP_CARD',
        cardType: cardType.value,
        channel: 'WXA',
        memberId: userStore.memberId,
        depotCode: storeData.value.depotCode,
      }
    : {
        depotCode: storeData.value.depotCode,
        deliveryRange: storeData.value.deliveryRangeTypeEnum,
      }

  /** 同步展示门店 + 公共参数 */
  const setShowDepot = () => {
    const chosen = isPickup.value ? depotStore.chosenPickupDepot : depotStore.chosenDeliveryDepot
    storeData.value = (!isEmptyObject(chosen) ? chosen : depotStore.recommendDepot) || {}
    commonParams.value = buildCommonParams()
    setCommonParams(commonParams.value)
  }

  /** 同步配送方式与三方物流列表 (以页面状态 deliverType 为准) */
  const syncDeliveryReq = () => {
    const req = deliveryReq.value
    if (isPickup.value) {
      req.deliverType = DELIVER_TYPE.USER
      // 自取: 默认选今天闭店时间, 保证首次请求参数完整
      const depotRespVo = storeOrder.value?.depotRespVo || {}
      const end = Number(depotRespVo.endBusinessTs) || 0
      if (end && !req.selectedFetchTime) {
        const endDate = new Date(end)
        const beginDate = new Date(Number(depotRespVo.beginBusinessTs) || 0)
        const cross = beginDate && beginDate.getHours() * 60 + beginDate.getMinutes() > endDate.getHours() * 60 + endDate.getMinutes()
        const now = new Date()
        const target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), cross ? 23 : endDate.getHours(), cross ? 59 : endDate.getMinutes())
        req.selectedFetchTime = target.getTime()
      }
      return
    }
    // 后端可选配送方式 (同时下发时后出现的优先, 与旧逻辑一致)
    const options = storeOrder.value?.optionalDeliverys || []
    let next = isThirdTransport.value ? DELIVER_TYPE.THIRD : DELIVER_TYPE.STORE
    options.forEach((option) => {
      if (option.deliverType === DELIVER_TYPE.THIRD) {
        next = DELIVER_TYPE.THIRD
        thirdDelivery.value = option.thirdDelivery || []
      } else if (option.deliverType === DELIVER_TYPE.STORE) {
        next = DELIVER_TYPE.STORE
        req.deliveriesTimeSource = option.deliveriesTimes
      }
    })
    deliverType.value = next
    req.deliverType = next
    if (isThirdTransport.value && !req.expressCode) {
      selectThirdDelivery.value = selectThirdDelivery.value?.expressCode
        ? selectThirdDelivery.value
        : (storeOrder.value?.deliveryRespVo || {})
      req.expressCode = selectThirdDelivery.value.expressCode
    }
  }

  /** 校验地址/门店/定位状态 */
  const checkPosition = () => {
    const addr = getAddressInfo.value || {}
    noChoosedAddress.value = !!addr.systemDefault || (!locationPermission.value && !addr.id)
    noChoosedDepot.value = !locationPermission.value
  }

  /** 首次结算请求参数 */
  const buildFirstParams = () => {
    if (isPickupCard.value) {
      return { cartModel: 'PICKUP_CARD', items: cardItems.value }
    }
    const params = {
      cartModel: 'MALL',
      orderFlag: '1',
      settleType: 'NOT_SPLIT',
      isBuyNow: isBuyNow.value,
    }
    const addr = getAddressInfo.value || {}
    const consignee = reOrderData.value?.consignee || {}
    setCommonParams({
      depotCode: isReOrder.value ? reOrderData.value?.depotCode : storeData.value.depotCode,
      lat: isReOrder.value ? consignee.consigneeLat : addr.loginLat,
      lon: isReOrder.value ? consignee.consigneeLon : addr.loginLon,
    })
    if (isBuyNow.value) {
      params.mallStoreOrder = {
        depotCode: storeData.value.depotCode,
        items: buyNowParams.value.items || [buyNowParams.value],
      }
    }
    if (isReOrder.value) {
      params.mallStoreOrder = {
        depotCode: reOrderData.value?.depotCode,
        items: (reOrderData.value?.orderItems || []).map((item) => ({
          productCode: item.productCode,
          productName: item.productName,
          quantity: item.quantity,
          scale: item.scale,
        })),
      }
      Object.assign(params, reOrderParams.value)
      form.value.address = getAddressDetailPart(consignee.consigneeAddress)
    }
    return params
  }

  /** 结算结果统一落库 (保留时间/表单状态) */
  const applySettlementData = (data) => {
    settlementData.value = data || {}
    beercardBalance.value = data?.beercardBalance || {}
    form.value.selectIntegralConsume = !!data?.selectIntegralConsume

    const priorityVo = data?.storeOrder?.memberTypeDeliveryVo
    if (priorityVo?.priorityDeliveryTitle) {
      priorityVo.priorityDeliveryTitle = priorityVo.priorityDeliveryTitle.replace(/^(VIP|PLUS)/, '')
    }

    // 履约方式与物流列表 (自提固定 USER_TRANSPORT; 三方物流由后端可选方式决定)
    syncDeliveryReq()

    // 同步当前选中活动对象, 避免刷新后按钮文案丢失
    if (!isEmptyObject(selectCuXiaoActivity.value)) {
      selectCuXiaoActivity.value = data?.storeOrder?.promotion || selectCuXiaoActivity.value
    }
    if (!isEmptyObject(selectOrderActivity.value)) {
      selectOrderActivity.value = data?.orderPromotion || selectOrderActivity.value
    }
    if (!isEmptyObject(form.value.mallStoreOrder.coupon)) {
      form.value.mallStoreOrder.coupon = data?.storeOrder?.coupon || form.value.mallStoreOrder.coupon
    }
  }

  /** 首次结算 */
  const firstSettlementAction = async () => {
    if (!isPickup.value && !getAddressInfo.value?.id && !getAddressInfo.value?.systemDefault) {
      const addr = getAddressInfo.value || {}
      const near = await getUserNearAddress({}, {
        commonParams: { lat: addr.loginLat, lon: addr.loginLon },
      })
      if (near?.mobile && near?.addressName && near?.consigneeName) {
        addressStore.setChosenAddress({
          ...addr,
          consigneeId: near.id,
          consigneeMobile: near.mobile,
          consigneeName: near.consigneeName,
        })
      }
    }
    let data
    try {
      data = await getFirstSettlement(buildFirstParams(), { commonParams: commonParams.value })
    } catch (err) {
      if (err?.code === BIZ_CODE.STOCK_SHORTAGE_FIRST) {
        const tip = '当前门店库存发生变化，请确认数量重新购买'
        const confirmed = await showBizModal(tip)
        if (confirmed) backToWineMenu(tip)
        return
      }
      throw err
    }
    applySettlementData(data)

    // 仅有一个可用活动时自动选中 (第 0 项为后端占位 id=-1)
    const optionalPromotions = storeOrder.value?.optionalPromotions || []
    if (optionalPromotions.length === 2 && isEmptyObject(selectCuXiaoActivity.value)) {
      selectCuXiaoActivity.value = optionalPromotions[1]
      form.value.mallStoreOrder.promotion = optionalPromotions[1]
      await refreshSettlementAction()
    }
  }

  /** 结算刷新 (任一影响金额的操作) */
  const refreshSettlementAction = async () => {
    const data = await getSettlement(buildSubmitParams(), { commonParams: commonParams.value })
    applySettlementData(data)
  }

  /** 清空并重新同步配送信息 (切换门店 / 地址 / 配送方式后) */
  const resetDeliveryReq = () => {
    form.value.mallStoreOrder.deliveryReq = {}
    syncDeliveryReq()
    timeAutoRefresh.value = false
    timeResetKey.value++
  }

  /** 切换配送方式 (门店自提 / 配送上门) */
  const switchDeliveryTypeAction = async (type) => {
    const nextPickup = type === DELIVER_TYPE.USER
    if (isPickup.value === nextPickup || isReOrder.value) return
    if (!nextPickup) {
      const addr = getAddressInfo.value || {}
      await depotStore.fetchDepotList({ lat: addr.loginLat, lon: addr.loginLon })
    }
    deliverType.value = nextPickup ? DELIVER_TYPE.USER : DELIVER_TYPE.STORE
    setShowDepot()
    resetDeliveryReq()
    checkPosition()
    if (isEmptyObject(storeOrder.value)) await firstSettlementAction()
    else await refreshSettlementAction()
  }

  /** 切换地址 (含匹配门店与库存校验) */
  const changeAddressAction = async (address) => {
    addressStore.setChosenAddress(address)
    const beforeDepotCode = storeData.value.depotCode
    await depotStore.fetchDepotList({ lat: address.loginLat, lon: address.loginLon })
    const nextDepot = depotStore.recommendDepot || {}
    if (nextDepot.depotCode && nextDepot.depotCode !== beforeDepotCode) {
      const itemsPayload = items.value.map((item) => ({
        productCode: item.productCode,
        quantity: item.quantity,
      }))
      try {
        await switchSettlementDepot({
          beforeDepotCode,
          depotProduct: false,
          items: itemsPayload,
        }, {
          commonParams: {
            depotCode: nextDepot.depotCode,
            lat: nextDepot.depotLatitude,
            lon: nextDepot.depotLonitude,
            deliveryRange: nextDepot.deliveryRangeTypeEnum,
          },
        })
      } catch (err) {
        if (err?.code === BIZ_CODE.DEPOT_SWITCH_OK) {
          showBizModal(err?.message || '收货地址变更重新分配派送门店', { showCancel: false })
        } else if (err?.code === BIZ_CODE.DEPOT_SWITCH_SHORTAGE) {
          const confirmed = await showBizModal(
            '修改收货地址后会重新为您匹配门店，商品的库存和价格可能会变化哦',
            { confirmText: '确认修改' }
          )
          if (confirmed) {
            depotStore.setChosenDelivery(nextDepot)
            setShowDepot()
            backToWineMenu('当前门店库存发生变化，请确认数量重新购买')
          }
          return
        } else {
          throw err
        }
      }
      depotStore.setChosenDelivery(nextDepot)
    }
    setShowDepot()
    resetDeliveryReq()
    checkPosition()
    await firstSettlementAction()
  }

  /** 选择送达 / 自取时间 (自动选中时不重复结算, 用户手动选择才刷新) */
  const setDeliveryTimeAction = async (slot, opts = {}) => {
    const req = deliveryReq.value
    const isInstant = slot?.id === 'instant'
    const timeId = Number(slot?.id)
    const validTime = Number.isFinite(timeId) ? timeId : null

    if (!isPickup.value && req.deliverType === DELIVER_TYPE.STORE) {
      if (!isInstant && req.reserveTimeRight === validTime && req.isAppointment === slot?.isAppointment) return
      req.isAppointment = !!slot?.isAppointment
      req.deliveriesTime = req.isAppointment ? null : req.deliveriesTimeSource
      // 立即送出不传无效时间戳 (旧版 TODO-1 修复)
      req.reserveTime = isInstant || validTime === null ? null : validTime - 30 * 60 * 1000
      req.reserveTimeRight = isInstant ? null : validTime
    }
    if (isPickup.value) {
      if (validTime !== null && req.selectedFetchTime === validTime) return
      req.selectedFetchTime = validTime
    }
    // 自动选中 (结构切换后) 只写入请求参数, 不重复结算
    if (opts.auto) return
    await refreshSettlementAction()
  }

  /** 选择三方物流快递 */
  const changeThirdDeliveryAction = async (delivery) => {
    selectThirdDelivery.value = delivery
    deliveryReq.value.expressCode = delivery.expressCode
    await refreshSettlementAction()
  }

  /** 选择门店级促销活动 */
  const changePromotionAction = async (activity) => {
    selectCuXiaoActivity.value = activity || {}
    form.value.mallStoreOrder.promotion = activity || {}
    form.value.mallStoreOrder.selectedComplimentaryGifts = []
    form.value.mallStoreOrder.raisePriceProducts = []
    await refreshSettlementAction()
  }

  /** 更新 mallStoreOrder 字段并重新试算 */
  const updateOrderField = async (field, value) => {
    form.value.mallStoreOrder[field] = value
    await refreshSettlementAction()
  }

  const changeGiftsAction = (gifts) => updateOrderField('selectedComplimentaryGifts', gifts)
  const changeRaisePriceAction = (products) => updateOrderField('raisePriceProducts', products)

  /** 选择订单活动 */
  const changeOrderActivityAction = async (activity) => {
    selectOrderActivity.value = activity || {}
    form.value.mallStoreOrder.orderSelectedComplimentaryGifts = []
    await refreshSettlementAction()
  }

  const changeOrderGiftsAction = (gifts) => updateOrderField('orderSelectedComplimentaryGifts', gifts)
  const changeCouponAction = (coupon) => updateOrderField('coupon', coupon || {})

  /** 积分抵现 */
  const changeIntegralAction = async (enable) => {
    form.value.selectIntegralConsume = enable
    await refreshSettlementAction()
  }

  /** 会员优先配送 */
  const changePriorityDeliveryAction = async (flag) => {
    const vo = storeOrder.value?.memberTypeDeliveryVo
    if (!vo) return
    vo.priorityDeliveryFlag = flag
    await refreshSettlementAction()
  }

  /** 支付方式切换 (卡包互斥单选, 再次点击回到微信) */
  const changePayTypeAction = async (type) => {
    if (type === 'WALLET' && !userStore.userInfo?.hasTurnedOnWallet) return
    if (type === 'BEER_CARD' && beercardBalance.value?.status !== 'Y') return
    const next = payType.value === type ? 'WECHAT' : type
    payType.value = next
    form.value.walletFlag = next === 'WALLET'
    await refreshSettlementAction()
  }

  /** 邀请码 (固定 6 位数字, 不影响结算结果) */
  const changeInvtAction = async () => {
    const invt = form.value.mallStoreOrder.franchiser.invt
    if (String(invt || '').length === 6) await refreshSettlementAction()
  }

  /** 历史发票抬头 */
  const fetchInvoiceTitlesAction = async () => {
    const res = await getInvoiceTitleList({ page: 0, size: 100 })
    return res?.content || res?.list || res || []
  }

  /** 发票信息 (后端校验, 前端不做必填校验) */
  const confirmInvoiceAction = async (invoiceForm) => {
    settlementData.value.orderInvoiceInfo = invoiceForm
    settlementData.value.orderInvoiceInfoStr = invoiceForm?.invoiceTitle
      ? `商品明细-${invoiceForm.invoiceTitle}`
      : ''
    await refreshSettlementAction()
  }

  /** 特惠加价购确认 */
  const confirmSpecialPurchaseAction = (purchaseItems) => {
    form.value.mallStoreOrder.purchaseItems = purchaseItems || []
  }

  /** 组装结算 / 下单提交参数 */
  const buildSubmitParams = () => {
    if (isPickupCard.value) {
      return { items: cardItems.value, remark: form.value.userRemark }
    }
    const orderItems = items.value.map((item) => ({
      productCode: item.productCode,
      quantity: item.quantity,
      scale: item.scale,
      iceQuantity: item.iceQuantity,
    }))
    const mso = form.value.mallStoreOrder
    const invt = String(mso.franchiser?.invt || '')

    const params = {
      orderType: 'store',
      mallStoreOrder: {
        depotCode: storeData.value.depotCode,
        deliveryReq: { ...deliveryReq.value },
        promotion: !isEmptyObject(selectCuXiaoActivity.value) ? selectCuXiaoActivity.value : undefined,
        orderPromotion: !isEmptyObject(selectOrderActivity.value) ? selectOrderActivity.value : undefined,
        selectedComplimentaryGifts: mso.selectedComplimentaryGifts.length
          ? mso.selectedComplimentaryGifts : undefined,
        raisePriceProducts: mso.raisePriceProducts.length ? mso.raisePriceProducts : undefined,
        orderSelectedComplimentaryGifts: mso.orderSelectedComplimentaryGifts.length
          ? mso.orderSelectedComplimentaryGifts : undefined,
        coupon: mso.coupon,
        items: orderItems,
        memberTypeDeliveryVo: storeOrder.value?.memberTypeDeliveryVo,
        minutes: storeOrder.value?.depotRespVo?.minutes,
        franchiser: { invt: invt.length === 6 ? invt : undefined },
      },
      paymentWay: payType.value,
      userRemark: form.value.userRemark,
      orderFlag: '1',
      payableTotalAmount: settlementData.value?.payableTotalAmount,
      deliveryMoney: settlementData.value?.deliveryMoney,
      selectIntegralConsume: form.value.selectIntegralConsume,
      useFreeSendFlag: settlementData.value?.useFreeSendFlag,
      walletFlag: form.value.walletFlag,
      orderInvoiceInfo: settlementData.value?.orderInvoiceInfo,
      orderInvoiceInfoStr: settlementData.value?.orderInvoiceInfoStr,
      invoiceFlag: settlementData.value?.invoiceFlag,
    }

    if (!isPickup.value) {
      const addr = getAddressInfo.value || {}
      params.address = addr.id ? addr.detailAddress : `${addr.addressName} ${form.value.address}`
      params.consigneeId = addr.id
      params.consigneeMobile = consigneeMobile.value
      params.consigneeName = consigneeName.value
      params.changeConsignee = false
    }
    if (isReOrder.value) {
      const c = reOrderData.value?.consignee || {}
      Object.assign(params, reOrderParams.value, {
        address: c.consigneeAddress,
        consigneeId: c.consigneeId,
        consigneeMobile: c.consigneeMobile,
        consigneeName: c.consigneeName,
      })
      params.mallStoreOrder.depotCode = reOrderData.value?.depotCode
    }
    return params
  }

  /** 提交前校验链: 返回需要页面弹出的交互 */
  const validateBeforePay = () => {
    if (hasClickedPayFlag.value) return { ok: false, action: 'ignore' }
    if (!isPickup.value && noChoosedAddress.value) return { ok: false, action: 'selectAddress' }
    if (isPickup.value && !isPickupCard.value && noChoosedDepot.value) {
      return { ok: false, action: 'locationTip' }
    }
    if (!isPickup.value && !getAddressInfo.value?.id && !form.value.address) {
      inputFocus.value = true
      return { ok: false, action: 'detailAddress' }
    }
    const promotion = storeOrder.value?.promotion || {}
    const hasPromotion = !isEmptyObject(selectCuXiaoActivity.value) && String(selectCuXiaoActivity.value.id) !== '-1'
    const hasGift = (form.value.mallStoreOrder.selectedComplimentaryGifts || []).length > 0
    const hasRaisePrice = (form.value.mallStoreOrder.raisePriceProducts || []).length > 0
    if (hasPromotion && !hasGift && !hasRaisePrice &&
      ['PURCHASE_GIFT', 'RAISE_PRICE_REDEMPTION'].includes(promotion.promotionType)) {
      return {
        ok: false,
        action: promotion.promotionType === 'PURCHASE_GIFT' ? 'storeGifts' : 'raisePrice',
      }
    }
    const hasOrderPromotion = !isEmptyObject(selectOrderActivity.value) &&
      String(selectOrderActivity.value.id) !== '-1'
    if (hasOrderPromotion && !(form.value.mallStoreOrder.orderSelectedComplimentaryGifts || []).length) {
      return { ok: false, action: 'orderGifts' }
    }
    if (isThirdTransport.value && isEmptyObject(selectThirdDelivery.value)) {
      return { ok: false, action: 'thirdDelivery' }
    }
    if (hasOptionalPurchase.value) return { ok: false, action: 'specialPurchase' }
    return { ok: true }
  }

  /** 创建订单 → 返回后续支付方式 */
  const createOrderAction = async () => {
    hasClickedPayFlag.value = true
    try {
      const params = buildSubmitParams()
      if (!isPickupCard.value) {
        const purchaseItems = form.value.mallStoreOrder.purchaseItems || []
        if (purchaseItems.length) params.mallStoreOrder.purchaseItems = purchaseItems
        if (isReOrder.value) {
          params.mallStoreOrder.items = (reOrderData.value?.orderItems || []).map((item) => ({
            productCode: item.productCode,
            productName: item.productName,
            quantity: item.quantity,
            scale: item.scale,
          }))
        }
      }
      setCommonParams(isPickupCard.value ? buildCommonParams() : {
        depotCode: isReOrder.value ? reOrderData.value?.depotCode : storeData.value.depotCode,
        lat: isReOrder.value ? reOrderData.value?.consignee?.consigneeLat : getAddressInfo.value?.loginLat,
        lon: isReOrder.value ? reOrderData.value?.consignee?.consigneeLon : getAddressInfo.value?.loginLon,
      })
      const res = await createSettlementOrder(params, { commonParams: commonParams.value })
      const info = {
        composeFlag: res?.composeFlag,
        walletFlag: res?.walletFlag,
        paymentWay: res?.paymentWay,
        otherPayAmount: res?.otherPayAmount,
        walletPayAmount: res?.walletPayAmount,
        payableTotalAmount: res?.payableTotalAmount,
        orderCode: isPickupCard.value ? res?.pickupCardOrderCode : res?.storeOrder?.orderCode,
        orderSummaryCode: res?.orderSummaryCode,
        summaryOrder: true,
        endPayTime: res?.expireTime,
        deliverType: deliveryReq.value.deliverType,
      }
      payInfoData.value = info
      setStorage(PAY_INFO_KEY, info)

      if (res?.composeFlag || form.value.walletFlag) return { need: 'walletPassword', payInfoData: info }
      if (payType.value === 'BEER_CARD') return { need: 'beerCode', payInfoData: info }
      return { need: 'wxPay', payInfoData: info }
    } catch (err) {
      hasClickedPayFlag.value = false
      if (err?.code === BIZ_CODE.CREATE_ORDER_FAIL) {
        showBizModal(err?.message || '创建订单失败', { showCancel: false })
        return
      }
      throw err
    }
  }

  /** 拉起微信支付 */
  const requestWxPay = (payInfo) => new Promise((resolve, reject) => {
    uni.requestPayment({
      provider: 'wxpay',
      timeStamp: payInfo.timeStamp,
      nonceStr: payInfo.nonceStr,
      package: payInfo.package,
      signType: payInfo.signType,
      paySign: payInfo.paySign,
      success: resolve,
      fail: reject,
    })
  })

  /** 支付状态确认 */
  const checkPayStateAction = async () => {
    const info = payInfoData.value || getStorage(PAY_INFO_KEY, {})
    const data = await getSettlementPayState({
      channel: 'WXA',
      orderCode: info.summaryOrder ? info.orderSummaryCode : info.orderCode,
      summaryOrder: info.summaryOrder,
    })
    return !!data?.paid
  }

  /** 订单支付 (微信 / 电子钱包 / 啤酒卡; 提货卡走专用支付) */
  const payOrderAction = async ({ paymentType = 'WECHAT', tradePwd = '' } = {}) => {
    const info = payInfoData.value || getStorage(PAY_INFO_KEY, {})
    if (isPickupCard.value) {
      const payInfo = await createPickupOrderPay({
        pickupCardOrderCode: info.orderCode,
        paymentAmount: info.payableTotalAmount,
      })
      await requestWxPay(payInfo)
      return true
    }
    const params = {
      channel: 'WXA',
      paymentType,
      openid: getOpenId(),
      orderCode: info.summaryOrder ? info.orderSummaryCode : info.orderCode,
      summaryOrder: info.summaryOrder,
    }
    if (tradePwd) params.tradePwd = tradePwd
    const res = await paySettlementOrder(params)
    const payInfo = typeof res?.payInfo === 'string' ? JSON.parse(res.payInfo) : res?.payInfo
    if (payInfo) await requestWxPay(payInfo)
    return checkPayStateAction()
  }

  /** 组合支付微信部分 */
  const payComposeWxAction = async () => {
    const info = payInfoData.value || getStorage(PAY_INFO_KEY, {})
    const res = await paySettlementOrderV3({
      channel: 'WXA',
      paymentType: 'WECHAT',
      openid: getOpenId(),
      orderCode: info.summaryOrder ? info.orderSummaryCode : info.orderCode,
      summaryOrder: info.summaryOrder,
      payInAmount: info.otherPayAmount,
    })
    const payInfo = typeof res?.payInfo === 'string' ? JSON.parse(res.payInfo) : res?.payInfo
    if (payInfo) await requestWxPay(payInfo)
    return checkPayStateAction()
  }

  /** 组合支付: 验证钱包密码后跳收银台 */
  const verifyWalletPasswordAction = async (password) => {
    const info = payInfoData.value || getStorage(PAY_INFO_KEY, {})
    await verifyConsumePassword({
      channel: 'WXA',
      userToken: userStore.memberId,
      passwordForPay: password,
    })
    setStorage(PAY_INFO_KEY, info)
    return info
  }

  /** 发送啤酒卡短信验证码 */
  const sendBeerCardSmsAction = async () =>
    sendBeerCardChangePwdSms({ mobile: userStore.userInfo?.mobile })

  /** 支付完成/取消统一清理 */
  const finishPay = (paid) => {
    hasClickedPayFlag.value = false
    removeStorage(PAY_INFO_KEY)
    if (!paid) {
      toast('您取消了本笔订单支付！')
      uni.switchTab({ url: '/pages/order/index' })
      return
    }
    toast('支付成功')
    if (isPickupCard.value) {
      const info = payInfoData.value || {}
      uni.redirectTo({
        url: `/pages-sub/pickupCard/tradeSuccess/index?pickupCardOrderCode=${info.orderCode}&payableTotalAmount=${info.payableTotalAmount}`,
      })
      return
    }
    uni.reLaunch({ url: '/pages/order/index' })
  }

  /** 会员开通下单 (按当前身份分流接口) */
  const purchaseMemberAction = async (result) => {
    const vip = vipType.value
    const params = {
      amount: result.card.discountPrice,
      chargeSource: 'WECHAT',
      channel: 'WXA',
      handler: result.handler,
      vipDuration: result.card.availableTime,
      cardCode: result.card.cardCode,
      openid: getOpenId(),
      couponVoList: result.coupon ? [{
        activityId: result.coupon.activityId,
        couponId: result.coupon.couponId,
        couponName: result.coupon.couponName,
      }] : [],
    }
    const recharge = {
      normal: rechargePlus,
      plus: result.type ? rechargePlus : rechargePlusUpgradeVip,
      vip: rechargeVip,
      svip: rechargeVip,
    }[vip] || rechargeVip
    const res = await recharge(params)
    const payInfo = typeof res?.payInfo === 'string' ? JSON.parse(res.payInfo) : res?.payInfo
    if (payInfo) await requestWxPay(payInfo)
    await userStore.fetchInfo()
    await refreshSettlementAction()
    return true
  }

  return {
    scene, deliverType, cardType, cardItems, isReOrder, reOrderData, locationPermission, storeData,
    settlementData, beercardBalance, hasClickedPayFlag, timeResetKey, timeAutoRefresh,
    form, payType, thirdDelivery, selectThirdDelivery, selectCuXiaoActivity, selectOrderActivity,
    payInfoData, noChoosedAddress, noChoosedDepot, inputFocus,
    getAddressInfo, vipType, deliveryReq, storeOrder, items,
    isPickup, isPickupCard, isThirdTransport, deliveryTabLabel,
    consigneeName, consigneeMobile,
    initialize, setShowDepot, checkPosition, firstSettlementAction, refreshSettlementAction,
    switchDeliveryTypeAction, changeAddressAction, setDeliveryTimeAction, changeThirdDeliveryAction,
    changePromotionAction, changeGiftsAction, changeRaisePriceAction, changeOrderActivityAction,
    changeOrderGiftsAction, changeCouponAction, changeIntegralAction, changePriorityDeliveryAction,
    changePayTypeAction, changeInvtAction, fetchInvoiceTitlesAction, confirmInvoiceAction,
    confirmSpecialPurchaseAction, validateBeforePay, createOrderAction, payOrderAction,
    payComposeWxAction, verifyWalletPasswordAction, sendBeerCardSmsAction, checkPayStateAction,
    finishPay, purchaseMemberAction,
  }
})
