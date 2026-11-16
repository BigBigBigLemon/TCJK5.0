import { get, post, upload } from '@/utils/request'

export const getUserInfo = () => get('/users/info')
export const logout = () => post('/users/logout')

// mobile + type 放 URL query（与旧项目 E:/miniprogram4.0 保持一致）
export const sendSmsCode = (data) => {
  const { mobile, type, ...rest } = data || {}
  return post('/users/sms/sendSMSByMobile', rest || {}, { query: { mobile, type: type || 'QUICK_LOGIN' } })
}

export const sendTtsCode = (data) => post('/users/sms/sendTTSCodeByMobileToVo', data)
export const sendChangeMobileCode = (data) => post('/users/sms/upBandingMobileSendSmsCode', data)
export const smsCodeLogin = (data) => post('/users/smsCodeLogin', data, { showLoading: true })
export const changeMobile = (data) => post('/users/upBandingMobile', data, { showLoading: true })
export const verifyOldMobile = (data) => post('/users/upBandingMobileValOldMoileSmsCode', data)
export const updateUserInfo = (data) => post('/users/updateinfo', data, { showLoading: true })
export const uploadAvatar = (filePath, formData = {}) =>
  upload('/users/oss/upload', filePath, 'file', formData, { showLoading: true })
export const genMemberCode = () => get('/users/genMemberCode')
export const getMemberCardIconInfo = () => get('/users/getMemberCardIconInfo')
export const activeCarCoupon = (data) => post('/users/activeCarCoupon', data, { showLoading: true })
export const getAllNotice = () => post('/users/allnotice')
export const updateNotice = (noticeId) => post(`/users/updateNotice?noticeId=${noticeId}`)
export const logoff = (data) => post('/users/logoff', data, { showLoading: true })
export const getLogoffReasons = () => post('/users/allLogOffCodes')
