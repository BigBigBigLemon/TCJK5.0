import { setStorage, getStorage, removeStorage } from './storage'

const TOKEN_KEY = 'token'
const USER_INFO_KEY = 'userInfo'

export const setToken = (token) => {
  return setStorage(TOKEN_KEY, token)
}

export const getToken = () => {
  return getStorage(TOKEN_KEY, '')
}

export const removeToken = () => {
  return removeStorage(TOKEN_KEY)
}

export const setUserInfo = (userInfo) => {
  return setStorage(USER_INFO_KEY, userInfo)
}

export const getUserInfo = () => {
  return getStorage(USER_INFO_KEY, null)
}

export const removeUserInfo = () => {
  return removeStorage(USER_INFO_KEY)
}

export const isLogin = () => {
  return !!getToken()
}

export const logout = () => {
  removeToken()
  removeUserInfo()
}
