import { post } from '@/utils/request'

export const getHomepageData = (data) => post('/homepage/new/index', data)
