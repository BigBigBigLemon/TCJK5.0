import { post } from '@/utils/request'

// ====== 外卖/商城结算 (mallOrder) ======
// 纯函数: 参数进 → 直接返回请求结果; 状态与交互由 store/settlement.js 承担

/** 首次结算 */
export const getFirstSettlement = (data, opts = {}) =>
  post('/mallOrder/firstSettlement', data, { showLoading: true, ...opts })

/** 结算刷新 */
export const getSettlement = (data, opts = {}) =>
  post('/mallOrder/settlement', data, opts)

/** 切换门店库存校验 */
export const switchSettlementDepot = (data, opts = {}) =>
  post('/mallOrder/switchDepot', data, opts)

/** 创建外卖/商城订单 */
export const createSettlementOrder = (data, opts = {}) =>
  post('/mallOrder/createOrder', data, opts)

// ====== 支付 ======
/** 订单支付 (微信 / 电子钱包 / 啤酒卡) */
export const paySettlementOrder = (data) => post('/order/pay', data)

/** V3 订单支付 (组合支付的微信部分) */
export const paySettlementOrderV3 = (data) => post('/order/v3/pay', data)

/** 订单支付状态查询 */
export const getSettlementPayState = (data) => post('/order/orderPayState', data)

// ====== 发票 ======
/** 历史发票抬头列表 */
export const getInvoiceTitleList = (data = { page: 0, size: 100 }) =>
  post('/users/invoice/memberInvoiceRiseList', data)
