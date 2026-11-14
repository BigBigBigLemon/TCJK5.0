<template>
  <view :class="themeKey" :style="themeVars">
    <!-- 顶部区域 -->
    <view class="pagetop" :style="{ backgroundImage: pagetopBg }">
      <!-- 消息按钮 -->
      <view v-if="userStore.isLogin" class="btn-msg" :style="{ ...btnMsgStyle, ...btnMsgTheme }"
        @click="go('/pages-sub/user/message/message')">
      </view>

      <!-- 未登录 -->
      <view v-if="!userStore.isLogin" class="pagetop-nologin">
        <view class="flex-between pagetop-row">
          <text class="font-bold">Hi，等你好酒了\n欢迎来到同城酒库～</text>
          <view class="login-btn bg-brand text-white radius-pill" @click="handleLogin">登录/注册</view>
        </view>
        <text class="tip text-base">登录后查看更多精彩内容</text>
      </view>

      <!-- 已登录 -->
      <view v-else-if="userStore.userInfo" class="pagetop-haslogin">
        <view class="welcome flex-between overflow-hidden">
          <view class="welcome-left flex-col" @click="go('/pages-sub/user/userInfo/userInfo')">
            <image class="vip-icon" :src="tagImg" mode="heightFix" />
            <text class="user-name font-bold">你好，{{ userName }}</text>
          </view>
          <!-- 会员二维码图标（点击暂未实现弹窗） -->
          <image class="member-code-icon" :src="memberCodeIcon" mode="aspectFill" />
        </view>

        <view class="property flex-between">
          <view class="property-child flex-col-center" @click="goWallet">
            <image class="flex-shrink-0" :src="propertyImgs.dzqb" mode="scaleToFill" />
            <text class="label font-medium">电子钱包</text>
            <text class="num font-semibold"><text class="num-font font-bold">￥</text>{{
              formatMoney(userStore.userInfo.walletBalance || 0) }}</text>
          </view>

          <view class="property-child flex-col-center" @click="go('/pages-sub/user/beerCard/beerCard')">
            <image class="flex-shrink-0" :src="propertyImgs.pjk" mode="scaleToFill" />
            <text class="label font-medium">啤酒卡</text>
            <text v-if="beerCardOpened" class="num font-semibold"><text class="num-font font-bold">￥</text>{{
              formatMoney(userStore.userInfo.beercardBalance ||
                0) }}</text>
            <text v-else class="num dectivated font-bold">未开通</text>
          </view>

          <view class="property-child flex-col-center" @click="go('/pages-sub/user/coupon/coupon')">
            <image class="flex-shrink-0" :src="propertyImgs.yhq" mode="scaleToFill" />
            <text class="label font-medium">优惠券</text>
            <text class="num font-semibold">{{ appStore.vipInfo.discountCouponCount || 0 }}</text>
          </view>

          <view class="property-child flex-col-center" @click="go('/pages-sub/user/coupon/coupon')">
            <image class="flex-shrink-0" :src="propertyImgs.dhq" mode="scaleToFill" />
            <text class="label font-medium">兑换券</text>
            <text class="num font-semibold">{{ appStore.vipInfo.exchangeCouponCount || 0 }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 广告轮播 -->
    <swiper class="advs" v-if="advs.length" autoplay circular :interval="4000" :duration="300">
      <swiper-item v-for="(item, i) in advs" :key="i" @click="item.url && go(item.url)">
        <image :src="item.picUrl" mode="aspectFill" />
      </swiper-item>
    </swiper>

    <!-- 我的服务 -->
    <view class="myservice">
      <text class="myservice-title text-xl font-bold">我的服务</text>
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

    <!-- 登录弹窗 -->
    <LoginModal ref="loginModalRef" v-model:show="loginModalShow" @login-success="onLoginSuccess" />
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onShow, onLoad } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { useAppStore } from '@/store/app'
import { formatMoney } from '@/utils'
import LoginModal from '@/components/login-modal/login-modal.vue'
import { getNavInfo } from '@/utils/nav'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const userStore = useUserStore()
const appStore = useAppStore()

// ===== 统一主题配置: userInfo.type → 颜色 + 图片 + 后缀, 一处改全生效 =====
const VIP_THEME = {
  welcomeText: '#fff',
  propertyNum: '#fff',
  propertyNumLabel: '#ffffff99',
  msgBorder: 'rgba(255, 255, 255, .08)',
  pagetopBg: 'wxa4.0/my/index-topbgimg-vip.png',
  msgIcon: 'wxa4.0/my/icon-message-white.png',
  tagImg: 'vipIcon.png',
  tagImgExpired: 'vipIcon-expire.png',
  memberCodeIcon: 'icon-member-code-gold.png',
  propertySuffix: '-vip.png',
}

const THEME_CONFIG = {
  NORMAL_MEMBER: {
    welcomeText: '#111',
    propertyNum: '#111',
    propertyNumLabel: '#11111199',
    msgBorder: 'rgba(0, 0, 0, .08)',
    pagetopBg: 'wxa4.0/my/index-topbgimg.png',
    msgIcon: 'wxa4.0/my/icon-message.png',
    tagImg: 'tcVip2.png',
    memberCodeIcon: 'icon-member-code-white.png',
    propertySuffix: '.png',
  },
  PAID_MEMBER: {
    welcomeText: '#fff',
    propertyNum: '#fff',
    propertyNumLabel: '#ffffff99',
    msgBorder: 'rgba(255, 255, 255, .08)',
    pagetopBg: 'wxa4.0/my/index-topbgimg-plus.png',
    msgIcon: 'wxa4.0/my/icon-message-white.png',
    tagImg: 'plusIcon.png',
    tagImgExpired: 'plusIcon-expire.png',
    memberCodeIcon: 'icon-member-code-gold.png',
    propertySuffix: '.png',
  },
  VIP_MEMBER: VIP_THEME,
  FRANCHISEE_MEMBER: VIP_THEME,
  SVIP_MEMBER: {
    welcomeText: '#fff',
    propertyNum: '#fff',
    propertyNumLabel: '#ffffff99',
    msgBorder: 'rgba(255, 255, 255, .08)',
    pagetopBg: 'wxa4.0/my/index-topbgimg-svip.png',
    msgIcon: 'wxa4.0/my/icon-message-white.png',
    tagImg: 'svipIcon.png',
    memberCodeIcon: 'icon-member-code-silver.png',
    propertySuffix: '-svip.png',
  },
}
const DEFAULT_THEME = THEME_CONFIG.NORMAL_MEMBER
// 消费方统一取当前主题, 带兜底
const currentTheme = computed(() => THEME_CONFIG[themeKey.value] || DEFAULT_THEME)

// ===== 主题 CSS 变量 (根节点一次绑定, 所有子元素用 var() 消费) =====
const themeVars = computed(() => {
  const t = currentTheme.value
  return {
    '--welcome-text': t.welcomeText,
    '--property-num': t.propertyNum,
    '--property-num-label': t.propertyNumLabel,
  }
})

// ===== 登录弹窗 =====
const loginModalShow = ref(false)

const openLoginModal = () => {
  loginModalShow.value = true
}

const onLoginSuccess = async () => {
  uni.showTabBar({ animation: true })
  await refreshData()
  // 登录前有待跳转页面 → 补上
  if (pendingNavUrl) {
    const url = pendingNavUrl
    pendingNavUrl = ''
    uni.navigateTo({ url })
  }
}

// ===== 状态 =====
const advs = ref([])
const serviceList = ref([])
const beerCardOpened = ref(false)
const btnMsgStyle = ref({})
const btnMsgTheme = computed(() => {
  const t = currentTheme.value
  return { borderColor: t.msgBorder, backgroundImage: `url("${imgPrefix}${t.msgIcon}")` }
})

// ===== 计算 =====
const userName = computed(() => userStore.userInfo?.nickName || '微信用户')
const themeKey = computed(() => userStore.userInfo?.type)

// ===== 图片类 computed (全部从 currentTheme 取值) =====
const pagetopBg = computed(() => `url("${imgPrefix}${currentTheme.value.pagetopBg}")`)

const tagImg = computed(() => {
  const t = currentTheme.value
  // 过期会员优先取 tagImgExpired (PAID/VIP 有此字段, 无则回退 tagImg)
  const file = userStore.userInfo?.memberExpire ? (t.tagImgExpired || t.tagImg) : t.tagImg
  return imgPrefix + 'wxa4.0/other/' + file
})

const memberCodeIcon = computed(() => imgPrefix + 'wxa4.0/other/' + currentTheme.value.memberCodeIcon)

const propertyImgs = computed(() => {
  const suffix = currentTheme.value.propertySuffix
  return {
    dzqb: imgPrefix + 'wxa4.0/my/property-dzqb' + suffix,
    pjk: imgPrefix + 'wxa4.0/my/property-pjk' + suffix,
    yhq: imgPrefix + 'wxa4.0/my/property-yhq' + suffix,
    dhq: imgPrefix + 'wxa4.0/my/property-dhq' + suffix,
  }
})

// ===== 刷新数据 =====
const refreshData = async () => {
  if (!userStore.isLogin) return
  const results = await Promise.allSettled([
    userStore.fetchInfo(), // 用户信息
    appStore.fetchInitByLocation(), // 广告信息
    appStore.fetchVIPInfo({ withIcon: true }), // 个人中心数据
  ])
  const memberDynamic = results[2]
  if (memberDynamic.status !== 'fulfilled') return
  const { icons = {} } = memberDynamic.value ?? {}
  serviceList.value = icons.svr || []
  beerCardOpened.value = icons?.header?.[0]?.ext?.opened ?? false
}


let pendingNavUrl = ''


const go = (url) => {
  // 解析 needLogin 参数
  const needLogin = url.includes('needLogin=true')

  // hash → 本地页面
  let targetUrl = url
  if (url.includes('#memberAddr')) {
    targetUrl = '/pages-sub/user/address/addressList'
  }

  // 需要登录 + 未登录 → 弹登录框, 成功后补跳
  if (needLogin && !userStore.isLogin) {
    pendingNavUrl = targetUrl
    openLoginModal()
    return
  }

  uni.navigateTo({ url: targetUrl })
}

const goWallet = () => {
  const info = userStore.userInfo
  if (info?.hasTurnedOnWallet) {
    go('/pages-sub/user/wallet/wallet')
    return
  }
  go('/pages-sub/user/wallet/register?viewType=walletRegister')
}

const handleLogin = () => {
  openLoginModal()
}

// ===== 生命周期 =====
onLoad(() => {
  try {
    const nav = getNavInfo()
    const h = nav.menuButtonHeight
    btnMsgStyle.value = {
      top: nav.menuButtonTop + 'px',
      left: nav.menuButtonLeft - 50 + 'px',
      width: h + 'px',
      height: h + 'px',
    }
  } catch (_) { }
})

onShow(async () => {
  if (userStore.isLogin) {
    refreshData()
  }
})

</script>

<style>
/* ===== 顶部背景 (只保留布局属性, 背景图由 JS pagetopBg 绑定) ===== */
.pagetop {
  height: 500rpx;
  background-size: 100% 500rpx;
  overflow: hidden;
}

/* ===== 消息按钮 (主题边框/图标由 inline btnMsgTheme 绑定, 这里只留布局 + 硬编码基类) ===== */
.btn-msg {
  position: absolute;
  border: 1rpx solid rgba(0, 0, 0, .08);
  border-radius: 50%;
  background: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/my/icon-message.png") center no-repeat;
  background-size: 36rpx;
  background-color: transparent;
  overflow: visible;
}

.btn-msg text {
  position: absolute;
  top: -2rpx;
  right: -2rpx;
  height: 26rpx;
  min-width: 26rpx;
  padding: 0 4rpx;
  font-size: 20rpx;
  font-weight: 700;
  color: #fff;
  background-color: #FF581B;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* ===== 未登录 ===== */
.pagetop-nologin {
  padding: 0 52rpx;
  margin-top: 232rpx;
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
}

.pagetop-nologin .tip {
  margin-top: 24rpx;
  line-height: 36rpx;
  color: #757575;
}

/* ===== 已登录 ===== */
.pagetop-haslogin {
  padding: 0 52rpx;
  margin-top: 176rpx;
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

/* property 四列 (flex-between 已在模板) */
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

/* welcome / property 文字颜色 (themeKey 主题由 --welcome-text 变量控制) */
.welcome text {
  color: var(--welcome-text);
}

/* ===== 广告轮播 ===== */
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

/* ===== 我的服务 ===== */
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
