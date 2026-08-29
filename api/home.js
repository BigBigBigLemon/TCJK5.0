import { get } from '@/utils/request'

export const getBannerList = () => get('/api/home/banners')

export const getCategoryList = () => get('/api/home/categories')

export const getRecommendList = (params = {}) => get('/api/home/recommends', params)
