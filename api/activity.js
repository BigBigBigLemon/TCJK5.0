import { get, post } from '@/utils/request'

// ====== 预售活动 ======
export function getPresellList(data) {
  return post('/presell/getPresellPromotions', data)
}

export function getPresellDetail(data) {
  return post('/presell/getPresellProduct', data)
}

// ====== 秒杀活动 ======
export function getSeckillList(data) {
  return post('/seckill/list', data)
}

export function getSeckillDetail(data) {
  return post('/seckill/productDetail', data)
}

// ====== 降价拍 ======
export function getCutPriceSaleList(data) {
  return post('/cutPriceSale/list', data)
}

export function getCutPriceSaleDetail(data) {
  return post('/cutPriceSale/detail', data)
}

// ====== 营销二维码 ======
export function getQrCodeActivity(data) {
  return post('/micromarketing/qrCode/getQrCodeDetailList', data)
}

// ====== 邀请活动 (原 invited.js) ======
export function getInvitedActivity(params) {
  return get('/invited/getInvited', params)
}
