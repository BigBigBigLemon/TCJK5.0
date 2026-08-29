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

  async function fetchByCode(data) {
    const res = await getOrderByCode(data)
    orderDetail.value = res || {}
    return res
  }

  async function fetchList(data) {
    const res = await getOrderList(data)
    orderList.value = res || []
    return res
  }

  async function fetchPaymentType(params) {
    const res = await getPaymentType(params)
    paymentTypes.value = res || []
    return res
  }

  async function fetchOrderPaymentType(params) {
    const res = await getOrderPaymentType(params)
    orderPaymentTypes.value = res || []
    return res
  }

  async function payV3(data) {
    return payOrderV3(data)
  }

  async function payScanV3(data) {
    return payScanOrderV3(data)
  }

  async function pay(data) {
    return payOrder(data)
  }

  async function fetchPayState(data) {
    const res = await getPayState(data)
    payState.value = res || {}
    return res
  }

  async function confirm(data) {
    return confirmReceipt(data)
  }

  async function cancel(data) {
    return cancelOrder(data)
  }

  async function remove(params) {
    return deleteOrder(params)
  }

  async function reminder(data) {
    return reminderOrder(data)
  }

  async function fetchCancelReasons(data) {
    const res = await getCancelReasons(data)
    cancelReasons.value = res || []
    return res
  }

  async function fetchSupportPayments(data) {
    const res = await getSupportPayments(data)
    supportPayments.value = res || []
    return res
  }

  async function wechatPayAction(data) {
    return wechatPay(data)
  }

  async function fetchQrCode(data) {
    const res = await getPayQrCode(data)
    qrCode.value = res || {}
    return res
  }

  async function saveEvaluation(data) {
    return saveServiceEvaluation(data)
  }

  async function updatePhone(data) {
    return updateSubscriptionPhone(data)
  }

  async function fetchEvaluation(params) {
    const res = await getOrderEvaluation(params)
    evaluation.value = res || {}
    return res
  }

  async function fetchEvaluationLabels(data) {
    const res = await getEvaluationLabels(data)
    evaluationLabels.value = res || []
    return res
  }

  async function submitEvaluation(data) {
    return submitEvaluation(data)
  }

  async function fetchProductEvaluation(data) {
    return getProductEvaluation(data)
  }

  async function fetchReturnDetail(data) {
    const res = await getReturnDetail(data)
    returnDetail.value = res || {}
    return res
  }

  async function fetchAfterSale(data) {
    const res = await getAfterSaleOrder(data)
    afterSaleOrder.value = res || {}
    return res
  }

  async function applyReturn(data) {
    return applyReturn(data)
  }

  async function cancelReturnAction(data) {
    return cancelReturn(data)
  }

  async function addReturnLogistics(data) {
    return addReturnLogistics(data)
  }

  // 商城结算
  async function firstSettle(data) {
    const res = await firstSettlement(data)
    settlementData.value = res || {}
    return res
  }

  async function settle(data) {
    const res = await settlement(data)
    settlementData.value = res || {}
    return res
  }

  async function switchDepotAction(data) {
    return switchDepot(data)
  }

  async function createOrder(data) {
    return createMallOrder(data)
  }

  async function promotionFirstSettle(data) {
    const res = await promotionFirstSettlement(data)
    settlementData.value = res || {}
    return res
  }

  async function refreshPromotionSettle(data) {
    const res = await refreshPromotionSettlement(data)
    settlementData.value = res || {}
    return res
  }

  async function createPromotionOrder(data) {
    return createPromotionOrder(data)
  }

  // 提货卡订单
  async function fetchPickupOrderList(data) {
    const res = await getPickupOrderList(data)
    pickupOrderList.value = res || []
    return res
  }

  async function fetchPickupOrderDetail(params) {
    const res = await getPickupOrderDetail(params)
    pickupOrderDetail.value = res || {}
    return res
  }

  async function cancelPickup(params) {
    return cancelPickupOrder(params)
  }

  async function createPickupPay(data) {
    return createPickupPay(data)
  }

  async function fetchPickupPayState(data) {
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
