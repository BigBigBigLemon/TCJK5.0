import { post } from '@/utils/request'

// ====== 啤酒卡 ======
export const registerBeerCard = (data) => post('/beercard/register', data, { showLoading: true })
export const rechargeBeerCard = (data) => post('/beercard/recharge', data, { showLoading: true })
export const getBeerCardBalance = (data) => post('/beercard/getBalance', data)
export const getBeerCardFrozens = (data) => post('/beercard/myFrozens', data)
export const getBeerCardConsumeDetail = (data) => post('/beercard/getConsumeDetail', data)
export const sendBeerCardChangePwdSms = (data) => post('/beercard/sendToMobileUpPwdNew', data)
