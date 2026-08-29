import { setStorage, getStorage, removeStorage } from './storage'

const TOKEN_KEY = 'token'
const USER_INFO_KEY = 'userInfo'
const VIP_INFO_KEY = 'vipInfo'
const INIT_DATA_KEY = 'initData'
const HAS_LOGIN_KEY = 'hasLogin'
const MEMBER_ID_KEY = 'memberId'
const CUSTOMER_ID_KEY = 'customerId'
const CLIENT_ID_KEY = 'clientId'

export const setToken = (token) => setStorage(TOKEN_KEY, token)
export const getToken = () => getStorage(TOKEN_KEY, '')
export const removeToken = () => removeStorage(TOKEN_KEY)

export const setUserInfo = (userInfo) => setStorage(USER_INFO_KEY, userInfo)
export const getUserInfo = () => getStorage(USER_INFO_KEY, null)
export const removeUserInfo = () => removeStorage(USER_INFO_KEY)

export const setVIPInfo = (vipInfo) => setStorage(VIP_INFO_KEY, vipInfo)
export const getVIPInfo = () => getStorage(VIP_INFO_KEY, null)
export const removeVIPInfo = () => removeStorage(VIP_INFO_KEY)

export const setInitData = (initData) => setStorage(INIT_DATA_KEY, initData)
export const getInitData = () => getStorage(INIT_DATA_KEY, null)
export const removeInitData = () => removeStorage(INIT_DATA_KEY)

export const setHasLogin = (val) => setStorage(HAS_LOGIN_KEY, !!val)
export const getHasLogin = () => getStorage(HAS_LOGIN_KEY, false)

export const setMemberId = (id) => setStorage(MEMBER_ID_KEY, id)
export const getMemberId = () => getStorage(MEMBER_ID_KEY, '')
export const removeMemberId = () => removeStorage(MEMBER_ID_KEY)

export const setCustomerId = (id) => setStorage(CUSTOMER_ID_KEY, id)
export const getCustomerId = () => getStorage(CUSTOMER_ID_KEY, '')

export const setClientId = (id) => setStorage(CLIENT_ID_KEY, id)
export const getClientId = () => getStorage(CLIENT_ID_KEY, '')

export const isLogin = () => !!getToken()

export const clearAll = () => {
  removeToken()
  removeUserInfo()
  removeVIPInfo()
  removeInitData()
  removeMemberId()
  removeStorage(HAS_LOGIN_KEY)
  removeStorage(CUSTOMER_ID_KEY)
  removeStorage(CLIENT_ID_KEY)
}
