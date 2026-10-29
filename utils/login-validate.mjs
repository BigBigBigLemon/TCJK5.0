/**
 * 登录相关纯函数校验工具
 * 独立于 UI / Store / 请求层，便于单元测试
 */

export const PHONE_REGEX = /^1[3-9]\d{9}$/
export const CODE_MIN_LEN = 4
export const CHANNEL_CODE = 'WXA'
export const COUNTDOWN_SECONDS = 60

export const isValidPhone = (phone) => {
  if (typeof phone !== 'string') return false
  return PHONE_REGEX.test(phone)
}

export const sanitizePhone = (phone) => {
  if (phone === undefined || phone === null) return ''
  return String(phone).replace(/\D/g, '').slice(0, 11)
}

export const isValidCode = (code, minLen = CODE_MIN_LEN) => {
  if (typeof code !== 'string') return false
  if (code.length < minLen) return false
  if (code.length > 6) return false
  return /^\d+$/.test(code)
}

export const canLogin = ({ phone, code, agreed = true, loading = false }) => {
  if (loading) return false
  if (agreed === false) return false
  return isValidPhone(phone) && isValidCode(code)
}

export const canSendCode = ({ phone, countdown, agreed = true, loading = false }) => {
  if (loading) return false
  if (isValidPhone(phone) === false) return false
  if (countdown > 0) return false
  return true
}

export const formatCountdown = (seconds) => {
  if (seconds <= 0) return '获取验证码'
  return `${seconds}s后重新发送`
}
