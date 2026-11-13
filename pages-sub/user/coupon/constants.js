/**
 * 优惠券模块共享常量 & helpers
 *
 * 旧代码里 couponEnum / btnEnum / formatCouponValue 在 5+ 个文件里复制粘贴，
 * 统一收敛到这里，避免改一处漏 N 处。
 */

/** 自营券 promotionTypeCode → 显示单位 */
export const couponEnum = {
  FACE_VALUE: '￥',   // 面值
  DISCOUNT: '折',     // 折扣
  MONEY_OFF: '￥',    // 满减
  GIFT: '￥',         // 礼品
}

/** 领券中心 / 详情页 领取按钮状态枚举 */
export const btnEnum = {
  NO_BEGIN:    { name: '未开始',   text: '该券未到领取时间' },
  NORMAL:      { name: '去领取',   text: '' },
  OVER:        { name: '已领完',   text: '该券已抢完' },
  EXPIRED:     { name: '已过期',   text: '该劵已过期' },
  CANCEL:      { name: '活动已取消', text: '' },
  UPPER_LIMIT: { name: '已领取',   text: '您已领取了该优惠券，不能贪心哦' },
  DISCREPANCY: { name: '不符合',   text: '不符合活动条件' },
}

/** 自营券「我的优惠券」页面查询状态 — WAITTING_USE/ALREADY_USE/ALREADY_EXPIRE/WAITTING_RETURN */
export const SELF_VALID_STATUS = 'WAITTING_USE'
export const SELF_INVALID_MAP = [
  { key: 'ALREADY_USE',    label: '已使用' },
  { key: 'ALREADY_EXPIRE', label: '已过期' },
]

/** 三方券 lifecycleType — 可用 RECEIVE / 已核销 USE / 已过期 EXPIRE / 已作废 CANCEL */
export const THIRD_VALID_STATUS = 'RECEIVE'
export const THIRD_INVALID_MAP = [
  { key: 'USE',    label: '已使用' },
  { key: 'EXPIRE', label: '已过期' },
  { key: 'CANCEL', label: '已作废' },
]

/**
 * 自营券数值格式化:
 *   DISCOUNT → faceValue * 10 (后端存 850 → 8.5折)
 *   其它     → faceValue / 100 (后端存分 → 元)
 */
export const formatCouponValue = (item) => {
  if (!item) return ''
  if (item.promotionTypeCode === 'DISCOUNT') return item.faceValue * 10
  return item.faceValue / 100
}

/** 券数值的单位后缀 */
export const formatCouponUnit = (item) => {
  if (!item) return ''
  return couponEnum[item.promotionTypeCode] || ''
}
