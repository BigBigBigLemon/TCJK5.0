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
import { useUserStore } from './user'
import { useAddressStore } from './address'
import { useDepotStore } from './depot'
import { useLocateStore } from './locate'
import { setCommonParams } from '@/utils/request'
import { getOpenId } from '@/utils/auth'
import { setStorage, getStorage, removeStorage } from '@/utils/storage'
import { toast } from '@/utils'
import {
  DEFAULT_LAT,
  DEFAULT_LON,
  isEmptyObject,
  getAddressDetailPart,
  getVipType,
} from '@/pages-sub/settlement/helpers'

const PAY_INFO_KEY = 'payInfoData'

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
    deliveryReq: {
      deliverType: undefined,
      isAppointment: undefined,
      deliveriesTime: undefined,
      deliveriesTimeSource: undefined,
      expressCode: undefined,
      reserveTime: undefined,
      reserveTimeRight: undefined,
      selectedFetchTime: undefined,
    },
  },
})

export const useSettlementStore = defineStore('settlement', () => {
  const userStore = useUserStore()
  const addressStore = useAddressStore()
  const depotStore = useDepotStore()
  const locateStore = useLocateStore()

  // ===== 路由与场景 =====
  const from = ref('waisong')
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
  const loading = ref(false)
  const hasClickedPayFlag = ref(false)
  const timeResetKey = ref(0)
  const waisongName = ref('配送上门')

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
  const expanded = ref(false)
  const inputFocus = ref(false)

  // ===== 派生状态 =====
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
    const addr = addressStore.currentAddress || {}
    const bm = locateStore.bMapLocation || {}
    return {
      ...addr,
      loginLat: addr.loginLat ?? bm.lat ?? DEFAULT_LAT,
      loginLon: addr.loginLon ?? bm.lng ?? DEFAULT_LON,
    }
  })

  const vipType = computed(() => getVipType(userStore.userInfo?.type))
  const deliveryReq = computed(() => form.value.mallStoreOrder.deliveryReq)
  const storeOrder = computed(() => settlementData.value?.storeOrder || {})
  const items = computed(() => storeOrder.value?.items || [])
  const isThirdTransport = computed(() => deliveryReq.value?.deliverType === 'THRID_TRANSPORT')
  const hasOptionalPurchase = computed(() => (settlementData.value?.optionalPurchaseProducts || []).length > 0)

  /** 收货人展示名 */
  const consigneeName = computed(() =>
    getAddressInfo.value?.consigneeName || userStore.userInfo?.nickName || ''
  )
  /** 收货人手机号 */
  const consigneeMobile = computed(() =>
    getAddressInfo.value?.consigneeMobile || userStore.userInfo?.mobile || ''
  )
  /** 完整地址展示文案 (&& → 空格) */
  const displayAddress = computed(() => String(getAddressInfo.value?.addressName || '').replace('&&', ' '))

  /** 初始化: 解析结构化入参 (navigateWithData) */
  const initialize = async (payload = {}) => {
    from.value = payload.from === 'ziqu' ? 'ziqu' : 'waisong'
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
    setShowDepot(from.value)
    checkPosition()
    await firstSettlementAction()
  }

  /** 同步展示门店 + 公共参数 */
  const setShowDepot = (type) => {
    const chosen = type === 'waisong' ? depotStore.chosenDeliveryDepot : depotStore.chosenPickupDepot
    storeData.value = (!isEmptyObject(chosen) ? chosen : depotStore.recommendDepot) || {}
    commonParams.value = {
      depotCode: storeData.value.depotCode,
      deliveryRange: storeData.value.deliveryRangeTypeEnum,
    }
    setCommonParams(commonParams.value)
  }

  /** 校验地址/门店/定位状态 */
  const checkPosition = () => {
    const addr = getAddressInfo.value || {}
    noChoosedAddress.value =
      ((!locationPermission.value && !!addr.systemDefault) || Number(addr.loginLat) === DEFAULT_LAT)
    noChoosedDepot.value = !locationPermission.value
  }

  /** 首次结算请求参数 */
  const buildFirstParams = () => {
    const params = {
      cartModel: 'MALL',
      orderFlag: '1',
      settleType: 'NOT_SPLIT',
      isBuyNow: isBuyNow.value,
    }
    if (isBuyNow.value) {
      params.mallStoreOrder = {
        depotCode: storeData.value.depotCode,
        items: buyNowParams.value.items || [buyNowParams.value],
      }
    }
    const addr = getAddressInfo.value || {}
    setCommonParams({
      depotCode: storeData.value.depotCode,
      lat: addr.loginLat,
      lon: addr.loginLon,
    })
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
      setCommonParams({
        depotCode: reOrderData.value?.depotCode,
        lat: reOrderData.value?.consignee?.consigneeLat,
        lon: reOrderData.value?.consignee?.consigneeLon,
      })
      form.value.address = getAddressDetailPart(reOrderData.value?.consignee?.consigneeAddress)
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

    // 履约方式与物流列表 (三方物流与同城配送互斥)
    if (from.value === 'ziqu') {
      deliveryReq.value.deliverType = 'USER_TRANSPORT'
    } else if (from.value === 'waisong') {
      const deliveryOptions = data?.storeOrder?.optionalDeliverys || []
      deliveryOptions.forEach((option) => {
        if (option.deliverType === 'THRID_TRANSPORT') {
          deliveryReq.value.deliverType = 'THRID_TRANSPORT'
          thirdDelivery.value = option.thirdDelivery || []
          waisongName.value = '物流配送'
          if (!deliveryReq.value.expressCode) {
            const defaultDelivery = data?.storeOrder?.deliveryRespVo || {}
            selectThirdDelivery.value = defaultDelivery
            deliveryReq.value.expressCode = defaultDelivery.expressCode
          }
        }
        if (option.deliverType === 'STORE_TRANSPORT') {
          deliveryReq.value.deliverType = 'STORE_TRANSPORT'
          deliveryReq.value.deliveriesTimeSource = option.deliveriesTimes
          deliveryReq.value.selectedFetchTime = null
          waisongName.value = '配送上门'
        }
      })
    }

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
    loading.value = true
    try {
      if (from.value === 'waisong' && !getAddressInfo.value?.id && !getAddressInfo.value?.systemDefault) {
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
      const data = await getFirstSettlement(buildFirstParams(), { commonParams: commonParams.value })
      applySettlementData(data)

      // 仅有一个可用活动时自动选中 (第 0 项为后端占位 id=-1)
      const optionalPromotions = storeOrder.value?.optionalPromotions || []
      if (optionalPromotions.length === 2 && isEmptyObject(selectCuXiaoActivity.value)) {
        selectCuXiaoActivity.value = optionalPromotions[1]
        form.value.mallStoreOrder.promotion = optionalPromotions[1]
        await refreshSettlementAction()
      }
    } finally {
      loading.value = false
    }
  }

  /** 结算刷新 (任一影响金额的操作) */
  const refreshSettlementAction = async () => {
    const data = await getSettlement(buildSubmitParams(), { commonParams: commonParams.value })
    applySettlementData(data)
  }

  /** 重新构建 deliveryReq (保留必要时间字段) */
  const resetDeliveryReq = (resetTime = true) => {
    const current = deliveryReq.value || {}
    const preserved = resetTime ? {} : {
      isAppointment: current.isAppointment,
      deliveriesTime: current.deliveriesTime,
      deliveriesTimeSource: current.deliveriesTimeSource,
      reserveTime: current.reserveTime,
      reserveTimeRight: current.reserveTimeRight,
      selectedFetchTime: current.selectedFetchTime,
      expressCode: current.expressCode,
    }
    form.value.mallStoreOrder.deliveryReq = {
      deliverType: undefined,
      isAppointment: undefined,
      deliveriesTime: undefined,
      deliveriesTimeSource: undefined,
      expressCode: undefined,
      reserveTime: undefined,
      reserveTimeRight: undefined,
      selectedFetchTime: undefined,
      ...preserved,
    }
    if (from.value === 'ziqu') {
      deliveryReq.value.deliverType = 'USER_TRANSPORT'
    } else {
      const options = storeOrder.value?.optionalDeliverys || []
      options.forEach((option) => {
        if (option.deliverType === 'THRID_TRANSPORT') {
          deliveryReq.value.deliverType = 'THRID_TRANSPORT'
          thirdDelivery.value = option.thirdDelivery || []
          selectThirdDelivery.value = selectThirdDelivery.value?.expressCode
            ? selectThirdDelivery.value
            : (settlementData.value?.storeOrder?.deliveryRespVo || {})
          deliveryReq.value.expressCode = selectThirdDelivery.value.expressCode
          waisongName.value = '物流配送'
        }
        if (option.deliverType === 'STORE_TRANSPORT') {
          deliveryReq.value.deliverType = 'STORE_TRANSPORT'
          deliveryReq.value.deliveriesTimeSource = option.deliveriesTimes
          waisongName.value = '配送上门'
        }
      })
    }
    if (resetTime) timeResetKey.value++
  }

  /** 切换配送方式 */
  const switchDeliveryTypeAction = async (type) => {
    if (from.value === type || isReOrder.value) return
    if (type === 'waisong') {
      const addr = getAddressInfo.value || {}
      await depotStore.fetchDepotList({ lat: addr.loginLat, lon: addr.loginLon })
    }
    from.value = type
    setShowDepot(type)
    resetDeliveryReq(true)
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
      // 注: request.js 当前不暴露业务错误码, 8713/8714 差异化处理依赖后续请求层扩展
      const itemsPayload = items.value.map((item) => ({
        productCode: item.productCode,
        quantity: item.quantity,
      }))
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
      depotStore.setChosenDelivery(nextDepot)
    }
    setShowDepot(from.value)
    resetDeliveryReq(true)
    checkPosition()
    await firstSettlementAction()
  }

  /** 选择送达 / 自取时间 */
  const setDeliveryTimeAction = async (slot) => {
    const req = deliveryReq.value
    const isInstant = slot?.id === 'instant'
    const timeId = Number(slot?.id)
    const validTime = Number.isFinite(timeId) ? timeId : null

    if (from.value === 'waisong' && req.deliverType === 'STORE_TRANSPORT') {
      if (!isInstant && req.reserveTimeRight === validTime && req.isAppointment === slot?.isAppointment) return
      req.isAppointment = !!slot?.isAppointment
      req.deliveriesTime = req.isAppointment ? null : req.deliveriesTimeSource
      // 立即送出不传无效时间戳 (旧版 TODO-1 修复)
      req.reserveTime = isInstant || validTime === null ? null : validTime - 30 * 60 * 1000
      req.reserveTimeRight = isInstant ? null : validTime
    }
    if (from.value === 'ziqu') {
      if (validTime !== null && req.selectedFetchTime === validTime) return
      req.selectedFetchTime = validTime
    }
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

  /** 选择门店促销赠品 */
  const changeGiftsAction = async (gifts) => {
    form.value.mallStoreOrder.selectedComplimentaryGifts = gifts
    await refreshSettlementAction()
  }

  /** 选择加价换购商品 */
  const changeRaisePriceAction = async (products) => {
    form.value.mallStoreOrder.raisePriceProducts = products
    await refreshSettlementAction()
  }

  /** 选择订单活动 */
  const changeOrderActivityAction = async (activity) => {
    selectOrderActivity.value = activity || {}
    form.value.mallStoreOrder.orderSelectedComplimentaryGifts = []
    await refreshSettlementAction()
  }

  /** 选择订单活动赠品 */
  const changeOrderGiftsAction = async (gifts) => {
    form.value.mallStoreOrder.orderSelectedComplimentaryGifts = gifts
    await refreshSettlementAction()
  }

  /** 选择优惠券 */
  const changeCouponAction = async (coupon) => {
    form.value.mallStoreOrder.coupon = coupon || {}
    await refreshSettlementAction()
  }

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
  const changeInvtAction = async (invt) => {
    form.value.mallStoreOrder.franchiser.invt = invt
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

    if (from.value === 'waisong') {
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
    if (from.value === 'waisong' && noChoosedAddress.value) return { ok: false, action: 'selectAddress' }
    if (from.value === 'ziqu' && noChoosedDepot.value) return { ok: false, action: 'locationTip' }
    if (from.value === 'waisong' && !getAddressInfo.value?.id && !form.value.address) {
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
      setCommonParams({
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
        orderCode: res?.storeOrder?.orderCode,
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

  /** 订单支付 (微信 / 电子钱包 / 啤酒卡) */
  const payOrderAction = async ({ paymentType = 'WECHAT', tradePwd = '' } = {}) => {
    const info = payInfoData.value || getStorage(PAY_INFO_KEY, {})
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
    if (paid) {
      toast('支付成功')
      uni.reLaunch({ url: '/pages/order/index' })
    } else {
      toast('您取消了本笔订单支付！')
      uni.switchTab({ url: '/pages/order/index' })
    }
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
    let res
    if (vip === 'normal') {
      res = await rechargePlus(params)
    } else if (vip === 'plus') {
      res = result.type ? await rechargePlus(params) : await rechargePlusUpgradeVip(params)
    } else {
      res = await rechargeVip(params)
    }
    const payInfo = typeof res?.payInfo === 'string' ? JSON.parse(res.payInfo) : res?.payInfo
    if (payInfo) await requestWxPay(payInfo)
    await userStore.fetchInfo()
    await refreshSettlementAction()
    return true
  }

  return {
    from,
    isBuyNow,
    isReOrder,
    buyNowParams,
    reOrderData,
    reOrderParams,
    locationPermission,
    storeData,
    commonParams,
    settlementData,
    beercardBalance,
    loading,
    hasClickedPayFlag,
    timeResetKey,
    waisongName,
    form,
    payType,
    thirdDelivery,
    selectThirdDelivery,
    selectCuXiaoActivity,
    selectOrderActivity,
    payInfoData,
    noChoosedAddress,
    noChoosedDepot,
    expanded,
    inputFocus,
    getAddressInfo,
    vipType,
    deliveryReq,
    storeOrder,
    items,
    isThirdTransport,
    hasOptionalPurchase,
    consigneeName,
    consigneeMobile,
    displayAddress,
    initialize,
    setShowDepot,
    checkPosition,
    firstSettlementAction,
    refreshSettlementAction,
    resetDeliveryReq,
    switchDeliveryTypeAction,
    changeAddressAction,
    setDeliveryTimeAction,
    changeThirdDeliveryAction,
    changePromotionAction,
    changeGiftsAction,
    changeRaisePriceAction,
    changeOrderActivityAction,
    changeOrderGiftsAction,
    changeCouponAction,
    changeIntegralAction,
    changePriorityDeliveryAction,
    changePayTypeAction,
    changeInvtAction,
    fetchInvoiceTitlesAction,
    confirmInvoiceAction,
    confirmSpecialPurchaseAction,
    buildSubmitParams,
    validateBeforePay,
    createOrderAction,
    payOrderAction,
    payComposeWxAction,
    verifyWalletPasswordAction,
    sendBeerCardSmsAction,
    checkPayStateAction,
    finishPay,
    purchaseMemberAction,
  }
})
