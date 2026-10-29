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

export function getMemberCardIconInfo() {
  return get('/users/getMemberCardIconInfo')
}

export function activeCarCoupon(data) {
  return post('/users/activeCarCoupon', data, { showLoading: true })
}

export function getAllNotice(data) {
  return post('/users/allnotice', data)
}

export function updateNotice(noticeId, data = {}) {
  return post(`/users/updateNotice?noticeId=${noticeId}`, data)
}

export function getNoticeTitle(data) {
  return post('/users/remaidnoticetitle', data)
}

export function rechargeMember(data) {
  return post('/users/recharge', data, { showLoading: true })
}

export function paidMember(data) {
  return post('/users/paidMember', data, { showLoading: true })
}

export function paidMemberPro(data) {
  return post('/users/paidMemberPro', data, { showLoading: true })
}

export function getPaidMemberAB(params) {
  return get('/users/paidMemberAB', params)
}

export function getPaidOrderInfo(params) {
  return get('/users/paidOrderInfo', params)
}

export function getMemberChangeRecord(data) {
  return post('/users/findMemberALLChangeRecord', data)
}

export function expireVipRefund(data) {
  return post('/users/expireVipRefund', data, { showLoading: true })
}

export function expirePlusRefund(data) {
  return post('/users/expirePlusRefund', data, { showLoading: true })
}

export function logoff(data) {
  return post('/users/logoff', data, { showLoading: true })
}

export function getAllLogOffCodes() {
  return post('/users/allLogOffCodes')
}
