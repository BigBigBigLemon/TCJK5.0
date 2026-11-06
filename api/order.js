import { get, post } from '@/utils/request'

// ====== 订单 ======
export function getOrderByCode(data) {
  return post('/order/findByOrderCode', data)
}

export function getOrderList(data) {
  return post('/order/queryOrderListInFront', data)
}

export function getPaymentType(params) {
  return get('/order/v3/findPaymentType', params)
}

export function getOrderPaymentType(params) {
  return get('/order/v3/findOrderPaymentType', params)
}

export function payOrderV3(data) {
  return post('/order/v3/pay', data, { showLoading: true })
}

export function payScanOrderV3(data) {
  return post('/order/v3/orderPay', data, { showLoading: true })
}

export function payOrder(data) {
  return post('/order/pay', data, { showLoading: true })
}

export function getPayState(data) {
  return post('/order/orderPayState', data)
}

export function confirmReceipt(data) {
  return post('/order/confirmReceipt', data, { showLoading: true })
}

export function cancelOrder(data) {
  return post('/order/cancelOrder', data, { showLoading: true })
}

export function deleteOrder(params) {
  return get('/order/deleteOrder', params)
}

export function reminderOrder(data) {
  return post('/order/reminderOrder', data)
}

export function getCancelReasons(data) {
  return post('/order/findCancelOrderCause', data)
}

export function getSupportPayments(data) {
  return post('/order/getSupportPaymentsByOrderCode', data)
}

export function wechatPay(data) {
  return post('/order/wechatPay', data, { showLoading: true })
}

export function getPayQrCode(data) {
  return post('/order/findQrCodeByOrderCode', data)
}

export function saveServiceEvaluation(data) {
  return post('/order/saveDepotServiceEvaluation', data, { showLoading: true })
}

export function updateSubscriptionPhone(data) {
  return post('/order/updateSubscriptionPhoneNoB', data)
}

export function getOrderEvaluation(params) {
  return get('/order/getOrderEvalutionByOrderCode', params)
}

export function getEvaluationLabels(data) {
  return post('/order/findEvaluationLabelList', data)
}

export function submitEvaluation(data) {
  return post('/order/evaluate', data, { showLoading: true })
}

export function getProductEvaluation(data) {
  return post('/order/findEvaluationByProductCodeV2', data)
}

export function getReturnDetail(data) {
  return post('/order/returnOrder/queryByOrderCode', data)
}

export function getAfterSaleOrder(data) {
  return post('/order/returnOrder/queryByOrderCode4AfterSale', data)
}

export function applyReturn(data) {
  return post('/order/returnOrder/applyReturnOrder', data, { showLoading: true })
}

export function cancelReturn(data) {
  return post('/order/returnOrder/cancelReturnOrder', data)
}

export function addReturnLogistics(data) {
  return post('/order/returnOrder/addLogisticsInfo', data, { showLoading: true })
}
