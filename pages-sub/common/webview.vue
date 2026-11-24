<template>
  <web-view :src="src"></web-view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

// 协议 H5 静态资源基础地址（仅 webview 内部使用）
const AGREEMENT_BASE = 'https://dev-webapp.tcjk.com/agreement/'

const src = ref('')

// 两种入参:
//   agreement — 协议文件名/路径, 自动拼 AGREEMENT_BASE
//   url       — 完整 H5 URL, 直接使用
onLoad((options) => {
  if (options?.url) {
    console.log('url',options, options.url)
    src.value = decodeURIComponent(options.url)
  } else if (options?.agreement) {
    src.value = AGREEMENT_BASE + options.agreement.replace(/^\/+/, '')
    console.log('url',src.value)
  }
})
</script>
