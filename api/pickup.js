import { get, post } from '@/utils/request'

export function cancelPickupOrder(params) {
  return get('/pickup/cancelAppPickupCardOrder', params)
}
