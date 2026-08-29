import { get, post } from '@/utils/request'

export function getPickupOrderList(data) {
  return post('/pickup/findAppPickupCardOrders', data)
}

export function getPickupOrderDetail(params) {
  return get('/pickup/findAppPickupCardOrderDetail', params)
}

export function cancelPickupOrder(params) {
  return get('/pickup/cancelAppPickupCardOrder', params)
}

export function createPickupPay(data) {
  return post('/pickup/orderCreateAppPay', data, { showLoading: true })
}

export function getPickupPayState(data) {
  return post('/pickup/orderPickupCardOrderPayState', data)
}
