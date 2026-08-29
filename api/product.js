import { get, post } from '@/utils/request'

export const getProductList = (params = {}) => get('/api/product/list', params)

export const getProductDetail = (id) => get(`/api/product/detail/${id}`)

export const searchProduct = (params) => get('/api/product/search', params)
