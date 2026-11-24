let cached = null

export const getNavInfo = () => {
  if (cached) return cached

  const win = uni.getWindowInfo()
  const statusBarHeight = win.statusBarHeight || 0
  const windowWidth = win.windowWidth
  const windowHeight = win.windowHeight
  const safeAreaInsets = win.safeArea || { top: 0, right: 0, bottom: 0, left: 0, width: 0, height: 0 }
  const safeBottomInset = safeAreaInsets.bottom - safeAreaInsets.height
  const menuButtonInfo = wx.getMenuButtonBoundingClientRect()
  const menuButtonTop = menuButtonInfo.top
  const menuButtonBottom = menuButtonInfo.bottom
  const menuButtonLeft = menuButtonInfo.left
  const menuButtonRight = menuButtonInfo.right
  const menuButtonHeight = menuButtonInfo.height
  const navigationBarHeight = 44
  const navHeight = statusBarHeight + navigationBarHeight

  cached = {
    statusBarHeight,
    navigationBarHeight,
    navHeight,
    menuButtonTop,
    menuButtonBottom,
    menuButtonLeft,
    menuButtonRight,
    menuButtonHeight,
    windowWidth,
    windowHeight,
    safeAreaInsets,
    safeBottomInset,
    scrollHeight(extraTop = 0, extraBottom = 50) {
      return windowHeight - navHeight - extraTop - extraBottom
    },
  }

  return cached
}
