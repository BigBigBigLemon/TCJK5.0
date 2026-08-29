import { get, post } from '@/utils/request'

export function getMemberDynamic() {
  return get('/init/dynamic')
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
