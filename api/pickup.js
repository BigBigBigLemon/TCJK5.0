import { get, post } from '@/utils/request'

export const cancelPickupOrder = (params) => get('/pickup/cancelAppPickupCardOrder', params)
