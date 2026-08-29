import { post } from '@/utils/request'

export function searchDepot(data) {
  return post('/depot/searchDepotNew', data)
}

export function findNearDepot(data) {
  return post('/depot/findNearDepotBuyNew', data)
}

export function getDepotOrderInfo(data) {
  return post('/depot/orderDepotInfoNew', data)
}
