import { post } from '@/utils/request'

export function firstSettlement(data) {
  return post('/mallOrder/firstSettlement', data)
}

export function settlement(data) {
  return post('/mallOrder/settlement', data, { showLoading: true })
}

export function switchDepot(data) {
  return post('/mallOrder/switchDepot', data)
}

export function createMallOrder(data) {
  return post('/mallOrder/createOrder', data, { showLoading: true })
}

export function promotionFirstSettlement(data) {
  return post('/mallOrder/promotionFirstSettlement', data)
}

export function refreshPromotionSettlement(data) {
  return post('/mallOrder/refreshPromotionSettlement', data)
}

export function createPromotionOrder(data) {
  return post('/mallOrder/createPromotionOrder', data, { showLoading: true })
}
