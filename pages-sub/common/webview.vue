<template>
  <web-view :src="src"></web-view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

const src = ref('')

onLoad((options) => {
  if (options?.url) {
    src.value = decodeURIComponent(options.url)
  }
})
</script>
