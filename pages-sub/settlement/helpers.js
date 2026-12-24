import { VIP_DICT, formatMoney } from '@/utils'

export const DEFAULT_LAT = 37.788308
export const DEFAULT_LON = 112.56496
export const ADDRESS_SEP = '&&'
export const NO_USE_ID = -1
export const WEEK_DAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

/** 空对象判断 */
export const isEmptyObject = (val) => !val || typeof val !== 'object' || Object.keys(val).length === 0

/** 地址 && 前段: 省市区街道社区 + 后段: 小区门牌号 → 完整展示 */
export const formatAddressFull = (address) => String(address || '').replace(ADDRESS_SEP, ' ')

/** 取 && 后段: 详细小区及门牌号 */
export const getAddressDetailPart = (address) => {
  const str = String(address || '')
  const idx = str.indexOf(ADDRESS_SEP)
  return idx === -1 ? str : str.slice(idx + ADDRESS_SEP.length)
}

/** 取 && 前段: 省市区街道社区 */
export const getAddressRegionPart = (address) => {
  const str = String(address || '')
  const idx = str.indexOf(ADDRESS_SEP)
  return idx === -1 ? str : str.slice(0, idx)
}

/** 会员类型枚举 → 简写 (normal / plus / vip / svip) */
export const getVipType = (memberType) => VIP_DICT[memberType]?.short || 'normal'

/** 商品冰镇/常温文案 */
export const formatIceText = (item) => {
  if (!item?.showIce) return ''
  const total = Number(item.quantity) || 0
  const ice = Number(item.iceQuantity) || 0
  if (ice === 0) return '全常温'
  if (ice >= total) return '全冰镇'
  return `冰镇*${ice} 常温*${total - ice}`
}

/** 秒数 → HH:MM:SS */
export const formatCountdown = (seconds) => {
  const s = Math.max(0, Math.floor(Number(seconds) || 0))
  const pad = (n) => String(n).padStart(2, '0')
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`
}

/** 营业时间 HH:mm → 当天分钟数 */
const parseMinutes = (time) => {
  const [h, m] = String(time || '00:00').split(':').map(Number)
  return (Number(h) || 0) * 60 + (Number(m) || 0)
}

/** 分钟数 → HH:mm (支持跨天取模) */
const formatMinutes = (minutes) => {
  const m = ((minutes % 1440) + 1440) % 1440
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}

const ceilHalfHour = (min) => Math.ceil(min / 30) * 30
const floorHalfHour = (min) => Math.floor(min / 30) * 30
const isCrossDay = (start, end) => parseMinutes(end) <= parseMinutes(start)

/** 生成半小时时间段 */
const getHalfHourSlots = (startMinutes, endMinutes, options = {}) => {
  const { includeStart = false, includeEnd = false, text = false } = options
  const first = includeStart ? ceilHalfHour(startMinutes) : ceilHalfHour(startMinutes + 30)
  const last = includeEnd ? floorHalfHour(endMinutes) : floorHalfHour(endMinutes - 30)
  const list = []
  for (let m = first; m <= last; m += 30) list.push(m)
  return text ? list.map((m) => `${formatMinutes(m)}前`) : list
}

/** 生成今天的时间文案列表 */
const buildTodaySlots = (now, startTime, endTime, minutes, noImmediately) => {
  const start = parseMinutes(startTime)
  const end = parseMinutes(endTime)
  const list = []

  if (!isCrossDay(startTime, endTime)) {
    if (now < start) return getHalfHourSlots(start, end, { text: true })
    if (now < end) {
      if (now + minutes >= end) return null
      if (!noImmediately) list.push(`立即送出・约${formatMinutes(now + minutes)}到达`)
      list.push(...getHalfHourSlots(now + minutes, end, { includeStart: true, text: true }))
      return list
    }
    return null
  }

  if (now <= end) {
    if (now + minutes < end) {
      if (!noImmediately) list.push(`立即送出・约${formatMinutes(now + minutes)}到达`)
      list.push(...getHalfHourSlots(now + minutes, end, { includeStart: true, text: true }))
    }
    list.push(...getHalfHourSlots(start, 1440, { text: true }))
    return list
  }
  if (now >= start) {
    if (now + minutes < end + 1440) {
      if (!noImmediately) list.push(`立即送出・约${formatMinutes(now + minutes)}到达`)
      list.push(...getHalfHourSlots(now + minutes, 1440, { includeStart: true, text: true }))
    }
    return list.length ? list : null
  }
  return getHalfHourSlots(start, 1440, { text: true })
}

/** 生成未来日期的时间文案列表 */
const buildFutureSlots = (startTime, endTime) => {
  const start = parseMinutes(startTime)
  const end = parseMinutes(endTime)
  if (!isCrossDay(startTime, endTime)) return getHalfHourSlots(start, end, { text: true })
  return [
    ...getHalfHourSlots(0, end, { includeStart: true, text: true }),
    ...getHalfHourSlots(start, 1440, { text: true }),
  ]
}

/** 由门店营业时间戳生成日期 + 时间段列表 (外送) */
export const buildDeliveryTimeList = (depotRespVo, noImmediately = false) => {
  const begin = Number(depotRespVo?.beginBusinessTs) || 0
  const end = Number(depotRespVo?.endBusinessTs) || 0
  const minutes = Number(depotRespVo?.minutes) || 30
  if (!begin || !end) return []

  const beginDate = new Date(begin)
  const endDate = new Date(end)
  const pad = (n) => String(n).padStart(2, '0')
  const startTime = `${pad(beginDate.getHours())}:${pad(beginDate.getMinutes())}`
  const endTime = `${pad(endDate.getHours())}:${pad(endDate.getMinutes())}`
  const nowDate = new Date()
  const now = nowDate.getHours() * 60 + nowDate.getMinutes()

  const firstSlots = buildTodaySlots(now, startTime, endTime, minutes, noImmediately)
  const dayCount = firstSlots ? 5 : 4
  const startOffset = firstSlots ? 0 : 1
  const result = []

  for (let i = 0; i < dayCount; i++) {
    const offset = startOffset + i
    const d = new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate() + offset)
    const year = d.getFullYear()
    const month = d.getMonth() + 1
    const day = d.getDate()
    const weekday = offset === 0 ? '今天' : offset === 1 ? '明天' : WEEK_DAYS[d.getDay()]
    const texts = offset === 0 ? firstSlots : buildFutureSlots(startTime, endTime)
    const times = (texts || []).map((label) => {
      const instant = label.indexOf('立即送出') === 0
      const hhmm = instant ? label.match(/约(\d{2}:\d{2})到达/)?.[1] : label.slice(0, 5)
      const [hh, mm] = String(hhmm || '00:00').split(':').map(Number)
      return {
        id: instant ? 'instant' : String(new Date(year, month - 1, day, hh, mm).getTime()),
        displayText: label,
        isAppointment: !instant,
        value: hhmm,
        weekday,
        month,
        day,
      }
    })
    result.push({
      id: `${year}-${pad(month)}-${pad(day)}`,
      label: `${weekday}(${pad(month)}-${pad(day)})`,
      year,
      month,
      day,
      weekday,
      times,
    })
  }
  return result
}

/** 自取时间列表: 每天仅一个选项, 为门店关店时刻 (跨天按 23:59) */
export const buildFetchTimeList = (depotRespVo) => {
  const begin = Number(depotRespVo?.beginBusinessTs) || 0
  const end = Number(depotRespVo?.endBusinessTs) || 0
  if (!begin || !end) return []
  const beginDate = new Date(begin)
  const endDate = new Date(end)
  const cross = beginDate.getHours() * 60 + beginDate.getMinutes() > endDate.getHours() * 60 + endDate.getMinutes()
  const hour = cross ? 23 : endDate.getHours()
  const minute = cross ? 59 : endDate.getMinutes()
  const pad = (n) => String(n).padStart(2, '0')
  const now = new Date()
  const list = []

  for (let i = 0; i < 5; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i)
    const year = d.getFullYear()
    const month = d.getMonth() + 1
    const day = d.getDate()
    const weekday = i === 0 ? '今天' : i === 1 ? '明天' : WEEK_DAYS[d.getDay()]
    const timeId = String(new Date(year, month - 1, day, hour, minute).getTime())
    list.push({
      id: `${year}-${pad(month)}-${pad(day)}`,
      label: `${weekday}(${pad(month)}-${pad(day)})`,
      weekday,
      month,
      day,
      times: [{
        id: timeId,
        displayText: `${pad(hour)}:${pad(minute)} (${month}月${day}日) ${pad(hour)}:${pad(minute)}前`,
        isAppointment: true,
        weekday,
        month,
        day,
      }],
    })
  }
  return list
}

/** 营业时间提示文案 */
export const formatBusinessHours = (depotRespVo) => {
  const begin = Number(depotRespVo?.beginBusinessTs) || 0
  const end = Number(depotRespVo?.endBusinessTs) || 0
  if (!begin || !end) return ''
  const b = new Date(begin)
  const e = new Date(end)
  const pad = (n) => String(n).padStart(2, '0')
  const cross = b.getHours() * 60 + b.getMinutes() > e.getHours() * 60 + e.getMinutes()
  return `门店营业时间为 ${pad(b.getHours())}:${pad(b.getMinutes())} - ${cross ? '次日' : ''}${pad(e.getHours())}:${pad(e.getMinutes())}`
}

/** 优惠券面值文案 */
export const formatCouponFace = (coupon) => {
  if (coupon?.promotionTypeCode === 'MONEY_OFF') return `¥${formatMoney(coupon.faceValue)}`
  if (coupon?.promotionTypeCode === 'DISCOUNT') return `${Number(coupon.faceValue) * 10}折`
  return ''
}

/** 发票信息字符串 */
export const buildInvoiceInfoStr = (form) =>
  form?.invoiceTitle ? `商品明细-${form.invoiceTitle}` : ''

/** 列表可用数量 (第 0 项为后端占位 id=-1) */
export const usableCount = (list, idKey = 'id') => {
  const arr = Array.isArray(list) ? list : []
  return Math.max(0, arr.filter((item) => String(item?.[idKey]) !== String(NO_USE_ID)).length)
}
