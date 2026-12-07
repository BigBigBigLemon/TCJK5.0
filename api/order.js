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

// ====== 评价 ======
export const getEvaluationByProduct = (data) => post('/order/findEvaluationByProductCodeV2', data)

// ====== 退货/售后 ======
/** 售后查询订单 (申请前查可退货数据) */
export const queryReturnApply = (data) => post('/order/returnOrder/queryByOrderCode4AfterSale', data)
/** 查询退款详情 (已申请后退单状态 + 进度 + 物流) */
export const queryReturnDetail = (data) => post('/order/returnOrder/queryByOrderCode', data)
/** 申请退款/退货 */
export const applyReturnOrder = (data) => post('/order/returnOrder/applyReturnOrder', data, { showLoading: true })
/** 取消退款申请 */
export const cancelReturnOrder = (data) => post('/order/returnOrder/cancelReturnOrder', data, { showLoading: true })
/** 添加退款物流信息 */
export const addReturnLogistics = (data) => post('/order/returnOrder/addLogisticsInfo', data, { showLoading: true })
