import { get, post } from '@/utils/request'

export const searchProductByCategory = (data, options) => post('/product/searchAllProductWithBrandByCategory', data, options)
export const getProductDetail = (data, options) => post('/product/productDetail', data, options)
export const getRelevanceProducts = (data, options) => post('/product/relevanceProducts', data, options)
export const getRecommendProducts = (data, options) => post('/product/recommendProducts', data, options)
export const getRecommendProductDetail = (data, options) => post('/product/recommendProductDetail', data, options)
export const getSuggestKeyword = (data, options) => post('/product/suggestKeyword', data, options)
export const searchProduct = (data, options) => post('/product/searchProduct', data, options)
export const getProductDetailWithMember = (data, options) => post('/product/productDetailAndMemberCard', data, options)
