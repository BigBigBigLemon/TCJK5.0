import { get, post } from '@/utils/request'

// ============ 会员权益 ============

/** 查询会员权益 */
export const getMemberEquity = () => get('/init/memberEquity')

/** 领取生日券 */
export const sendBirthdayCoupon = () => post('/coupon/birthdayCouponSend')

// ============ 会员记录 ============

/** 查询会员变更记录列表（分页） */
export const findMemberALLChangeRecord = (data) => post('/users/findMemberALLChangeRecord', data)

// ============ 省钱退差 ============

/** VIP 会员到期退差 */
export const expireVipRefund = () => post('/users/expireVipRefund')

/** PLUS 会员到期退差 */
export const expirePlusRefund = () => post('/users/expirePlusRefund')

// ============ 折扣统计 ============

/** 会员折扣统计-汇总（累计省钱 / 省钱明细顶部图表数据） */
export const findAllDiscountStatisticsByMemberId = (memberType) =>
  get('/discount/findAllDiscountStatisticsByMemberId', { memberType })

/** 折扣统计-汇总（本期省钱） */
export const findDiscountStatisticsByMemberId = () =>
  get('/discount/findDiscountStatisticsByMemberId')

/** 折扣统计-分页列表（本期省钱） */
export const findDiscountStatisticsPage = (data) =>
  post('/discount/findDiscountStatisticsPage', data)

/** 折扣统计-分页列表（累计省钱） */
export const findAllDiscountStatisticsPage = (data) =>
  post('/discount/findAllDiscountStatisticsPage', data)
