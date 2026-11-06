const PREFIX = 'app_'

export const setStorage = (key, value) => {
  try {
    uni.setStorageSync(PREFIX + key, value)
    return true
  } catch (e) {
    console.error('setStorage error:', e)
    return false
  }
}

export const getStorage = (key, defaultValue = null) => {
  try {
    const value = uni.getStorageSync(PREFIX + key)
    return value || defaultValue
  } catch (e) {
    console.error('getStorage error:', e)
    return defaultValue
  }
}

export const removeStorage = (key) => {
  try {
    uni.removeStorageSync(PREFIX + key)
    return true
  } catch (e) {
    console.error('removeStorage error:', e)
    return false
  }
}
