import { post } from '@/utils/request'
import { encryptPassword } from '@/utils/request'

// ====== 钱包 ======
export function getWalletBalance(data) {
  return post('/wallet/getBalance', data)
}

export function getRechargeAmount(data) {
  return post('/wallet/getRechargeAmount', data)
}

export function walletRecharge(data) {
  return post('/wallet/recharge', data, { showLoading: true })
}

export function getWalletFrozens(data) {
  return post('/wallet/myFrozens', data)
}

export function getConsumeDetail(data) {
  return post('/wallet/getConsumeDetail', data)
}

export function sendWalletSms(data) {
  return post('/wallet/sendToMobile', {}, { query: data })
}

export function sendChangePwdSms(data) {
  return post('/wallet/sendToMobileUpPwd', {}, { query: data })
}

export function changeWalletPassword(data) {
  return post('/wallet/changePassword', data, { showLoading: true })
}

export function registerWallet(data) {
  return post('/wallet/register', data, { showLoading: true })
}

export function verifyConsumePassword({ passwordForPay, ...rest }) {
  return post('/wallet/consumeUserVerification', {
    ...rest,
    passwordForPay: encryptPassword(passwordForPay)
  }, { showLoading: true })
}

// ====== 啤酒卡 (原 beercard.js) ======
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
