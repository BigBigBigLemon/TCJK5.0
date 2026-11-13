import { get, post } from '@/utils/request'

export const getMemberDynamic = (params) => get('/init/dynamic', params)
export const initAppByLocation = (data) => post('/init/appByLocation', data)
export const getBrandStock = (params) => get('/init/brandStock', params)
export const getMemberEquity = () => get('/init/memberEquity')
export const getAppInit = (data) => post('/init/app', data)
