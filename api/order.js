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

export function payOrderV3(data) {
  return post('/order/v3/pay', data, { showLoading: true })
}

export function payScanOrderV3(data) {
  return post('/order/v3/orderPay', data, { showLoading: true })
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
