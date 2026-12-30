import { getToken, removeToken, getUserInfo } from './auth'
import md5 from 'md5'

const BASE_URL = import.meta.env.VITE_BASE_URL

// 初始公参: 固定值 + 从 storage 恢复用户维度的 id(冷启动重建)
const savedUserInfo = getUserInfo() || {}
const savedRecommendDepot = uni.getStorageSync('recommendDepotData') || {}
let commonParams = {
  os: 'wxa', osVersion: 12, ver: '4.7.6', userAgent: 'wechat',
  lat: '37.788308',
  lon: '112.56496',
  depotCode: savedRecommendDepot.depotCode || '1161',
  deliveryRange: savedRecommendDepot.deliveryRangeTypeEnum || '',
  ...(savedUserInfo.memberId ? { memberId: savedUserInfo.memberId } : {}),
  ...(savedUserInfo.customerId ? { customerId: savedUserInfo.customerId } : {}),
  ...(savedUserInfo.clientId ? { clientId: savedUserInfo.clientId } : {}),
}

let loadingCount = 0

const showGlobalLoading = () => {
  if (loadingCount === 0) {
    uni.showLoading({ title: '加载中...', mask: true })
  }
  loadingCount++
}

const hideGlobalLoading = () => {
  loadingCount--
  if (loadingCount <= 0) {
    loadingCount = 0
    uni.hideLoading()
  }
}

export const setCommonParams = (params) => {
  commonParams = { ...commonParams, ...params }
}

export const getCommonParams = () => {
  return { ...commonParams }
}

export const encryptPassword = (password) => {
  return md5(password || '')
}

/**
 * 解析最终公参 (request / upload 共用)
 * @param {{ skipCommonParams?: boolean, commonParams?: object }} opts
 */
const resolveCommonParams = (opts = {}) => {
  if (opts.skipCommonParams) return {}
  return opts.commonParams
    ? { ...commonParams, ...opts.commonParams }
    : { ...commonParams }
}

const appendQuery = (url, params) => {
  if (!params || !Object.keys(params).length) return url
  const searchParams = Object.keys(params)
    .filter(key => params[key] !== undefined && params[key] !== null && params[key] !== '')
    .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
    .join('&')
  if (!searchParams) return url
  const separator = url.includes('?') ? '&' : '?'
  return `${url}${separator}${searchParams}`
}

const requestInterceptor = (options) => {
  const { showLoading: showLoadingOpt, data: requestData, method, query: customQuery } = options

  if (showLoadingOpt) {
    showGlobalLoading()
  }

  const finalCommonParams = resolveCommonParams(options)

  const token = getToken()
  if (token) {
    options.header = {
      ...options.header,
      'Authorization': `Bearer ${token}`
    }
  }

  // query 参数（所有 HTTP 方法都支持，用于 POST/PUT 需要 query 但 body 又不同的场景）
  const queryParams = { ...(customQuery || {}), ...finalCommonParams }

  if (method === 'GET' || method === 'DELETE') {
    // 请求数据优先于公参 (请求级参数 > 全局默认值)
    options.url = appendQuery(options.url, { ...queryParams, ...requestData })
    options.data = {}
  } else {
    options.url = appendQuery(options.url, queryParams)
  }

  return options
}

const createBusinessError = (data, fallbackMessage) => {
  const err = new Error(data?.message || fallbackMessage)
  err.code = data?.code
  return err
}

const responseInterceptor = (response, showLoadingOpt) => {
  if (showLoadingOpt) {
    hideGlobalLoading()
  }

  const { statusCode, data } = response

  if (statusCode === 401) {
    removeToken()
    uni.showToast({ title: '登录已过期', icon: 'none' })
    setTimeout(() => {
      uni.reLaunch({ url: '/pages/index/index' })
    }, 1500)
    return Promise.reject(new Error('Unauthorized'))
  }

  if (statusCode !== 200) {
    uni.showToast({
      title: data?.message || `请求失败(${statusCode})`,
      icon: 'none'
    })
    const httpErr = new Error(data?.message || 'Request failed')
    httpErr.code = data?.code
    return Promise.reject(httpErr)
  }

  if (data && data.code !== undefined && data.code !== 0) {
    uni.showToast({
      title: data.message || '操作失败',
      icon: 'none'
    })
    return Promise.reject(createBusinessError(data, 'Business error'))
  }

  return data?.data ?? data
}

const defaultOptions = {
  showLoading: false,
  skipCommonParams: false,
  header: {
    'Content-Type': 'application/json'
  },
  timeout: 30000
}

const request = (options) => {
  const opts = {
    ...defaultOptions,
    ...options,
    header: {
      ...defaultOptions.header,
      ...(options.header || {})
    }
  }

  const showLoadingOpt = opts.showLoading

  const finalOptions = requestInterceptor({
    url: BASE_URL + opts.url,
    method: opts.method || 'GET',
    data: opts.data || {},
    header: opts.header,
    timeout: opts.timeout,
    showLoading: opts.showLoading,
    skipCommonParams: opts.skipCommonParams,
    commonParams: opts.commonParams,
    query: opts.query
  })

  return new Promise((resolve, reject) => {
    uni.request({
      ...finalOptions,
      success: (res) => {
        try {
          resolve(responseInterceptor(res, showLoadingOpt))
        } catch (error) {
          reject(error)
        }
      },
      fail: (err) => {
        if (showLoadingOpt) {
          hideGlobalLoading()
        }
        uni.showToast({ title: '网络异常，请稍后重试', icon: 'none' })
        reject(err)
      }
    })
  })
}

const createMethod = (method) => {
  return (url, data = {}, options = {}) => request({ ...options, url, method, data })
}

export const get = createMethod('GET')
export const post = createMethod('POST')
export const del = createMethod('DELETE')

export const upload = (url, filePath, name = 'file', formData = {}, options = {}) => {
  const { showLoading: showLoadingOpt } = options

  if (showLoadingOpt) {
    showGlobalLoading()
  }

  const finalCommonParams = resolveCommonParams(options)
  const token = getToken()
  const header = token ? { 'Authorization': `Bearer ${token}` } : {}

  let finalUrl = BASE_URL + url
  finalUrl = appendQuery(finalUrl, finalCommonParams)

  return new Promise((resolve, reject) => {
    uni.uploadFile({
      url: finalUrl,
      filePath,
      name,
      header,
      formData,
      timeout: 60000,
      success: (res) => {
        if (showLoadingOpt) hideGlobalLoading()
        try {
          const data = JSON.parse(res.data)
          if (data.code !== undefined && data.code !== 0) {
            uni.showToast({ title: data.message || '上传失败', icon: 'none' })
            reject(createBusinessError(data, 'Business error'))
          } else {
            resolve(data.data ?? data)
          }
        } catch (error) {
          reject(error)
        }
      },
      fail: (err) => {
        if (showLoadingOpt) hideGlobalLoading()
        uni.showToast({ title: '上传失败', icon: 'none' })
        reject(err)
      }
    })
  })
}

export default request
