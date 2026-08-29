import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { login as loginApi, logout as logoutApi, getUserInfo as getUserInfoApi } from '@/api/user'
import { setToken, getToken, removeToken, setUserInfo, getUserInfo, removeUserInfo } from '@/utils/auth'

export const useUserStore = defineStore('user', () => {
  const token = ref(getToken())
  const userInfo = ref(getUserInfo())

  const isLogin = computed(() => !!token.value)
  const nickname = computed(() => userInfo.value?.nickname || '')
  const avatar = computed(() => userInfo.value?.avatar || '')

  async function loginAction(loginForm) {
    const data = await loginApi(loginForm)
    token.value = data.token
    setToken(data.token)
    return data
  }

  async function getUserInfoAction() {
    const data = await getUserInfoApi()
    userInfo.value = data
    setUserInfo(data)
    return data
  }

  async function logoutAction() {
    try {
      await logoutApi()
    } catch (e) {
      console.warn('logout api failed:', e)
    }
    resetState()
  }

  function resetState() {
    token.value = ''
    userInfo.value = null
    removeToken()
    removeUserInfo()
  }

  function setTokenAction(val) {
    token.value = val
    setToken(val)
  }

  return {
    token,
    userInfo,
    isLogin,
    nickname,
    avatar,
    loginAction,
    getUserInfoAction,
    logoutAction,
    resetState,
    setTokenAction
  }
})
