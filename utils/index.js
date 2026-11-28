export const debounce = (fn, delay = 300) => {
  let timer = null
  return function (...args) {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      fn.apply(this, args)
    }, delay)
  }
}

export const showLoading = (title = '加载中...', mask = true) => {
  uni.showLoading({ title, mask })
}

export const toast = (title, icon = 'none', duration = 2000) => {
  uni.showToast({ title, icon, duration })
}

export const switchTab = (url) => {
  uni.switchTab({ url })
}

/**
 * 金额格式化: 分 → 元, 保留两位小数
 * @param {number|string} fen 金额(单位: 分)
 * @returns {string} 格式化后的元字符串, 如 "1234.56"
 */
export const formatMoney = (fen) => {
  const num = Number(fen) || 0
  return (num / 100).toFixed(2).replace(/\.?0+$/, '')
}

/**
 * 会员类型字典: API type 枚举值 → 简写(CSS class 用)
 */
export const VIP_DICT = {
  NORMAL_MEMBER:      { short: 'normal', label: '同城会员' },
  PAID_MEMBER:        { short: 'plus',   label: 'PLUS会员' },
  VIP_MEMBER:         { short: 'vip',    label: 'VIP会员' },
  FRANCHISEE_MEMBER:  { short: 'fvip',   label: '付费会员' },
  SVIP_MEMBER:        { short: 'svip',   label: 'SVIP会员' },
}

/**
 * 手机号脱敏: 138****1234
 * @param {string} mobile 手机号
 * @returns {string} 脱敏后的手机号, 不足 11 位原样返回
 */
export const hidePhone = (mobile) => {
  if (!mobile) return ''
  if (mobile.length < 11) return mobile
  return mobile.slice(0, 3) + '****' + mobile.slice(-4)
}

// 通用跳转工具（含登录拦截）
export { navigate, consumePendingNav } from './navigator.js'

/**
 * 时间戳 → 格式化日期字符串
 * @param {number} timestamp 毫秒时间戳
 * @param {string} format 格式模板 (占位符: yyyy MM dd hh mm ss)
 * @param {string} defaultValue 为空时的默认值
 * @returns {string}
 */
export const timestampToDate = (timestamp, format = 'yyyy-MM-dd hh:mm', defaultValue = '') => {
  if (!timestamp) return defaultValue
  const date = new Date(Number(timestamp))
  if (isNaN(date.getTime())) return defaultValue
  const pad = (n) => String(n).padStart(2, '0')
  return format
    .replace('yyyy', date.getFullYear())
    .replace('MM', pad(date.getMonth() + 1))
    .replace('dd', pad(date.getDate()))
    .replace('hh', pad(date.getHours()))
    .replace('mm', pad(date.getMinutes()))
    .replace('ss', pad(date.getSeconds()))
}

/**
 * 复制文本到剪贴板
 * @param {string} text
 */
export const copyContent = (text) => {
  uni.setClipboardData({
    data: String(text || ''),
    success: () => toast('复制成功'),
    fail: () => toast('复制失败'),
  })
}

/**
 * 保留两位小数 (给已经是"元"单位的金额字符串/数字补 2 位)
 * @param {number|string} val 金额(元, 已经是小数)
 * @returns {string} 如 "12.30"
 */
export const toDecimal = (val) => {
  const num = Number(val) || 0
  return num.toFixed(2)
}

/**
 * 计算从 startDate 到今天的完整天数
 * @param {string|Date} startDate 起始日期 (如 "2024.01.01" 或 Date 实例)
 * @returns {number} 天数
 */
export const getFullDaysSince = (startDate) => {
  if (!startDate) return 0
  const base = startDate instanceof Date
    ? startDate
    : new Date(String(startDate).replace(/[.\-]/g, '/'))
  if (isNaN(base.getTime())) return 0
  const now = new Date()
  const ms = now.getTime() - base.getTime()
  return Math.max(0, Math.floor(ms / (86400000)))
}
