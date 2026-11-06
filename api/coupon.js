import { get, post } from '@/utils/request'

// ====== 优惠券 ======
export function getMonthCouponList(data) {
  return post('/coupon/monthCouponStatusList', data)
}

export function receiveMonthCoupon(data) {
  return post('/coupon/mouthCouponSend', data, { showLoading: true })
}

export function sendBirthdayCoupon(data) {
  return post('/coupon/birthdayCouponSend', data)
}

export function receiveCoupon(data) {
  return post('/coupon/receiveCoupon', data, { showLoading: true })
}

export function getCouponsByProduct(data) {
  return post('/coupon/getCouponsByPro', data)
}

export function getCouponInfo(data) {
  return post('/coupon/getCouponInfo', data)
}

export function getMyCouponInfo(data) {
  return post('/coupon/getMyCouponInfo', data)
}

export function bindingCoupon(data) {
  return post('/coupon/bindingCoupon', data, { showLoading: true })
}

export function getMyCouponList(data) {
  return post('/coupon/queryMyCouponListInSta', data)
}

export function getMyThirdCouponList(data) {
  return post('/coupon/queryMyThirdCouponList', data)
}

export function getCouponCategoryList(data) {
  return post('/coupon/queryCategoryList', data)
}

export function getCouponList(data) {
  return post('/coupon/queryCouponListByFront', data)
}

export function getThirdCouponTemplate(data) {
  return post('/coupon/getThirdCouponTemplate', data)
}

export function getThirdCouponShops(data) {
  return post('/coupon/queryThirdCouponShopList', data)
}

// ====== 折扣 (原 discount.js) ======
export function getDiscountStatisticsSummary(params) {
  return get('/discount/findAllDiscountStatisticsByMemberId', params)
}

export function getDiscountStatisticsPage(data) {
  return post('/discount/findAllDiscountStatisticsPage', data)
}

export function getDiscountSummary(params) {
  return get('/discount/findDiscountStatisticsByMemberId', params)
}

export function getDiscountPage(data) {
  return post('/discount/findDiscountStatisticsPage', data)
}
