import { post } from '@/utils/request'

export function searchProductByCategory(data) {
  return post('/product/searchAllProductWithBrandByCategory', data)
}

export function searchPickupProduct(data) {
  return post('/product/searchPickupPage', data)
}

export function getProductDetail(data) {
  return post('/product/productDetail', data)
}

export function getRelevanceProducts(data) {
  return post('/product/relevanceProducts', data)
}

export function getRecommendProducts(data) {
  return post('/product/recommendProducts', data)
}

export function getRecommendProductDetail(data) {
  return post('/product/recommendProductDetail', data)
}

export function getSuggestKeyword(data) {
  return post('/product/suggestKeyword', data)
}

export function searchProduct(data) {
  return post('/product/searchProduct', data)
}

export function getProductDetailWithMember(data) {
  return post('/product/productDetailAndMemberCard', data)
}
