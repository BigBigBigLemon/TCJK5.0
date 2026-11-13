import { post } from '@/utils/request'

// ====== 啤酒卡 ======
export function registerBeerCard(data) {
  return post('/beercard/register', data, { showLoading: true })
}

export function rechargeBeerCard(data) {
  return post('/beercard/recharge', data, { showLoading: true })
}

export function getBeerCardBalance(data) {
  return post('/beercard/getBalance', data)
}

export function getBeerCardFrozens(data) {
  return post('/beercard/myFrozens', data)
}

export function getBeerCardConsumeDetail(data) {
  return post('/beercard/getConsumeDetail', data)
}

export function sendBeerCardChangePwdSms(data) {
  return post('/beercard/sendToMobileUpPwdNew', data)
}
