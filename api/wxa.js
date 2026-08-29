import { get, post } from '@/utils/request'

export function phoneLogin(data) {
  return post('/wxa/phone-login', data, { showLoading: true })
}

export function bindTel(data) {
  return post('/wxa/bind_tel', data, { showLoading: true })
}

export function wechatLogin(params) {
  return get('/wxa/login', params)
}

export function getOpenId(params) {
  return get('/wxa/getOpenId', params)
}
