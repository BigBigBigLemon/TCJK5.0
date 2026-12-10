import { get, post } from '@/utils/request'

// ====================================================================
// 提货卡模块 (pickup) — 5 个
// 来源: 接口文档十三章
// ====================================================================

/** 提货卡订单列表 */
export const getPickupCardOrders = (params) => post('/pickup/findAppPickupCardOrders', params)

/** 提货卡订单详情 */
export const getPickupCardOrderDetail = (params) => get('/pickup/findAppPickupCardOrderDetail', params)

/** 取消提货卡订单 */
export const cancelPickupOrder = (params) => get('/pickup/cancelAppPickupCardOrder', params)

/** 提货卡订单创建App支付 */
export const createPickupOrderPay = (params) => post('/pickup/orderCreateAppPay', params)

/** 提货卡订单支付状态查询 */
export const getPickupOrderPayState = (params) => post('/pickup/orderPickupCardOrderPayState', params)

// ====================================================================
// TODO: 以下接口属于其他模块, 后续迁移到对应 api 文件
//   product → api/product.js
//   coupon  → api/coupon.js
//   order   → api/order.js
//   mallOrder → api/mallOrder.js
// ====================================================================

// ===== product 模块 =====
/** 搜索提货卡商品（分页） */
export const searchPickupPage = (params) => post('/product/searchPickupPage', params)
/** 获取商品详情 */
export const getProductDetail = (params) => post('/product/productDetail', params)
/** 获取关联规格 */
export const getRelevanceProducts = (params) => post('/product/relevanceProducts', params)

// ===== coupon 模块 =====
/** 获取商品关联优惠券 */
export const getCouponsByPro = (params) => post('/coupon/getCouponsByPro', params)

// ===== order 模块 =====
/** 获取商品评价数量 */
export const findEvaluationByProductCode = (params) => post('/order/findEvaluationByProductCodeV2', params)

// ===== mallOrder 模块 (结算, cartModel=PICKUP_CARD) =====
/** 首次结算 */
export const firstSettlement = (params, commonParams) => post('/mallOrder/firstSettlement', params, { commonParams, showLoading: true })
/** 结算刷新 */
export const settlement = (params, commonParams) => post('/mallOrder/settlement', params, { commonParams })
/** 创建订单 */
export const createMallOrder = (params, commonParams) => post('/mallOrder/createOrder', params, { commonParams })
