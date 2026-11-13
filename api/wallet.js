import { post, encryptPassword } from '@/utils/request'

// ====== 钱包 ======
export const getWalletBalance = (data) => post('/wallet/getBalance', data)
export const getRechargeAmount = (data) => post('/wallet/getRechargeAmount', data)
export const walletRecharge = (data) => post('/wallet/recharge', data, { showLoading: true })
export const getWalletFrozens = (data) => post('/wallet/myFrozens', data)
export const getConsumeDetail = (data) => post('/wallet/getConsumeDetail', data)
export const sendWalletSms = (data) => post('/wallet/sendToMobile', {}, { query: data })
export const sendChangePwdSms = (data) => post('/wallet/sendToMobileUpPwd', {}, { query: data })
export const changeWalletPassword = (data) => post('/wallet/changePassword', data, { showLoading: true })
export const registerWallet = (data) => post('/wallet/register', data, { showLoading: true })
export const verifyConsumePassword = ({ passwordForPay, ...rest }) =>
  post('/wallet/consumeUserVerification', {
    ...rest,
    passwordForPay: encryptPassword(passwordForPay),
  }, { showLoading: true })
