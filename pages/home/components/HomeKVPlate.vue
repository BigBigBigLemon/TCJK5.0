<template>
  <!-- KVPlate: 首页最顶部的运营板, banner + 地址栏 + 搜索 + 用户卡 + 入口 + 二级菜单 -->
  <view class="home-kv-plate top-area">
    <!-- 滚动联动渐显渐隐的 sticky 顶栏 -->
    <view class="MainContents" :style="mainContentsStyle">
      <view class="menuItem" v-for="(item, i) in mainContents" :key="i">
        <image class="menuIcon" :src="item.Pic" mode="widthFix"
          :style="{ marginTop: menuButtonInfo.menuButtonTop + 'px' }"></image>
        <view class="name homef95">{{ item.firstTitle }}</view>
      </view>

    </view>
    <!-- 背景 banner - 绝对定位铺满整块 -->
    <image v-if="bannerUrl" class="home-kv-plate__banner" :src="bannerUrl" mode="scaleToFill" />

    <!-- 地址栏 -->
    <view class="header" :style="{ height: menuButtonInfo.menuButtonBottom + 'px' }">
      <view class="address-content" @click="uni.navigateTo({ url: '/pages-sub/pages_user/address/selectAddress' })">
        <uni-icons type="location-filled" color="#111" size="18" />
        <text class="address">{{ locateStore.currentAddress || '定位中...' }}</text>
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
      <view v-else class="user-card-info">
        <view class="user-card-left">
          <image class="vip-code" :src="`${imgPrefix}wxa4.0/other/vip-code.png`" @click="handleVipCodeClick"
            mode="widthFix"></image>
          <view class="vip-info">
            <text class="vip-nickname">Hi {{ userStore.userInfo.nickName }}</text>
            <view class="vip-type">{{ vipType2Label(userStore.userInfo.type) }}</view>
          </view>
        </view>
        <view class="user-card-right">
          <view class="user-card-right-item">
            <view class="text">优惠劵</view>
            <view class="num nf600">{{ userStore.userInfo.couponQuantity || 0 }}</view>
          </view>
          <view class="border"></view>
          <view class="user-card-right-item">
            <view class="text">余额</view>
            <view class="num nf600">{{ formatMoney(userStore.userInfo.walletBalance) }}</view>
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
    <view v-if="mainContents.length" class="menu">
      <image class="menu-bg" src="/static/images/other/kv-bg.png" mode="scaleToFill" />
      <view v-for="(item, i) in mainContents" :key="i" class="menu-item" @click="handleJump(item)">
        <image class="menu-img" :src="item.Pic" mode="widthFix" />
        <view class="menu-text">
          <text class="menu-title homef95">{{ item.firstTitle }}</text>
          <text class="menu-sub">{{ item.secTitle }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { useUserStore } from '@/store/user'
import { useLocateStore } from '@/store/locate'
import { getNavInfo } from '@/utils/nav'
import { vipType2Label, formatMoney } from '@/utils'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX

const props = defineProps({
  data: { type: Object, default: () => ({}) },
  scrollTop: { type: Number, default: 0 }
})

const menuButtonInfo = getNavInfo()
const userStore = useUserStore()
const locateStore = useLocateStore()

// ====== 滚动联动: 400px 阈值 ======
const THRESHOLD_PX = 400

// .MainContents 的动态样式: scrollTop=0 时 display none, 滚动离开后 opacity 线性渐显
const mainContentsStyle = computed(() => {
  const t = props.scrollTop - 100
  if (t <= 0) return { display: 'none', opacity: 0 }
  const opacity = Math.min(t / THRESHOLD_PX, 1)
  return { display: 'flex', opacity: opacity }
})

const bannerUrl = computed(() => props.data?.Contents?.[0]?.Items?.[0]?.Pic || '')
const secondContents = computed(() => props.data?.SecondContents || [])
const mainContents = computed(() => props.data?.MainContents || [])

const vipLabel = computed(() => vipType2Label(userStore.userInfo?.type))

const secondPages = computed(() => {
  const list = secondContents.value
  if (!list.length) return []
  const pages = []
  for (let i = 0; i < list.length; i += 10) {
    pages.push(list.slice(i, i + 10))
  }
  return pages
})

const emit = defineEmits(['open-login'])

const handleLogin = () => {
  emit('open-login')
}

const handleJump = (item) => {
  if (!item?.url && !item?.ActionVal) return
  uni.showToast({ title: '跳转: ' + (item.firstTitle || ''), icon: 'none' })
}
</script>

<style scoped>
.home-kv-plate.top-area {
  position: relative;
  margin: 0 -30rpx;
  padding-left: 30rpx;
  padding-right: 30rpx;
}

.MainContents {
  background-color: #fff;
  padding: 0 30rpx 20rpx;
  box-shadow: 0 4px 12px -2px rgba(0, 0, 0, 0.1);
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  z-index: 100;
  flex-direction: row;
  gap: 90rpx;
  justify-content: left;
  /* opacity 平滑渐变, display 不参与 transition */
  transition: opacity 0.1s linear;
}

.MainContents .menuItem {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10rpx;
  padding: 8rpx 0;
}

.MainContents .menuItem:last-child {
  border-right: none;
}

.MainContents .menuIcon {
  width: 68rpx;
  height: 68rpx;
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
  font-weight: 800;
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

.user-card-info {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
}

.user-card-left {
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
}

.user-card-left .vip-code {
  width: 64rpx;
  height: 64rpx;
  margin-right: 20rpx;
}

.vip-info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  font-weight: 800;
  font-size: 28rpx;
  line-height: 48rpx;
}

.user-card-right {
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
}

.user-card-right-item {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.user-card-right-item .text {
  font-size: 24rpx;
  color: #111;
}

.border {
  width: 2rpx;
  height: 36rpx;
  background: #F6F6F6;
  margin: 0 24rpx;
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

.menu {
  position: relative;
  display: flex;
  padding: 26rpx 12rpx;
  margin-top: 10rpx;
  overflow: hidden;
}

.menu-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
}

.menu-item {
  display: flex;
  flex-direction: row;
  justify-content: space-around;
}

.menu-img {
  width: 100rpx;
  margin-top: 6rpx;
  margin-right: 16rpx;
}

.menu-title {
  font-size: 28rpx;
  color: #111;
}

.menu-sub {
  font-size: 20rpx;
  color: #999;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
