import { post } from '@/utils/request'

export const searchDepot = (data) => post('/depot/searchDepotNew', data)
export const findNearDepot = (data) => post('/depot/findNearDepotBuyNew', data)
export const getDepotOrderInfo = (data) => post('/depot/orderDepotInfoNew', data)
