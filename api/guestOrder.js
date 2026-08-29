import { get, post } from '@/utils/request'

export function getGuestProtocol() {
  return get('/guestOrder/getGuestProtocol')
}

export function agreeGuestProtocol() {
  return get('/guestOrder/agreeGuestProtocol')
}

export function confirmGuestOrder(data) {
  return post('/guestOrder/confirmGuestOrder', data, { showLoading: true })
}

export function createPickupOrder(data) {
  return post('/guestOrder/createPickupOrder', data, { showLoading: true })
}

export function cancelPickupOrder(data) {
  return post('/guestOrder/cancelPickupOrder', data, { showLoading: true })
}

export function findGuestDetail(data) {
  return post('/guestOrder/findByDepotAndProduct', data)
}

export function firstPickupSettle(data) {
  return post('/guestOrder/firstPickupOrder', data)
}

export function settlePickupOrder(data) {
  return post('/guestOrder/settlePickupOrder', data, { showLoading: true })
}

export function getDepotAndProduct(data) {
  return post('/guestOrder/getDepotAndProduct', data)
}

export function checkDeliveryArea(data) {
  return post('/guestOrder/isInDeliveryArea', data)
}

export function getGuestOrderByCode(data) {
  return post('/guestOrder/queryByGuestOrderCode', data)
}

export function getGuestOrderList(data) {
  return post('/guestOrder/queryGuestOrderList', data)
}
