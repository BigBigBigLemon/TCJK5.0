import { get, post } from '@/utils/request'

export const searchProductByCategory = (data) => post('/product/searchAllProductWithBrandByCategory', data)
export const getProductDetail = (data) => post('/product/productDetail', data)
export const getRelevanceProducts = (data) => post('/product/relevanceProducts', data)
export const getRecommendProducts = (data) => post('/product/recommendProducts', data)
export const getRecommendProductDetail = (data) => post('/product/recommendProductDetail', data)
export const getSuggestKeyword = (data) => post('/product/suggestKeyword', data)
export const searchProduct = (data) => post('/product/searchProduct', data)
export const getProductDetailWithMember = (data) => post('/product/productDetailAndMemberCard', data)
