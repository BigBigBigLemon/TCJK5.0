<template>
  <view class="container">
    <view class="placeholder"></view>
    <!-- 顶部区域 -->
    <view class="top-area">
      <!-- 地址栏 -->
      <view class="header" :style="{ height: menuButtonInfo.bottom + 'px'}">
        <view class="address-content">
          <uni-icons type="location-filled" color="#111" size="18" />
          <text class="address">万科公园大道</text>
          <uni-icons type="right" color="#111" size="18" />
        </view>
      </view>
      <!-- 搜索栏 -->
      <view class="searchBox">
        <uni-icons type="search" color="#111" size="18" />
        <text class="searchText">试试搜索 送礼推荐</text>
      </view>
      <!-- 用户卡片 -->
      <view class="section user-card">
        <view class="user-card-login" v-if="!userStore.isLogin">
          <text class="welcome">欢迎您，请登录</text>
          <view class="login-btn" @tap="handleLogin">立即登录</view>
        </view>
        <view v-else>
          <view class="user-card__row">
            <text class="user-card__hi">Hi</text>
            <text class="user-card__nickname">{{ userStore.userInfo?.nickname || '同城会员' }}</text>
            <view v-if="userStore.vipType" class="user-card__vip-badge" :class="'user-card__vip-badge--' + userStore.vipType">
              {{ vipLabel }}
            </view>
          </view>
          <view class="user-card__stats">
            <view class="user-card__stat">
              <text class="user-card__stat-value">{{ userStore.userInfo?.couponCount || 0 }}</text>
              <text class="user-card__stat-label">优惠券</text>
            </view>
            <view class="user-card__stat">
              <text class="user-card__stat-value">{{ userStore.userInfo?.points || 0 }}</text>
              <text class="user-card__stat-label">积分</text>
            </view>
          </view>
        </view>
      </view>
    </view>
    
    

    <public-dialog />
  </view>
</template>

<script setup>
import { computed, onMounted, onUnmounted } from 'vue'
import { useUserStore } from '@/store/user'
import { getNavInfo } from '@/utils/nav'

const navInfo = getNavInfo()
const menuButtonInfo = wx.getMenuButtonBoundingClientRect()

const userStore = useUserStore()

const vipLabel = computed(() => {
  const map = { normal: '同城会员', plus: 'PLUS会员', vip: 'VIP会员', svip: 'SVIP会员' }
  return map[userStore.vipType] || ''
})

const handleLogin = () => {
  uni.showToast({ title: '跳转到登录页', icon: 'none' })
}

onMounted(() => {})

onUnmounted(() => {})
</script>

<style src="./home.css" scoped></style>
