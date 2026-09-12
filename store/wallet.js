import { defineStore } from 'pinia'
import { ref } from 'vue'
import {
  getWalletBalance, getRechargeAmount, walletRecharge,
  getWalletFrozens, getConsumeDetail,
  sendWalletSms, sendChangePwdSms, changeWalletPassword,
  registerWallet, verifyConsumePassword
} from '@/api/wallet'
import {
  registerBeerCard, rechargeBeerCard, getBeerCardBalance,
  getBeerCardFrozens, getBeerCardConsumeDetail,
  sendBeerCardChangePwdSms
} from '@/api/beercard'

export const useWalletStore = defineStore('wallet', () => {
  const balance = ref(null)
  const rechargeAmounts = ref([])
  const frozens = ref([])
  const consumeDetail = ref([])
  const beerCardBalance = ref(null)
  const beerCardFrozens = ref([])
  const beerCardConsumeDetail = ref([])

  const fetchBalance = async (data) => {
    const res = await getWalletBalance(data)
    balance.value = res
    return res
  }

  const fetchRechargeAmounts = async (data) => {
    const res = await getRechargeAmount(data)
    rechargeAmounts.value = res || []
    return res
  }

  const recharge = async (data) => {
    return walletRecharge(data)
  }

  const fetchFrozens = async (data) => {
    const res = await getWalletFrozens(data)
    frozens.value = res || []
    return res
  }

  const fetchConsumeDetail = async (data) => {
    const res = await getConsumeDetail(data)
    consumeDetail.value = res || []
    return res
  }

  const sendSms = async (data) => {
    return sendWalletSms(data)
  }

  const sendChangePwdSmsAction = async (data) => {
    return sendChangePwdSms(data)
  }

  const changePassword = async (data) => {
    return changeWalletPassword(data)
  }

  const register = async (data) => {
    return registerWallet(data)
  }

  const verifyPassword = async (data) => {
    return verifyConsumePassword(data)
  }

  const beerCardRegister = async (data) => {
    return registerBeerCard(data)
  }

  const beerCardRecharge = async (data) => {
    return rechargeBeerCard(data)
  }

  const fetchBeerCardBalance = async (data) => {
    const res = await getBeerCardBalance(data)
    beerCardBalance.value = res
    return res
  }

  const fetchBeerCardFrozens = async (data) => {
    const res = await getBeerCardFrozens(data)
    beerCardFrozens.value = res || []
    return res
  }

  const fetchBeerCardConsumeDetail = async (data) => {
    const res = await getBeerCardConsumeDetail(data)
    beerCardConsumeDetail.value = res || []
    return res
  }

  const sendBeerCardPwdSms = async (data) => {
    return sendBeerCardChangePwdSms(data)
  }

  return {
    balance, rechargeAmounts, frozens, consumeDetail,
    beerCardBalance, beerCardFrozens, beerCardConsumeDetail,
    fetchBalance, fetchRechargeAmounts, recharge,
    fetchFrozens, fetchConsumeDetail,
    sendSms, sendChangePwdSmsAction, changePassword, register, verifyPassword,
    beerCardRegister, beerCardRecharge,
    fetchBeerCardBalance, fetchBeerCardFrozens, fetchBeerCardConsumeDetail,
    sendBeerCardPwdSms
  }
})
