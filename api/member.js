import { post } from '@/utils/request'

export const getPlusMemberInfo = (data) => post('/memberCard/findMemberCardInfo', data)
export const getVipMemberInfo = (data) => post('/memberCard/findMemberVipCardInfo', data)
export const getPlusUpgradeVipInfo = (data) => post('/memberCard/findMemberVipCardInfoPro', data)
export const rechargePlus = (data) => post('/users/recharge', data)
export const rechargeVip = (data) => post('/users/paidMember', data)
export const rechargePlusUpgradeVip = (data) => post('/users/paidMemberPro', data)
