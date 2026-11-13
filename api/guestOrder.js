import { get, post } from '@/utils/request'

export const getGuestProtocol = () => get('/guestOrder/getGuestProtocol')
export const agreeGuestProtocol = () => get('/guestOrder/agreeGuestProtocol')
export const confirmGuestOrder = (data) => post('/guestOrder/confirmGuestOrder', data, { showLoading: true })
export const createPickupOrder = (data) => post('/guestOrder/createPickupOrder', data, { showLoading: true })
export const cancelPickupOrder = (data) => post('/guestOrder/cancelPickupOrder', data, { showLoading: true })
export const findGuestDetail = (data) => post('/guestOrder/findByDepotAndProduct', data)
export const firstPickupSettle = (data) => post('/guestOrder/firstPickupOrder', data)
export const settlePickupOrder = (data) => post('/guestOrder/settlePickupOrder', data, { showLoading: true })
export const getDepotAndProduct = (data) => post('/guestOrder/getDepotAndProduct', data)
export const checkDeliveryArea = (data) => post('/guestOrder/isInDeliveryArea', data)
export const getGuestOrderByCode = (data) => post('/guestOrder/queryByGuestOrderCode', data)
export const getGuestOrderList = (data) => post('/guestOrder/queryGuestOrderList', data)
