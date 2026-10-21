<template>
  <!-- KVPlate: 首页最顶部的运营板, banner + 地址栏 + 搜索 + 用户卡 + 入口 + 二级菜单 -->
  <view class="home-kv-plate top-area">
    <!-- 背景 banner - 绝对定位铺满整块 -->
    <image v-if="bannerUrl" class="home-kv-plate__banner" :src="bannerUrl" mode="scaleToFill" />

    <!-- 地址栏 -->
    <view class="header" :style="{ height: menuButtonInfo.menuButtonBottom + 'px' }">
      <view class="address-content">
        <uni-icons type="location-filled" color="#111" size="18" />
        <text class="address">万科公园大道</text>
        <uni-icons type="right" color="#111" size="14" />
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
        <view class="login-btn" @click="handleLogin">立即登录</view>
      </view>
      <view v-else>
        <view class="user-card__row">
          <text class="user-card__hi">Hi</text>
          <text class="user-card__nickname">{{ userStore.userInfo?.nickname || '同城会员' }}</text>
          <view v-if="userStore.vipType" class="user-card__vip-badge"
            :class="'user-card__vip-badge--' + userStore.vipType">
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

    <!-- SecondContents 入口 (4.0 里 10 个一组切片成二维数组用 swiper) -->
    <view v-if="secondContents.length" class="home-kv-plate__second-box">
      <swiper class="home-kv-plate__second-swiper" :autoplay="false" circular v-if="secondPages.length > 1">
        <swiper-item v-for="(page, pi) in secondPages" :key="pi">
          <view class="home-kv-plate__second-page">
            <view v-for="(item, i) in page" :key="i" class="home-kv-plate__second-item" @click="handleJump(item)">
              <image class="home-kv-plate__second-img" :src="item.Pic" mode="scaleToFill" />
              <text class="home-kv-plate__second-title">{{ item.firstTitle }}</text>
            </view>
          </view>
        </swiper-item>
      </swiper>
      <!-- 少于等于 10 项直接平铺 -->
      <view v-else class="home-kv-plate__second-page">
        <view v-for="(item, i) in secondContents" :key="i" class="home-kv-plate__second-item" @click="handleJump(item)">
          <image class="home-kv-plate__second-img" :src="item.Pic" mode="scaleToFill" />
          <text class="home-kv-plate__second-title">{{ item.firstTitle }}</text>
        </view>
      </view>
    </view>

    <!-- MainContents 二级菜单 (外卖配送 / 到店自取 / 附近门店) -->
    <view v-if="mainContents.length" class="home-kv-plate__main-menu">
      <image class="home-kv-plate__main-menu-bg" src="/static/images/other/kv-bg.png" mode="scaleToFill" />
      <view v-for="(item, i) in mainContents" :key="i" class="home-kv-plate__main-item" @click="handleJump(item)">
        <image class="home-kv-plate__main-img" :src="item.Pic" mode="widthFix" />
        <view class="home-kv-plate__main-text">
          <text class="home-kv-plate__main-title homef95">{{ item.firstTitle }}</text>
          <text class="home-kv-plate__main-sub">{{ item.secTitle }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { useUserStore } from '@/store/user'
import { getNavInfo } from '@/utils/nav'

const props = defineProps({ data: { type: Object, default: () => ({}) } })

const menuButtonInfo = getNavInfo()
const userStore = useUserStore()

const bannerUrl = computed(() => props.data?.Contents?.[0]?.Items?.[0]?.Pic || '')
const secondContents = computed(() => props.data?.SecondContents || [])
const mainContents = computed(() => props.data?.MainContents || [])

const vipLabel = computed(() => {
  const map = { normal: '同城会员', plus: 'PLUS会员', vip: 'VIP会员', svip: 'SVIP会员' }
  return map[userStore.vipType] || ''
})

const secondPages = computed(() => {
  const list = secondContents.value
  if (!list.length) return []
  const pages = []
  for (let i = 0; i < list.length; i += 10) {
    pages.push(list.slice(i, i + 10))
  }
  return pages
})

const handleLogin = () => {
  uni.showToast({ title: '跳转到登录页', icon: 'none' })
}

const handleJump = (item) => {
  if (!item?.url && !item?.ActionVal) return
  uni.showToast({ title: '跳转: ' + (item.firstTitle || ''), icon: 'none' })
}
</script>

<style scoped>
.home-kv-plate.top-area {
  position: relative;
  margin: 0 -20rpx;
  padding-left: 20rpx;
  padding-right: 20rpx;
  padding-bottom: 16rpx;
}

.home-kv-plate__banner {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 50%;
  z-index: -1;
}

/* ===== 从 home.css 搬过来的 top-area 相关样式 ===== */
.header {
  display: flex;
  align-items: flex-end;
  justify-content: flex-start;
  margin-bottom: 20rpx;
}

.address-content {
  display: flex;
  align-items: center;
  gap: 8rpx;
  padding-left: 10rpx;
}

.address-content .address {
  font-size: 26rpx;
  font-weight: 700;
}

.searchBox {
  display: flex;
  align-items: center;
  height: 60rpx;
  padding: 0 20rpx;
  margin-bottom: 20rpx;
  gap: 8rpx;
  border-radius: 50rpx;
  background: rgba(255, 255, 255, 0.6);
  box-sizing: border-box;
}

.searchText {
  font-size: 24rpx;
  padding-left: 12rpx;
  color: #999;
}

.section {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 16rpx;
}

.user-card-login {
  height: 80rpx;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
}

.user-card-login .welcome {
  font-size: 28rpx;
  font-weight: 700;
}

.user-card-login .login-btn {
  padding: 16rpx 24rpx;
  color: #fff;
  font-size: 24rpx;
  font-weight: 700;
  line-height: 32rpx;
  border-radius: 32rpx 32rpx 8rpx 32rpx;
  background: #241DC2;
}

/* ===== 搬移结束 ===== */

.home-kv-plate__second-box {
  background: #fff;
  border-radius: 16rpx;
  padding: 16rpx;
}

.home-kv-plate__second-page {
  display: flex;
  flex-wrap: wrap;
}

.home-kv-plate__second-item {
  width: 20%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
  padding: 16rpx 0;
}

.home-kv-plate__second-img {
  width: 72rpx;
  height: 72rpx;
  border-radius: 12rpx;
}

.home-kv-plate__second-title {
  font-size: 22rpx;
  color: #666;
  max-width: 110rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: center;
}

.home-kv-plate__main-menu {
  position: relative;
  display: flex;
  padding: 26rpx 12rpx;
  margin-top: 10rpx;
  border-radius: 16rpx;
  overflow: hidden;
}

.home-kv-plate__main-menu-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
}

.home-kv-plate__main-item {
  display: flex;
  flex-direction: row;
  align-items: space-around;
}

.home-kv-plate__main-img {
  width: 100rpx;
  margin-top: 6rpx;
  margin-right: 16rpx;
}

.home-kv-plate__main-title {
  font-size: 28rpx;
  color: #111;
}

.home-kv-plate__main-sub {
  font-size: 20rpx;
  color: #999;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
