import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { merchantLogin, getUserInfo as fetchUserInfo, logout as apiLogout, deleteAccount, changeMobile, verifyOldMobile, updateUserInfo, genMemberCode, activeCarCoupon, sendSmsCode, sendTtsCode, sendChangeMobileCode, smsCodeLogin, uploadAvatar } from '@/api/user'
import { phoneLogin, bindTel, wechatLogin, getOpenId } from '@/api/wxa'
import { getToken, setToken, removeToken, getUserInfo, setUserInfo, removeUserInfo, setHasLogin, getHasLogin, setMemberId, removeMemberId, setClientId, setCustomerId, setVIPInfo, clearAll } from '@/utils/auth'
import { setCommonParams } from '@/utils/request'

export const useUserStore = defineStore('user', () => {
  const hasLogin = ref(getHasLogin())
  const token = ref(getToken())
  const userInfo = ref(getUserInfo())
  const vipType = ref(uni.getStorageSync('vipType') || '')

  const isLogin = computed(() => !!token.value)

  function setLoginState({ token: t, userInfo: info = null }) {
    token.value = t
    setToken(t)
    hasLogin.value = true
    setHasLogin(true)
    if (info) {
      userInfo.value = info
      setUserInfo(info)
      if (info.memberId) setMemberId(info.memberId)
      if (info.clientId) setClientId(info.clientId)
      if (info.customerId) setCustomerId(info.customerId)
      if (info.type) {
        vipType.value = vipType2(info.type)
        uni.setStorageSync('vipType', vipType.value)
      }
    }
    setCommonParams({ token: t })
  }

  async function phoneLoginAction(form) {
    const data = await merchantLogin(form)
    setLoginState({ token: data.access_token || data.token, userInfo: data })
    return data
  }

  async function smsLoginAction(form) {
    const data = await smsCodeLogin(form)
    setLoginState({ token: data.access_token || data.token, userInfo: data })
    return data
  }

  async function wxPhoneLoginAction(form) {
    const data = await phoneLogin(form)
    setLoginState({ token: data.access_token || data.token, userInfo: data })
    return data
  }

  async function wxBindTelAction(form) {
    const data = await bindTel(form)
    setLoginState({ token: data.access_token || data.token, userInfo: data })
    return data
  }

  async function wechatLoginAction(params) {
    const data = await wechatLogin(params)
    setLoginState({ token: data.access_token || data.token, userInfo: data })
    return data
  }

  async function fetchInfo() {
    const data = await fetchUserInfo()
    userInfo.value = data
    setUserInfo(data)
    if (data.type) {
      vipType.value = vipType2(data.type)
      uni.setStorageSync('vipType', vipType.value)
    }
    return data
  }

  async function logoutAction() {
    try {
      await apiLogout()
    } catch (_) {}
    clearAll()
    token.value = ''
    userInfo.value = null
    vipType.value = ''
    hasLogin.value = false
    uni.removeStorageSync('depotCode')
    uni.removeStorageSync('vipType')
  }

  async function deleteAccountAction() {
    await deleteAccount()
    clearAll()
    token.value = ''
    userInfo.value = null
    vipType.value = ''
    hasLogin.value = false
  }

  async function changeMobileAction(data) {
    await changeMobile(data)
    await fetchInfo()
  }

  async function verifyOldMobileAction(data) {
    return verifyOldMobile(data)
  }

  async function updateInfo(data) {
    await updateUserInfo(data)
    await fetchInfo()
  }

  async function genCode() {
    return genMemberCode()
  }

  async function uploadAvatarAction(filePath, formData) {
    const data = await uploadAvatar(filePath, formData)
    return data
  }

  async function sendSms(form) {
    return sendSmsCode(form)
  }

  async function sendTts(form) {
    return sendTtsCode(form)
  }

  async function sendChangeMobileSms(form) {
    return sendChangeMobileCode(form)
  }

  return {
    hasLogin,
    token,
    userInfo,
    vipType,
    isLogin,
    phoneLoginAction,
    smsLoginAction,
    wxPhoneLoginAction,
    wxBindTelAction,
    wechatLoginAction,
    fetchInfo,
    logoutAction,
    deleteAccountAction,
    changeMobileAction,
    verifyOldMobileAction,
    updateInfo,
    genCode,
    uploadAvatarAction,
    sendSms,
    sendTts,
    sendChangeMobileSms
  }
})

function vipType2(type) {
  const map = { 'PLUS': 'plus', 'VIP': 'vip', 'NORMAL': 'normal' }
  return map[type] || ''
}
