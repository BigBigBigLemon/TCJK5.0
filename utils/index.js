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

/**
 * 商品多档会员价格处理 (提货卡 / 外卖 商品列表共用)
 * 直接修改 product 对象, 注入 showXxx 标记 + 金额兜底
 *
 * 后端 price 字段 (单位: 分):
 *   normalFinalTPrice / plusFinalTPrice / vipFinalTPrice / svipFinalTPrice
 *   normalFinalPrice (划线原价)
 * 后端 show 标记 (布尔):
 *   showMarketPrice / showPlusFinalTPrice / showVipFinalTPrice / showSvipFinalTPrice
 *
 * @param {object} product 商品对象 (会被直接修改)
 * @param {string} vipType 用户会员类型 (from userStore.userInfo.type)
 * @param {object} userInfo 用户信息 (memberSimpleInfoVo)
 */
export const formatProductPrice = (product, vipType, userInfo = {}) => {
  if (!product) return product

  const vip = vipType || 'NORMAL_MEMBER'
  const isLogin = !!userInfo?.userId

  // 1. 价格字段兜底: null/undefined → 0, 确保模板里不会渲染 undefined
  ['normalFinalTPrice', 'plusFinalTPrice', 'vipFinalTPrice', 'svipFinalTPrice', 'normalFinalPrice']
    .forEach((key) => {
      const v = product[key]
      product[key] = (v === null || v === undefined) ? 0 : Number(v)
    })

  // 2. 展示标记: 后端未返回时根据 vipType 兜底推断
  // 当前用户身份对应的档位永远展示
  const SHOW_MAP = {
    PAID_MEMBER:  'showPlusFinalTPrice',
    VIP_MEMBER:   'showVipFinalTPrice',
    FRANCHISEE_MEMBER: 'showVipFinalTPrice',
    SVIP_MEMBER:  'showSvipFinalTPrice',
  }
  // 未登录或普通会员: 默认展示 plus 档 (引导开通)
  if (!isLogin || vip === 'NORMAL_MEMBER') {
    if (product.showPlusFinalTPrice === undefined) {
      product.showPlusFinalTPrice = !!product.plusFinalTPrice
    }
  }

  // 3. 划线原价: 后端未返回时推断 (当前价 < 原价)
  if (product.showMarketPrice === undefined) {
    product.showMarketPrice = product.normalFinalPrice > product.normalFinalTPrice
  }

  return product
}
