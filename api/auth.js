import { get, post } from '@/utils/request'

// ====== 微信登录 / 手机号绑定 (原 wxa.js) ======
export const phoneLogin = (data) => post('/wxa/phone-login', data, { showLoading: true })
export const bindTel = (data) => post('/wxa/bind_tel', data, { showLoading: true })
export const wechatLogin = (params) => get('/wxa/login', params)
export const getOpenId = (params) => get('/wxa/getOpenId', params)
