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

  async function fetchBalance(data) {
    const res = await getWalletBalance(data)
    balance.value = res
    return res
  }

  async function fetchRechargeAmounts(data) {
    const res = await getRechargeAmount(data)
    rechargeAmounts.value = res || []
    return res
  }

  async function recharge(data) {
    return walletRecharge(data)
  }

  async function fetchFrozens(data) {
    const res = await getWalletFrozens(data)
    frozens.value = res || []
    return res
  }

  async function fetchConsumeDetail(data) {
    const res = await getConsumeDetail(data)
    consumeDetail.value = res || []
    return res
  }

  async function sendSms(data) {
    return sendWalletSms(data)
  }

  async function sendChangePwdSmsAction(data) {
    return sendChangePwdSms(data)
  }

  async function changePassword(data) {
    return changeWalletPassword(data)
  }

  async function register(data) {
    return registerWallet(data)
  }

  async function verifyPassword(data) {
    return verifyConsumePassword(data)
  }

  async function beerCardRegister(data) {
    return registerBeerCard(data)
  }

  async function beerCardRecharge(data) {
    return rechargeBeerCard(data)
  }

  async function fetchBeerCardBalance(data) {
    const res = await getBeerCardBalance(data)
    beerCardBalance.value = res
    return res
  }

  async function fetchBeerCardFrozens(data) {
    const res = await getBeerCardFrozens(data)
    beerCardFrozens.value = res || []
    return res
  }

  async function fetchBeerCardConsumeDetail(data) {
    const res = await getBeerCardConsumeDetail(data)
    beerCardConsumeDetail.value = res || []
    return res
  }

  async function sendBeerCardPwdSms(data) {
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
