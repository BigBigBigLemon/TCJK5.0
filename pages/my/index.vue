<template>
  <view class="container">
    <view class="user-card" @click="handleLogin">
      <view class="avatar">
        <image v-if="userStore.isLogin" :src="userStore.avatar || defaultAvatar" mode="aspectFill" />
        <uni-icons v-else type="person" size="48" color="#999" />
      </view>
      <view class="user-info">
        <text class="nickname">{{ userStore.isLogin ? (userStore.nickname || '同城酒库用户') : '点击登录' }}</text>
        <text class="desc" v-if="userStore.isLogin">ID: 100086</text>
      </view>
      <uni-icons type="right" size="16" color="#ccc" />
    </view>

    <view class="menu-list" @click="showContainer = true">
      <view class="menu-item" v-for="item in menuList" :key="item.key">
        <view class="menu-left">
          <uni-icons :type="item.icon" size="20" :color="item.color" />
          <text>{{ item.text }}</text>
        </view>
        <uni-icons type="right" size="16" color="#ccc" />
      </view>
    </view>

    <page-container :show="showContainer">123</page-container>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()
const defaultAvatar = '/static/logo.png'

// 控制页面容器是否显示
const showContainer = ref(false)



const menuList = [
  { key: 'address', icon: 'location', color: '#1890ff', text: '收货地址' },
  { key: 'favorite', icon: 'heart', color: '#ff4d4f', text: '我的收藏' },
  { key: 'history', icon: 'clock', color: '#722ed1', text: '浏览记录' },
  { key: 'service', icon: 'headphone', color: '#52c41a', text: '联系客服' },
  { key: 'about', icon: 'info', color: '#faad14', text: '关于我们' }
]

const handleLogin = () => {
  if (!userStore.isLogin) {
    uni.showToast({ title: '跳转到登录页', icon: 'none' })
  }
}
</script>

<style src="./style.css" scoped></style>
