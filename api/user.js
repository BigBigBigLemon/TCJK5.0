import { get, post } from '@/utils/request'

export const login = (data) => post('/api/user/login', data)

export const logout = () => post('/api/user/logout')

export const getUserInfo = () => get('/api/user/info')

export const updateUserInfo = (data) => post('/api/user/update', data)

export const sendSmsCode = (phone) => post('/api/user/send-code', { phone })

export const register = (data) => post('/api/user/register', data)
