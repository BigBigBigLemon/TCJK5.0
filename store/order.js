import { defineStore } from 'pinia'
import { ref } from 'vue'
import {
  getOrderByCode, getOrderList,
  getPaymentType, getOrderPaymentType,
  payOrderV3, payScanOrderV3, payOrder,
  getPayState, confirmReceipt, cancelOrder, deleteOrder,
  reminderOrder, getCancelReasons, getSupportPayments,
  wechatPay, getPayQrCode,
  saveServiceEvaluation, updateSubscriptionPhone,
  getOrderEvaluation, getEvaluationLabels, submitEvaluation, getProductEvaluation,
  getReturnDetail, getAfterSaleOrder, applyReturn, cancelReturn, addReturnLogistics
} from '@/api/order'
import { firstSettlement, settlement, switchDepot, createMallOrder, promotionFirstSettlement, refreshPromotionSettlement, createPromotionOrder } from '@/api/mallOrder'
import { getPickupOrderList, getPickupOrderDetail, cancelPickupOrder, createPickupPay, getPickupPayState } from '@/api/pickup'

export const useOrderStore = defineStore('order', () => {
  const orderList = ref([])
  const orderDetail = ref({})
  const paymentTypes = ref([])
  const orderPaymentTypes = ref([])
  const payState = ref({})
  const cancelReasons = ref([])
  const supportPayments = ref([])
  const qrCode = ref({})
  const evaluation = ref({})
  const evaluationLabels = ref([])
  const returnDetail = ref({})
  const afterSaleOrder = ref({})
  const pickupOrderList = ref([])
  const pickupOrderDetail = ref({})
  const settlementData = ref({})

  const fetchByCode = async (data) => {
    const res = await getOrderByCode(data)
    orderDetail.value = res || {}
    return res
  }

  const fetchList = async (data) => {
    const res = await getOrderList(data)
    orderList.value = res || []
    return res
  }

  const fetchPaymentType = async (params) => {
    const res = await getPaymentType(params)
    paymentTypes.value = res || []
    return res
  }

  const fetchOrderPaymentType = async (params) => {
    const res = await getOrderPaymentType(params)
    orderPaymentTypes.value = res || []
    return res
  }

  const payV3 = async (data) => {
    return payOrderV3(data)
  }

  const payScanV3 = async (data) => {
    return payScanOrderV3(data)
  }

  const pay = async (data) => {
    return payOrder(data)
  }

  const fetchPayState = async (data) => {
    const res = await getPayState(data)
    payState.value = res || {}
    return res
  }

  const confirm = async (data) => {
    return confirmReceipt(data)
  }

  const cancel = async (data) => {
    return cancelOrder(data)
  }

  const remove = async (params) => {
    return deleteOrder(params)
  }

  const reminder = async (data) => {
    return reminderOrder(data)
  }

  const fetchCancelReasons = async (data) => {
    const res = await getCancelReasons(data)
    cancelReasons.value = res || []
    return res
  }

  const fetchSupportPayments = async (data) => {
    const res = await getSupportPayments(data)
    supportPayments.value = res || []
    return res
  }

  const wechatPayAction = async (data) => {
    return wechatPay(data)
  }

  const fetchQrCode = async (data) => {
    const res = await getPayQrCode(data)
    qrCode.value = res || {}
    return res
  }

  const saveEvaluation = async (data) => {
    return saveServiceEvaluation(data)
  }

  const updatePhone = async (data) => {
    return updateSubscriptionPhone(data)
  }

  const fetchEvaluation = async (params) => {
    const res = await getOrderEvaluation(params)
    evaluation.value = res || {}
    return res
  }

  const fetchEvaluationLabels = async (data) => {
    const res = await getEvaluationLabels(data)
    evaluationLabels.value = res || []
    return res
  }

  const submitEvaluation = async (data) => {
    return submitEvaluation(data)
  }

  const fetchProductEvaluation = async (data) => {
    return getProductEvaluation(data)
  }

  const fetchReturnDetail = async (data) => {
    const res = await getReturnDetail(data)
    returnDetail.value = res || {}
    return res
  }

  const fetchAfterSale = async (data) => {
    const res = await getAfterSaleOrder(data)
    afterSaleOrder.value = res || {}
    return res
  }

  const applyReturn = async (data) => {
    return applyReturn(data)
  }

  const cancelReturnAction = async (data) => {
    return cancelReturn(data)
  }

  const addReturnLogistics = async (data) => {
    return addReturnLogistics(data)
  }

  // 商城结算
  const firstSettle = async (data) => {
    const res = await firstSettlement(data)
    settlementData.value = res || {}
    return res
  }

  const settle = async (data) => {
    const res = await settlement(data)
    settlementData.value = res || {}
    return res
  }

  const switchDepotAction = async (data) => {
    return switchDepot(data)
  }

  const createOrder = async (data) => {
    return createMallOrder(data)
  }

  const promotionFirstSettle = async (data) => {
    const res = await promotionFirstSettlement(data)
    settlementData.value = res || {}
    return res
  }

  const refreshPromotionSettle = async (data) => {
    const res = await refreshPromotionSettlement(data)
    settlementData.value = res || {}
    return res
  }

  const createPromotionOrder = async (data) => {
    return createPromotionOrder(data)
  }

  // 提货卡订单
  const fetchPickupOrderList = async (data) => {
    const res = await getPickupOrderList(data)
    pickupOrderList.value = res || []
    return res
  }

  const fetchPickupOrderDetail = async (params) => {
    const res = await getPickupOrderDetail(params)
    pickupOrderDetail.value = res || {}
    return res
  }

  const cancelPickup = async (params) => {
    return cancelPickupOrder(params)
  }

  const createPickupPay = async (data) => {
    return createPickupPay(data)
  }

  const fetchPickupPayState = async (data) => {
    return getPickupPayState(data)
  }

  return {
    orderList, orderDetail, paymentTypes, orderPaymentTypes,
    payState, cancelReasons, supportPayments, qrCode,
    evaluation, evaluationLabels, returnDetail, afterSaleOrder,
    pickupOrderList, pickupOrderDetail, settlementData,
    fetchByCode, fetchList, fetchPaymentType, fetchOrderPaymentType,
    payV3, payScanV3, pay, fetchPayState,
    confirm, cancel, remove, reminder,
    fetchCancelReasons, fetchSupportPayments,
    wechatPayAction, fetchQrCode,
    saveEvaluation, updatePhone,
    fetchEvaluation, fetchEvaluationLabels, submitEvaluation, fetchProductEvaluation,
    fetchReturnDetail, fetchAfterSale, applyReturn, cancelReturnAction, addReturnLogistics,
    firstSettle, settle, switchDepotAction, createOrder,
    promotionFirstSettle, refreshPromotionSettle, createPromotionOrder,
    fetchPickupOrderList, fetchPickupOrderDetail, cancelPickup,
    createPickupPay, fetchPickupPayState
  }
})
