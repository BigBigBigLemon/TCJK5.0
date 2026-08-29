import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getPlusMemberInfo, getVipMemberInfo, getPlusUpgradeVipInfo } from '@/api/memberCard'
import { rechargeMember, paidMember, paidMemberPro, getPaidMemberAB, getPaidOrderInfo, getMemberChangeRecord, expireVipRefund, expirePlusRefund, activeCarCoupon } from '@/api/user'
import { setVIPInfo, getVIPInfo } from '@/utils/auth'

export const useMemberStore = defineStore('member', () => {
  const plusCardInfo = ref({})
  const vipCardInfo = ref({})
  const plusUpgradeInfo = ref({})
  const memberChangeRecords = ref([])
  const paidOrderInfo = ref({})

  async function fetchPlusCardInfo(data) {
    const res = await getPlusMemberInfo(data)
    plusCardInfo.value = res || {}
    return res
  }

  async function fetchVipCardInfo(data) {
    const res = await getVipMemberInfo(data)
    vipCardInfo.value = res || {}
    return res
  }

  async function fetchPlusUpgradeInfo(data) {
    const res = await getPlusUpgradeVipInfo(data)
    plusUpgradeInfo.value = res || {}
    return res
  }

  async function recharge(data) {
    const res = await rechargeMember(data)
    return res
  }

  async function payVip(data) {
    const res = await paidMember(data)
    return res
  }

  async function payUpgrade(data) {
    const res = await paidMemberPro(data)
    return res
  }

  async function fetchPaidOrderInfo(params) {
    const data = await getPaidOrderInfo(params)
    paidOrderInfo.value = data || {}
    return data
  }

  async function fetchMemberChangeRecord(data) {
    const res = await getMemberChangeRecord(data)
    memberChangeRecords.value = res || []
    return res
  }

  async function refundVip(data) {
    return expireVipRefund(data)
  }

  async function refundPlus(data) {
    return expirePlusRefund(data)
  }

  async function activeCoupon(data) {
    return activeCarCoupon(data)
  }

  return {
    plusCardInfo, vipCardInfo, plusUpgradeInfo,
    memberChangeRecords, paidOrderInfo,
    fetchPlusCardInfo, fetchVipCardInfo, fetchPlusUpgradeInfo,
    recharge, payVip, payUpgrade,
    fetchPaidOrderInfo, fetchMemberChangeRecord,
    refundVip, refundPlus, activeCoupon
  }
})
