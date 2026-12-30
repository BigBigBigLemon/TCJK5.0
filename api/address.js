import { get, post } from '@/utils/request'

// ====== 地址 ======
export const getAllAddress = () => get('/users/address/new/getAllAddress')
export const saveOrUpdateAddress = (data) => post('/users/address/new/saveOrUpdate', data, { showLoading: true })
export const deleteAddress = (data) => post('/users/address/new/delAddress', data, { showLoading: true })
export const getUserNearAddress = (params) => post('/users/address/new/getUserNearAddress', params)
export const getAllAddressGuest = (data) => post('/users/address/new/getAllAddressGuest', data)
export const getAllLabels = () => get('/users/address/new/allLabels')
export const updateOrSaveLabel = (data) => post('/users/address/new/updateOrSaveLabel', data, { showLoading: true })
export const deleteLabel = (data) => post('/users/address/new/delLabel', data)

// ====== 地理编码 (原 geo.js) ======
export const decodeGeo = (data) => post('/geo/decode', data)
export const findAllProvince = () => get('/geo/findAllProvince')
export const findCitiesByProvince = (provinceId) => get('/geo/findCitiesByProvinceId', { provinceId })
