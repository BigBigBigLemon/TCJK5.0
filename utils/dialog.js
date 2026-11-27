import { reactive } from 'vue'

export const state = reactive({
  show: false,
  title: '',
  content: '',
  icon: '',
  buttons: [],
  onMask: true,
  showClose: false,
  onClose: null,
})

export const dialog = {
  show(options = {}) {
    state.title = options.title || ''
    state.content = options.content || ''
    state.icon = options.icon || ''
    state.buttons = options.buttons || [{ text: '确定' }]
    state.onMask = options.onMask !== false
    state.showClose = !!options.showClose
    state.onClose = options.onClose || null
    state.show = true

    // Promise 化：点击按钮后 resolve
    return new Promise((resolve) => {
      const originalButtons = state.buttons
      state.buttons = originalButtons.map((btn) => ({
        ...btn,
        onClick: () => {
          const ret = btn.onClick?.()
          if (ret !== false) {
            state.show = false
            resolve(btn.action ?? btn.text)
          }
          return ret
        }
      }))
    })
  },

  hide() {
    state.show = false
  },

  confirm(content, title = '提示') {
    return dialog.show({
      title,
      content,
      buttons: [
        { text: '取消', plain: true, action: 'cancel' },
        { text: '确定', action: 'confirm' }
      ]
    })
  },

  alert(content, title = '提示') {
    return dialog.show({
      title,
      content,
      buttons: [{ text: '确定', action: 'confirm' }]
    })
  },

  success(content, title = '成功') {
    return dialog.show({
      title,
      content,
      icon: 'success',
      buttons: [{ text: '确定', action: 'confirm' }]
    })
  },

  fail(content, title = '失败') {
    return dialog.show({
      title,
      content,
      icon: 'fail',
      buttons: [{ text: '确定', action: 'confirm' }]
    })
  }
}

export default dialog
