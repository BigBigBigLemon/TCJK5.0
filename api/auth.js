import { del } from '@/utils/request'

export function deleteAccount() {
  return del('/auth/delUser', {}, { showLoading: true })
}

// ====== 微信登录 / 手机号绑定 (原 wxa.js) ======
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
