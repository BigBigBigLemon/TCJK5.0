import { get, post } from '@/utils/request'

export function getMemberDynamic(params) {
  return get('/init/dynamic', params)
}

export function initAppByLocation(data) {
  return post('/init/appByLocation', data)
}

export function getBrandStock(params) {
  return get('/init/brandStock', params)
}

export function getMemberEquity() {
  return get('/init/memberEquity')
}

export function getAppInit(data) {
  return post('/init/app', data)
}
