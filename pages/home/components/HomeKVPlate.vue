<template>
  <!-- KVPlate: 首页最顶部的运营板, banner + 地址栏 + 搜索 + 用户卡 + 入口 + 二级菜单 -->
  <view class="home-kv-plate">
    <!-- 滚动联动渐显渐隐的 sticky 顶栏 -->
    <view class="MainContents fixed top-0 left-0 w-full z-100 bg-card shadow-md flex" :style="mainContentsStyle">
      <view class="menuItem flex-col gap-menuItem py-2" v-for="(item, i) in mainContents" :key="i"
        @click="handleJump(item)">
        <image class="menuIcon" :src="item.Pic" mode="widthFix"
          :style="{ marginTop: menuButtonInfo.menuButtonTop + 'px' }"></image>
        <view class="name home-font text-color-primary">{{ item.firstTitle }}</view>
      </view>
    </view>
    <!-- 背景 banner - 绝对定位铺满整块 -->
    <image v-if="bannerUrl" class="home-kv-plate__banner absolute top-0 left-0 w-full" :src="bannerUrl"
      mode="scaleToFill" />

    <!-- 地址栏 -->
    <view class="header flex items-end justify-start mb-20rpx"
      :style="{ height: menuButtonInfo.menuButtonBottom + 'px' }">
      <view class="address-content flex  gap-xs pl-10rpx"
        @click="uni.navigateTo({ url: '/pages-sub/user/address/selectAddress' })">
        <uni-icons type="location-filled" color="#111" size="18" />
        <text class="address text-md font-w900 text-color-primary">{{ displayAddress }}</text>
        <uni-icons type="right" color="#111" size="14" />
      </view>
    </view>

    <!-- 搜索栏 -->
    <view class="searchBox flex flex-start height-60rpx px-20rpx mb-20rpx gap-8rpx radius-pill bg-white-60 box-border"
      @click="handleSearchClick">
      <uni-icons type="search" color="#111" size="18" />
      <text class="searchText text-base text-color-tertiary">试试搜索 送礼推荐</text>
    </view>

    <!-- 用户卡片 -->
    <view class="section user-card bg-card radius-md p-lg mb-sm">
      <view class="user-card-login flex-between height-80rpx" v-if="!userStore.isLogin">
        <text class="welcome text-lg font-w900 text-color-primary">欢迎您，请登录</text>
        <view class="login-btn text-color-inverse text-base font-w900 bg-brand" @click="handleLogin">立即登录</view>
      </view>
      <view v-else class="user-card-info flex-between">
        <view class="user-card-left flex-center">
          <image class="vip-code mr-20rpx" :src="`${imgPrefix}wxa4.0/other/vip-code.png`" @click="handleVipCodeClick"
            mode="widthFix"></image>
          <view class="vip-info flex-col items-start justify-center font-w900 text-lg leading-48rpx">
            <text class="vip-nickname text-color-primary">Hi {{ userStore.userInfo.nickName || '用户-' +
              userStore.userInfo.mobile.slice(-4) }}</text>
            <image class="vip-type" :src="vipTypeImg" mode="heightFix" />
          </view>
        </view>
        <view class="user-card-right flex-center">
          <view class="user-card-right-item flex-col-center"
            @click="uni.navigateTo({ url: '/pages-sub/user/coupon/coupon' })">
            <view class="text text-base text-color-primary">优惠劵</view>
            <view class="num num-font">{{ userStore.userInfo.couponQuantity || 0 }}</view>
          </view>
          <view class="border"></view>
          <view class="user-card-right-item flex-col-center" @click="handleWalletClick">
            <view class="text text-base text-color-primary">余额</view>
            <view class="num num-font">{{ formatMoney(userStore.userInfo.walletBalance) }}</view>
          </view>
        </view>
      </view>
    </view>

    <!-- SecondContents 入口 -->
    <view v-if="secondContents.length" class="home-kv-plate__second-box bg-card radius-md">
      <swiper class="home-kv-plate__second-swiper" :autoplay="false" circular v-if="secondPages.length > 1">
        <swiper-item v-for="(page, pi) in secondPages" :key="pi">
          <view class="home-kv-plate__second-page flex flex-wrap">
            <view v-for="(item, i) in page" :key="i"
              class="home-kv-plate__second-item flex-col-center gap-xs py-sm w-20pct" @click="handleJump(item)">
              <image class="home-kv-plate__second-img radius-sm" :src="item.Pic" mode="scaleToFill" />
              <text
                class="home-kv-plate__second-title text-xs text-color-secondary text-center text-ellipsis maxw-110rpx">{{
                  item.firstTitle }}</text>
            </view>
          </view>
        </swiper-item>
      </swiper>
      <view v-else class="home-kv-plate__second-page flex flex-wrap">
        <view v-for="(item, i) in secondContents" :key="i"
          class="home-kv-plate__second-item flex-col-center gap-xs py-sm w-20pct" @click="handleJump(item)">
          <image class="home-kv-plate__second-img radius-sm" :src="item.Pic" mode="scaleToFill" />
          <text
            class="home-kv-plate__second-title text-xs text-color-secondary text-center text-ellipsis maxw-110rpx">{{
              item.firstTitle }}</text>
        </view>
      </view>
    </view>

    <!-- MainContents 二级菜单 (外卖配送 / 到店自取 / 附近门店) -->
    <view v-if="mainContents.length" class="menu relative flex overflow-hidden">
      <image class="menu-bg absolute inset-0 z-neg" src="/static/images/other/kv-bg.png" mode="scaleToFill" />
      <view v-for="(item, i) in mainContents" :key="i" class="menu-item flex-around" @click="handleJump(item)">
        <image class="menu-img mt-6rpx mr-16rpx" :src="item.Pic" mode="widthFix" />
        <view class="menu-text">
          <text class="menu-title home-font text-lg text-color-primary">{{ item.firstTitle }}</text>
          <text class="menu-sub text-xs text-color-tertiary text-ellipsis">{{ item.secTitle }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { useUserStore } from '@/store/user'
import { useAddressStore } from '@/store/address'
import { useLocateStore } from '@/store/locate'
import { getNavInfo } from '@/utils/nav'
import { navigate } from '@/utils/navigator'
import { formatMoney } from '@/utils'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX

const props = defineProps({
  data: { type: Object, default: () => ({}) },
  scrollTop: { type: Number, default: 0 }
})

const menuButtonInfo = getNavInfo()
const userStore = useUserStore()
const addressStore = useAddressStore()
const locateStore = useLocateStore()

// ====== 滚动联动: 300px 阈值后才进入渲染树 ======
// 200px 之前 display:none 不参与渲染 → 不挡底下点击区域
// 300px 之后 display:flex 入场, 300px 内 opacity 渐显到 1
const SHOW_THRESHOLD = 200
const FADE_RANGE = 300

const mainContentsStyle = computed(() => {
  const t = props.scrollTop - SHOW_THRESHOLD
  if (t <= 0) {
    return { display: 'none' }
  }
  const opacity = Math.min(t / FADE_RANGE, 1)
  return { display: 'flex', opacity: opacity }
})

const bannerUrl = computed(() => props.data?.Contents?.[0]?.Items?.[0]?.Pic || '')
const secondContents = computed(() => props.data?.SecondContents || [])
const mainContents = computed(() => props.data?.MainContents || [])

// VIP 类型 → 图标映射
const VIP_TYPE_IMG_MAP = {
  NORMAL_MEMBER: 'wxa4.0/other/tcVip2.png',
  PAID_MEMBER: 'wxa4.0/other/plusIcon2.png',
  VIP_MEMBER: 'wxa4.0/other/vipIcon.png',
  FRANCHISEE_MEMBER: 'wxa4.0/other/vipIcon.png',
  SVIP_MEMBER: 'wxa4.0/other/svipIcon-black.png',
}
const vipTypeImg = computed(() =>
  `${imgPrefix}${VIP_TYPE_IMG_MAP[userStore.userInfo?.type] || VIP_TYPE_IMG_MAP.NORMAL_MEMBER}`
)

// ====== 地址展示: addressName 格式为 "POI title && 门牌号", 只展示 && 之前的 POI 名称 ======
const displayAddress = computed(() => {
  const raw = addressStore.chosenAddress?.addressName
  if (raw) return raw.split('&&')[0]
  return locateStore.currentAddress || '未开启定位权限'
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

const emit = defineEmits(['open-login', 'open-vip-code', 'open-wallet'])

const handleLogin = () => {
  emit('open-login')
}

const handleVipCodeClick = () => {
  emit('open-vip-code')
}
const handleWalletClick = () => {
  emit('open-wallet')
}

const handleSearchClick = () => {
  uni.navigateTo({ url: '/pages-sub/product/search' })
}

const handleJump = (item) => {
  const url = item?.url || item?.ActionVal
  if (!url) return
  if (!navigate(url)) emit('open-login')
}
</script>

<style scoped>
/* --- 根容器: 左右贴边 30rpx --- */
.home-kv-plate {
  position: relative;
  margin: 0 -30rpx;
  padding-left: 30rpx;
  padding-right: 30rpx;
}

/* --- 背景 banner: z-index:0, 内容层用 z-index:1 浮在上面 --- */
.home-kv-plate__banner {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 50%;
  z-index: 0;
}

/* 内容层提升到 banner 之上 */
.home-kv-plate > .header,
.home-kv-plate > .searchBox,
.home-kv-plate > .section,
.home-kv-plate > .home-kv-plate__second-box,
.home-kv-plate > .menu {
  position: relative;
  z-index: 1;
}

/* --- Sticky 顶栏: gap:90rpx 非 token, transition 非原子化 --- */
.MainContents {
  flex-direction: row;
  gap: 80rpx;
  padding: 0 50rpx 30rpx;
  box-shadow: 0 4px 12px -2px rgba(0, 0, 0, 0.1);
  transition: opacity 0.1s linear;
}

.MainContents .menuItem {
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

/* --- 组件独有尺寸 / 间距 / 颜色 --- */
.header {
  margin-left: 20rpx;
  margin-bottom: 20rpx;
}

.address-content {
  padding-left: 10rpx;
  align-items: center;
}

.searchBox {
  display: flex;
  align-self: center;
  height: 60rpx;
  margin: 0 20rpx 20rpx 20rpx;
  padding-left: 30rpx;
  gap: 28rpx;
  border-radius: 50rpx;
  background: rgba(255, 255, 255, 0.6);
}

.searchText {
  line-height: 62rpx;
}

.section {
  margin: 0 24rpx;
}

.user-card-login {
  height: 80rpx;
}

.user-card-left .vip-code {
  width: 64rpx;
  height: 64rpx;
  margin-right: 20rpx;
}

.vip-info {
  line-height: 48rpx;
}

/* --- 登录按钮 四角不对称圆角, 无法原子化 --- */
.login-btn {
  line-height: 32rpx;
  padding: 16rpx 24rpx;
  border-radius: 32rpx 32rpx 8rpx 32rpx;
}

/* --- 用户卡中间分隔线 --- */
.border {
  width: 2rpx;
  height: 36rpx;
  background: #F6F6F6;
  margin: 0 24rpx;
}

.home-kv-plate__second-box {
  padding: 16rpx;
  margin: 0 24rpx;
}

.home-kv-plate__second-item {
  width: 20%;
  gap: 8rpx;
  padding: 16rpx 0;
}

.home-kv-plate__second-img {
  width: 72rpx;
  height: 72rpx;
  border-radius: 12rpx;
}

.home-kv-plate__second-title {
  max-width: 110rpx;
}

/* --- 二级菜单 --- */
.menu {
  padding: 26rpx 12rpx;
  margin: 10rpx 24rpx 0 24rpx;
}

.menu-bg {
  width: 100%;
  height: 100%;
  z-index: -1;
}

.menu-img {
  width: 100rpx;
  margin-top: 6rpx;
  margin-right: 16rpx;
}

/* --- VIP 类型图标 --- */
.vip-type {
  height: 32rpx;
  width: auto;
}
</style>
