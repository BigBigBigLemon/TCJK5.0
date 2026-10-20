import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getUserInfo as fetchUserInfo, logout as apiLogout, changeMobile, verifyOldMobile, updateUserInfo, genMemberCode, activeCarCoupon, sendSmsCode, sendTtsCode, sendChangeMobileCode, smsCodeLogin, uploadAvatar } from '@/api/user'
import { phoneLogin, bindTel, wechatLogin, getOpenId } from '@/api/wxa'
import { getToken, setToken, removeToken, getUserInfo, setUserInfo, removeUserInfo, setHasLogin, getHasLogin, setMemberId, removeMemberId, setClientId, setCustomerId, setVIPInfo, clearAll } from '@/utils/auth'
import { setCommonParams } from '@/utils/request'

export const useUserStore = defineStore('user', () => {
  const hasLogin = ref(getHasLogin())
  const token = ref(getToken())
  const userInfo = ref(getUserInfo())
  const vipType = ref(uni.getStorageSync('vipType') || '')

  const isLogin = computed(() => !!token.value)

  const setLoginState = ({ token: t, userInfo: info = null }) => {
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

  const smsLoginAction = async (form) => {
    const data = await smsCodeLogin(form)
    setLoginState({ token: data.access_token || data.token, userInfo: data })
    return data
  }

  const wxPhoneLoginAction = async (form) => {
    const data = await phoneLogin(form)
    setLoginState({ token: data.access_token || data.token, userInfo: data })
    return data
  }

  const wxBindTelAction = async (form) => {
    const data = await bindTel(form)
    setLoginState({ token: data.access_token || data.token, userInfo: data })
    return data
  }

  const wechatLoginAction = async (params) => {
    const data = await wechatLogin(params)
    setLoginState({ token: data.access_token || data.token, userInfo: data })
    return data
  }

  const fetchInfo = async () => {
    const data = await fetchUserInfo()
    userInfo.value = data
    setUserInfo(data)
    if (data.type) {
      vipType.value = vipType2(data.type)
      uni.setStorageSync('vipType', vipType.value)
    }
    return data
  }

  const logoutAction = async () => {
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

  const changeMobileAction = async (data) => {
    await changeMobile(data)
    await fetchInfo()
  }

  const verifyOldMobileAction = async (data) => {
    return verifyOldMobile(data)
  }

  const updateInfo = async (data) => {
    await updateUserInfo(data)
    await fetchInfo()
  }

  const genCode = async () => {
    return genMemberCode()
  }

  const uploadAvatarAction = async (filePath, formData) => {
    const data = await uploadAvatar(filePath, formData)
    return data
  }

  const sendSms = async (form) => {
    return sendSmsCode(form)
  }

  const sendTts = async (form) => {
    return sendTtsCode(form)
  }

  const sendChangeMobileSms = async (form) => {
    return sendChangeMobileCode(form)
  }

  return {
    hasLogin,
    token,
    userInfo,
    vipType,
    isLogin,
    smsLoginAction,
    wxPhoneLoginAction,
    wxBindTelAction,
    wechatLoginAction,
    fetchInfo,
    logoutAction,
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

const vipType2 = (type) => {
  const map = { 'PLUS': 'plus', 'VIP': 'vip', 'SVIP': 'svip', 'NORMAL': 'normal' }
  return map[type] || ''
}
