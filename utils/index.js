export const debounce = (fn, delay = 300) => {
  let timer = null
  return function (...args) {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      fn.apply(this, args)
    }, delay)
  }
}

export const throttle = (fn, delay = 300) => {
  let last = 0
  return function (...args) {
    const now = Date.now()
    if (now - last >= delay) {
      last = now
      fn.apply(this, args)
    }
  }
}

export const formatDate = (date, format = 'YYYY-MM-DD HH:mm:ss') => {
  if (!date) return ''
  const d = new Date(date)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hour = String(d.getHours()).padStart(2, '0')
  const minute = String(d.getMinutes()).padStart(2, '0')
  const second = String(d.getSeconds()).padStart(2, '0')

  return format
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hour)
    .replace('mm', minute)
    .replace('ss', second)
}

export const parseQuery = (url) => {
  const query = {}
  const hash = url.split('?')[1]
  if (hash) {
    hash.split('&').forEach(item => {
      const [key, value] = item.split('=')
      query[decodeURIComponent(key)] = decodeURIComponent(value || '')
    })
  }
  return query
}

export const buildQuery = (params = {}) => {
  const entries = Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
  if (!entries.length) return ''
  return '?' + entries.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&')
}

export const showLoading = (title = '加载中...', mask = true) => {
  uni.showLoading({ title, mask })
}

export const hideLoading = () => {
  uni.hideLoading()
}

export const toast = (title, icon = 'none', duration = 2000) => {
  uni.showToast({ title, icon, duration })
}

export const navigateTo = (url, params = {}) => {
  const query = buildQuery(params)
  uni.navigateTo({ url: url + query })
}

export const redirectTo = (url, params = {}) => {
  const query = buildQuery(params)
  uni.redirectTo({ url: url + query })
}

export const switchTab = (url) => {
  uni.switchTab({ url })
}

export const reLaunch = (url, params = {}) => {
  const query = buildQuery(params)
  uni.reLaunch({ url: url + query })
}
