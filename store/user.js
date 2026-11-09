import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getUserInfo as fetchUserInfo, logout as apiLogout, changeMobile, verifyOldMobile, updateUserInfo, genMemberCode, activeCarCoupon, sendSmsCode, sendTtsCode, sendChangeMobileCode, smsCodeLogin, uploadAvatar } from '@/api/user'
import { phoneLogin, bindTel, wechatLogin, getOpenId } from '@/api/auth'
import { getToken, setToken, removeToken, getUserInfo, setUserInfo, removeUserInfo, setHasLogin, getHasLogin, clearAll } from '@/utils/auth'
import { vipType2Short } from '@/utils'
import { setCommonParams } from '@/utils/request'

export const useUserStore = defineStore('user', () => {
  const hasLogin = ref(getHasLogin())
  const token = ref(getToken())
  const userInfo = ref(getUserInfo())

  const isLogin = computed(() => !!token.value)

  const vipType = computed(() => vipType2Short(userInfo.value?.type))

  // memberId / customerId / clientId 从 userInfo 直接取, 不单独持久化
  const memberId = computed(() => userInfo.value?.memberId || '')
  const customerId = computed(() => userInfo.value?.customerId || '')
  const clientId = computed(() => userInfo.value?.clientId || '')

  const setLoginState = ({ token: t, userInfo: info = null }) => {
    token.value = t
    setToken(t)
    hasLogin.value = true
    setHasLogin(true)
    if (info) {
      userInfo.value = info
      setUserInfo(info)
      // memberId / customerId / clientId 已在 info 里, 无需单独持久化
      // 公参从 info 直接拼
      const extraParams = {}
      if (info.memberId) extraParams.memberId = info.memberId
      if (info.clientId) extraParams.clientId = info.clientId
      if (info.customerId) extraParams.customerId = info.customerId
      setCommonParams(extraParams)
    }
    // 登录成功后异步补拉 openid 并缓存(不阻塞主流程)
    fetchAndCacheOpenId()
  }

  // #ifdef MP-WEIXIN
  const fetchAndCacheOpenId = () => {
    uni.login({
      provider: 'weixin',
      success: async (loginRes) => {
        try {
          const data = await wechatLogin({ code: loginRes.code })
          // 旧项目取 data.ext[0].openId, 这里兼容两种结构
          const openid = data?.ext?.[0]?.openId || ''
          if (openid) uni.setStorageSync('openid', openid)
        } catch (err) {
          console.warn('获取 openid 失败:', err)
        }
      },
      fail: () => {},
    })
  }
  // #endif

  const smsLoginAction = async (form) => {
    const data = await smsCodeLogin(form)
    setLoginState({ token: data.userToken, userInfo: data })
    return data
  }

  const wxPhoneLoginAction = async (form) => {
    const data = await phoneLogin(form)
    setLoginState({ token: data.userToken, userInfo: data })
    return data
  }

  const wxBindTelAction = async (form) => {
    const data = await bindTel(form)
    setLoginState({ token: data.userToken, userInfo: data })
    return data
  }

  const wechatLoginAction = async (params) => {
    const data = await wechatLogin(params)
    setLoginState({ token: data.userToken, userInfo: data })
    return data
  }

  const fetchInfo = async () => {
    const data = await fetchUserInfo()
    userInfo.value = data
    setUserInfo(data)
    return data
  }

  const logoutAction = async () => {
    try {
      await apiLogout()
    } catch (_) {}
    clearAll()
    token.value = ''
    userInfo.value = null
    hasLogin.value = false
    uni.removeStorageSync('depotCode')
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
    memberId,
    customerId,
    clientId,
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
