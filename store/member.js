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

  const fetchPlusCardInfo = async (data) => {
    const res = await getPlusMemberInfo(data)
    plusCardInfo.value = res || {}
    return res
  }

  const fetchVipCardInfo = async (data) => {
    const res = await getVipMemberInfo(data)
    vipCardInfo.value = res || {}
    return res
  }

  const fetchPlusUpgradeInfo = async (data) => {
    const res = await getPlusUpgradeVipInfo(data)
    plusUpgradeInfo.value = res || {}
    return res
  }

  const recharge = async (data) => {
    const res = await rechargeMember(data)
    return res
  }

  const payVip = async (data) => {
    const res = await paidMember(data)
    return res
  }

  const payUpgrade = async (data) => {
    const res = await paidMemberPro(data)
    return res
  }

  const fetchPaidOrderInfo = async (params) => {
    const data = await getPaidOrderInfo(params)
    paidOrderInfo.value = data || {}
    return data
  }

  const fetchMemberChangeRecord = async (data) => {
    const res = await getMemberChangeRecord(data)
    memberChangeRecords.value = res || []
    return res
  }

  const refundVip = async (data) => {
    return expireVipRefund(data)
  }

  const refundPlus = async (data) => {
    return expirePlusRefund(data)
  }

  const activeCoupon = async (data) => {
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
