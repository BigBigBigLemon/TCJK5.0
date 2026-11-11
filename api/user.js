import { get, post, upload } from '@/utils/request'

export function getUserInfo() {
  return get('/users/info')
}

export function logout() {
  return post('/users/logout')
}

export function sendSmsCode(data) {
  // mobile + type 放 URL query（与旧项目 E:/miniprogram4.0 保持一致）
  const { mobile, type, ...rest } = data || {}
  return post('/users/sms/sendSMSByMobile', rest || {}, { query: { mobile, type: type || 'QUICK_LOGIN' } })
}

export function sendTtsCode(data) {
  return post('/users/sms/sendTTSCodeByMobileToVo', data)
}

export function sendChangeMobileCode(data) {
  return post('/users/sms/upBandingMobileSendSmsCode', data)
}

export function smsCodeLogin(data) {
  return post('/users/smsCodeLogin', data, { showLoading: true })
}

export function changeMobile(data) {
  return post('/users/upBandingMobile', data, { showLoading: true })
}

export function verifyOldMobile(data) {
  return post('/users/upBandingMobileValOldMoileSmsCode', data)
}

export function updateUserInfo(data) {
  return post('/users/updateinfo', data, { showLoading: true })
}

export function uploadAvatar(filePath, formData = {}) {
  return upload('/users/oss/upload', filePath, 'file', formData, { showLoading: true })
}

export function genMemberCode() {
  return get('/users/genMemberCode')
}

export function activeCarCoupon(data) {
  return post('/users/activeCarCoupon', data, { showLoading: true })
}

export function getAllNotice() {
  return post('/users/allnotice')
}

export function updateNotice(noticeId) {
  return post(`/users/updateNotice?noticeId=${noticeId}`)
}
