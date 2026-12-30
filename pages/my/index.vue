<template>
  <view :class="themeKey" :style="themeVars">
    <!-- 顶部 -->
    <view class="pagetop" :style="{ backgroundImage: pagetopBg }">
      <view v-if="userStore.isLogin" class="btn-msg" :style="btnMsgStyle"
        @click="go('/pages-sub/user/message/message')" />

      <!-- 未登录 -->
      <view v-if="!userStore.isLogin" class="pagetop-nologin">
        <view class="flex-between pagetop-row">
          <view class="flex-col">
            <text class="font-w900">Hi，等你好酒了</text>
            <text class="font-w900">欢迎来到同城酒库～</text>
          </view>
          <view class="login-btn bg-brand text-color-inverse text-md" @click="loginModalShow = true">登录/注册</view>
        </view>
        <text class="tip text-base">登录后查看更多精彩内容</text>
      </view>

      <!-- 已登录 -->
      <view v-else-if="userStore.userInfo" class="pagetop-haslogin">
        <view class="welcome flex-between overflow-hidden">
          <view class="welcome-left flex-col" @click="go('/pages-sub/user/userInfo/userInfo')">
            <image class="vip-icon" :src="tagImg" mode="heightFix" />
            <text class="user-name font-w900">你好，{{ userName }}</text>
          </view>
          <image class="member-code-icon" :src="memberCodeIcon" mode="aspectFill" @click="vipCodeShow = true" />
        </view>
        <view class="property flex-between">
          <view class="property-child flex-col-center" @click="goWallet">
            <image class="flex-shrink-0" :src="propertyImgs.dzqb" mode="scaleToFill" />
            <text class="label font-w500">电子钱包</text>
            <text class="num num-font font-w700"><text class="font-w900">￥</text>{{
              formatMoney(userStore.userInfo.walletBalance || 0) }}</text>
          </view>
          <view class="property-child flex-col-center" @click="goBeerCard">
            <image class="flex-shrink-0" :src="propertyImgs.pjk" mode="scaleToFill" />
            <text class="label font-w500">啤酒卡</text>
            <text v-if="beerCardOpened" class="num num-font font-w700"><text class="font-w900">￥</text>{{
              formatMoney(userStore.userInfo.beercardBalance || 0) }}</text>
            <text v-else class="num dectivated font-w900">未开通</text>
          </view>
          <view class="property-child flex-col-center" @click="go('/pages-sub/user/coupon/coupon')">
            <image class="flex-shrink-0" :src="propertyImgs.yhq" mode="scaleToFill" />
            <text class="label font-w500">优惠券</text>
            <text class="num num-font font-w700">{{ appStore.vipInfo.discountCouponCount || 0 }}</text>
          </view>
          <view class="property-child flex-col-center" @click="go('/pages-sub/user/coupon/coupon')">
            <image class="flex-shrink-0" :src="propertyImgs.dhq" mode="scaleToFill" />
            <text class="label font-w500">兑换券</text>
            <text class="num num-font font-w700">{{ appStore.vipInfo.exchangeCouponCount || 0 }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 广告 -->
    <swiper class="advs" v-if="advs.length" autoplay circular :interval="4000" :duration="300">
      <swiper-item v-for="(item, i) in advs" :key="i" @click="item.url && go(item.url)">
        <image :src="item.picUrl" mode="aspectFill" />
      </swiper-item>
    </swiper>

    <!-- 我的服务 -->
    <view class="myservice">
      <text class="myservice-title text-xl font-w700">我的服务</text>
      <view class="myservice-list flex flex-wrap">
        <template v-for="item in serviceList" :key="item.name">
          <view v-if="item.notLoginShow || userStore.isLogin" class="myservice-list-child flex-col-center"
            @click="item.url && go(item.url)">
            <image :src="imgPrefix + item.icon" mode="scaleToFill" />
            <text>{{ item.name }}</text>
          </view>
        </template>
        <view class="myservice-list-child flex-col-center" @click="go('/pages-sub/user/setting/setting')">
          <image :src="imgPrefix + 'wxa4.0/my/icon-setting.png'" mode="scaleToFill" />
          <text>设置</text>
        </view>
      </view>
    </view>

    <dialog-login v-model:show="loginModalShow" @login-success="onLoginSuccess" />
    <dialog-vipcode v-model:show="vipCodeShow" />
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onShow, onLoad } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { useAppStore } from '@/store/app'
import { formatMoney, navigate } from '@/utils'
import { getNavInfo } from '@/utils/nav'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const userStore = useUserStore()
const appStore = useAppStore()

// ===== 主题配置 (6 档, 用 spread 去重) =====
const T = {
  NORMAL_MEMBER: { welcomeText: '#111', propertyNum: '#111', propertyNumLabel: '#11111199', msgBorder: 'rgba(0,0,0,.08)', pagetopBg: 'wxa4.0/my/index-topbgimg.png', msgIcon: 'wxa4.0/my/icon-message.png', tagImg: 'tcVip2.png', memberCodeIcon: 'icon-member-code-white.png', propertySuffix: '.png' },
  PAID_MEMBER: { welcomeText: '#fff', propertyNum: '#fff', propertyNumLabel: '#ffffff99', msgBorder: 'rgba(255,255,255,.08)', pagetopBg: 'wxa4.0/my/index-topbgimg-plus.png', msgIcon: 'wxa4.0/my/icon-message-white.png', tagImg: 'plusIcon.png', tagImgExpired: 'plusIcon-expire.png', memberCodeIcon: 'icon-member-code-gold.png', propertySuffix: '.png' },
  VIP_MEMBER: { welcomeText: '#fff', propertyNum: '#fff', propertyNumLabel: '#ffffff99', msgBorder: 'rgba(255,255,255,.08)', pagetopBg: 'wxa4.0/my/index-topbgimg-vip.png', msgIcon: 'wxa4.0/my/icon-message-white.png', tagImg: 'vipIcon.png', tagImgExpired: 'vipIcon-expire.png', memberCodeIcon: 'icon-member-code-gold.png', propertySuffix: '-vip.png' },
  SVIP_MEMBER: { welcomeText: '#fff', propertyNum: '#fff', propertyNumLabel: '#ffffff99', msgBorder: 'rgba(255,255,255,.08)', pagetopBg: 'wxa4.0/my/index-topbgimg-svip.png', msgIcon: 'wxa4.0/my/icon-message-white.png', tagImg: 'svipIcon.png', memberCodeIcon: 'icon-member-code-silver.png', propertySuffix: '-svip.png' },
}
T.FRANCHISEE_MEMBER = T.VIP_MEMBER   // 加盟商复用 VIP
const DEFAULT_THEME = T.NORMAL_MEMBER
const currentTheme = computed(() => T[userStore.userInfo?.type] || DEFAULT_THEME)
const themeKey = computed(() => userStore.userInfo?.type || 'NORMAL_MEMBER')

// ===== CSS 变量 =====
const themeVars = computed(() => {
  const t = currentTheme.value
  return { '--welcome-text': t.welcomeText, '--property-num': t.propertyNum, '--property-num-label': t.propertyNumLabel }
})

// ===== 弹窗 =====
const loginModalShow = ref(false)
const vipCodeShow = ref(false)
const onLoginSuccess = async () => {
  uni.showTabBar({ animation: true })
  await refreshData()
}

// ===== 状态 =====
const advs = ref([])
const serviceList = ref([])
const beerCardOpened = ref(false)

// ===== 图片 computed =====
const userName = computed(() => userStore.userInfo?.nickName || '微信用户')
const pagetopBg = computed(() => `url("${imgPrefix}${currentTheme.value.pagetopBg}")`)
const tagImg = computed(() => {
  const t = currentTheme.value
  const file = userStore.userInfo?.memberExpire ? (t.tagImgExpired || t.tagImg) : t.tagImg
  return imgPrefix + 'wxa4.0/other/' + file
})
const memberCodeIcon = computed(() => imgPrefix + 'wxa4.0/other/' + currentTheme.value.memberCodeIcon)
const propertyImgs = computed(() => {
  const s = currentTheme.value.propertySuffix
  const base = imgPrefix + 'wxa4.0/my/property-'
  return { dzqb: base + 'dzqb' + s, pjk: base + 'pjk' + s, yhq: base + 'yhq' + s, dhq: base + 'dhq' + s }
})

// ===== 消息按钮位置 =====
const btnMsgStyle = computed(() => {
  const t = currentTheme.value
  const n = getNavInfo()
  const h = n.menuButtonHeight
  return {
    position: 'absolute',
    top: n.menuButtonTop + 'px',
    left: (n.menuButtonLeft - 50) + 'px',
    width: h + 'px',
    height: h + 'px',
    border: `1rpx solid ${t.msgBorder}`,
    borderRadius: '50%',
    background: `url("${imgPrefix}${t.msgIcon}") center no-repeat`,
    backgroundSize: '36rpx',
    backgroundColor: 'transparent',
  }
})

// ===== 刷新 =====
const refreshData = async () => {
  if (!userStore.isLogin) return
  const [, , memberRes] = await Promise.allSettled([
    userStore.fetchInfo(),
    appStore.fetchInitByLocation(),
    appStore.fetchVIPInfo({ withIcon: true }),
  ])
  if (memberRes.status !== 'fulfilled') return
  const { icons = {} } = memberRes.value ?? {}
  serviceList.value = icons.svr || []
  beerCardOpened.value = icons?.header?.[0]?.ext?.opened ?? false
}

// ===== 跳转 =====
const go = (url) => {
  if (!navigate(url)) loginModalShow.value = true
}
const goWallet = () => {
  const info = userStore.userInfo
  go(info?.hasTurnedOnWallet ? '/pages-sub/user/wallet/wallet' : '/pages-sub/user/wallet/register?viewType=walletRegister')
}
const goBeerCard = () => {
  go('/pages-sub/user/beerCard/beerCard?opened=' + beerCardOpened.value)
}

// ===== 生命周期 =====
onLoad(() => { })
onShow(() => { if (userStore.isLogin) refreshData() })
</script>

<style scoped>
.pagetop {
  height: 500rpx;
  background-size: 100% 500rpx;
  overflow: hidden;
}

/* 未登录 */
.pagetop-nologin {
  padding: 0 52rpx;
  padding-top: 232rpx;
}

.pagetop-row {
  height: 104rpx;
}

.pagetop-row text {
  line-height: 52rpx;
  font-size: 36rpx;
  font-weight: 700;
}

.pagetop-nologin .login-btn {
  height: 64rpx;
  line-height: 64rpx;
  padding: 0 24rpx;
  border-radius: 32rpx 32rpx 10rpx 32rpx;
}

.pagetop-nologin .tip {
  margin-top: 24rpx;
  line-height: 36rpx;
  color: #757575;
}

/* 已登录 */
.pagetop-haslogin {
  padding: 0 52rpx;
  padding-top: 176rpx;
}

.welcome-left .vip-icon {
  height: 44rpx;
}

.welcome-left .user-name {
  line-height: 102rpx;
  font-size: 36rpx;
  font-weight: 700;
}

.welcome .member-code-icon {
  width: 64rpx;
  height: 64rpx;
}

.welcome text {
  color: var(--welcome-text);
}

.property-child {
  width: 140rpx;
  padding: 10rpx;
}

.property-child image {
  width: 60rpx;
  height: 60rpx;
}

.property-child .label {
  line-height: 28rpx;
  font-size: 20rpx;
  color: var(--property-num-label);
  margin: 8rpx 0 6rpx;
}

.property-child .num {
  line-height: 40rpx;
  font-size: 32rpx;
  color: var(--property-num);
}

.property-child .num text {
  font-size: 24rpx;
  margin-right: 4rpx;
  color: var(--property-num);
}

.property-child .dectivated {
  font-size: 26rpx;
}

/* 广告 */
.advs {
  height: 182rpx;
  margin: 32rpx;
  overflow: hidden;
  border-radius: 12rpx;
}

.advs image {
  width: 100%;
  height: 100%;
}

/* 我的服务 */
.myservice {
  padding: 24rpx 0;
  margin: 24rpx 32rpx;
  background-color: #fff;
  border-radius: 12rpx;
}

.myservice-title {
  padding: 0 32rpx;
  line-height: 42rpx;
  font-size: 28rpx;
}

.myservice-list {
  margin-top: 30rpx;
}

.myservice-list-child {
  width: 25%;
  box-sizing: border-box;
  padding: 24rpx 0;
}

.myservice-list-child image {
  width: 40rpx;
  height: 40rpx;
}

.myservice-list-child text {
  display: block;
  margin-top: 12rpx;
  font-size: 26rpx;
  text-align: center;
}
</style>
