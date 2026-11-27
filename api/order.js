import { get, post } from '@/utils/request'

// ====== 订单 ======
export const getOrderByCode = (data) => post('/order/findByOrderCode', data)
export const getOrderList = (data) => post('/order/queryOrderListInFront', data)
export const getPaymentType = (params) => get('/order/v3/findPaymentType', params)
export const payOrderV3 = (data) => post('/order/v3/pay', data, { showLoading: true })
export const payScanOrderV3 = (data) => post('/order/v3/orderPay', data, { showLoading: true })
export const confirmReceipt = (data) => post('/order/confirmReceipt', data, { showLoading: true })
export const cancelOrder = (data) => post('/order/cancelOrder', data, { showLoading: true })
export const deleteOrder = (params) => get('/order/deleteOrder', params)
export const reminderOrder = (data) => post('/order/reminderOrder', data)
export const updateSubscriptionPhoneNoB = (data) => post('/order/updateSubscriptionPhoneNoB', data)
