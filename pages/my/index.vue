<template>
  <view :class="vipType" :style="themeVars">
    <!-- 顶部区域 -->
    <view class="pagetop" :style="{ backgroundImage: pagetopBg }">
      <!-- 消息按钮 -->
      <view class="btn-msg" :style="{ ...btnMsgStyle, ...btnMsgTheme }" @click="go('/pages/message/index')">
        <text v-if="unreadCount">{{ unreadCount > 99 ? '99+' : unreadCount }}</text>
      </view>

      <!-- 未登录 -->
      <view v-if="!userStore.isLogin" class="pagetop-nologin">
        <view class="flex-between pagetop-row">
          <text class="font-bold">Hi，等你好酒了\n欢迎来到同城酒库～</text>
          <view class="login-btn bg-brand text-white radius-pill">登录/注册</view>
        </view>
        <text class="tip text-base" @click="handleLogin">登录后查看更多精彩内容</text>
      </view>

      <!-- 已登录 -->
      <view v-else-if="userStore.userInfo" class="pagetop-haslogin">
        <view class="welcome flex-between overflow-hidden">
          <view class="welcome-left flex-col">
            <image :src="tagImg" mode="heightFix" />
            <text class="font-bold">你好，{{ userName }}</text>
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

          <view class="property-child flex-col-center" @click="go('/package/beerCard/index')">
            <image class="flex-shrink-0" :src="propertyImgs.pjk" mode="scaleToFill" />
            <text class="label font-medium">啤酒卡</text>
            <text v-if="beerCardOpened" class="num font-semibold"><text class="num-font font-bold">￥</text>{{
              formatMoney(userStore.userInfo.beercardBalance ||
              0) }}</text>
            <text v-else class="num dectivated font-bold">未开通</text>
          </view>

          <view class="property-child flex-col-center" @click="go('/pages_user/coupon/coupon')">
            <image class="flex-shrink-0" :src="propertyImgs.yhq" mode="scaleToFill" />
            <text class="label font-medium">优惠券</text>
            <text class="num font-semibold">{{ userStore.userInfo.discountCouponCount || 0 }}</text>
          </view>

          <view class="property-child flex-col-center" @click="go('/pages_user/coupon/coupon')">
            <image class="flex-shrink-0" :src="propertyImgs.dhq" mode="scaleToFill" />
            <text class="label font-medium">兑换券</text>
            <text class="num font-semibold">{{ userStore.userInfo.exchangeCouponCount || 0 }}</text>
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
        <view class="myservice-list-child flex-col-center" @click="go('/pages_user/setting/setting')">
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
import { computed, ref, reactive } from 'vue'
import { onShow, onLoad } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { useAppStore } from '@/store/app'
import { getMemberDynamic } from '@/api/init'
import { formatMoney } from '@/utils'
import LoginModal from '@/components/login-modal/login-modal.vue'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const userStore = useUserStore()
const appStore = useAppStore()

// ===== 主题配置 (vipType → 视觉属性集, 统一数据源) =====
const THEME_CONFIG = {
  normal: {
    rootBg: '#F5F6F8',
    myserviceBg: '#fff',
    welcomeText: '#111',
    propertyNum: '#111',
    propertyNumLabel: '#11111199',
    serviceText: '#4D4D4D',
    serviceActiveBg: '#fafafa',
    msgBorder: 'rgba(0, 0, 0, .08)',
    msgIcon: 'wxa4.0/my/icon-message.png',
    advColor: '#fff',
    advBg: '#172CE5',
    advBeforeIcon: 'wxa4.0/other/gift.png',
    advAfterIcon: 'wxa4.0/other/right1.png',
  },
  plus: {
    rootBg: '#241DC2',
    myserviceBg: '#fff',
    welcomeText: '#fff',
    propertyNum: '#fff',
    propertyNumLabel: '#ffffff99',
    serviceText: '#4D4D4D',
    serviceActiveBg: '#fafafa',
    msgBorder: 'rgba(0, 0, 0, .08)',
    msgIcon: 'wxa4.0/my/icon-message.png',
    advColor: '#241DC2',
    advBg: '#FFD01C',
    advBeforeIcon: 'wxa4.0/other/icon-gift-plus.png',
    advAfterIcon: 'wxa4.0/other/right2.png',
  },
  vip: {
    rootBg: '#0D0C0C',
    myserviceBg: '#fff',
    welcomeText: '#fff',
    propertyNum: '#fff',
    propertyNumLabel: '#ffffff99',
    serviceText: '#4D4D4D',
    serviceActiveBg: '#fafafa',
    msgBorder: 'rgba(255, 255, 255, .08)',
    msgIcon: 'wxa4.0/my/icon-message-white.png',
    advColor: '#FFD293',
    advBg: '#242222',
    advBeforeIcon: 'wxa4.0/other/gift.png',
    advAfterIcon: 'wxa4.0/other/right3.png',
  },
  svip: {
    rootBg: '#16171F',
    myserviceBg: '#16171F',
    welcomeText: '#fff',
    propertyNum: '#fff',
    propertyNumLabel: '#ffffff99',
    serviceText: '#ccc',
    serviceActiveBg: '#222',
    msgBorder: 'rgba(255, 255, 255, .08)',
    msgIcon: 'wxa4.0/my/icon-message-white.png',
    advColor: '#FFD293',
    advBg: '#242222',
    advBeforeIcon: 'wxa4.0/other/gift.png',
    advAfterIcon: 'wxa4.0/other/right3.png',
  },
}
const DEFAULT_THEME = THEME_CONFIG.normal

// ===== 主题 CSS 变量 (根节点一次绑定, 所有子元素用 var() 消费) =====
const themeVars = computed(() => {
  const t = THEME_CONFIG[vipType.value] || DEFAULT_THEME
  return {
    '--root-bg': t.rootBg,
    '--myservice-bg': t.myserviceBg,
    '--welcome-text': t.welcomeText,
    '--property-num': t.propertyNum,
    '--property-num-label': t.propertyNumLabel,
    '--service-text': t.serviceText,
    '--service-active-bg': t.serviceActiveBg,
    '--msg-border': t.msgBorder,
    '--msg-icon': `url("${imgPrefix}${t.msgIcon}")`,
    '--adv-color': t.advColor,
    '--adv-bg': t.advBg,
    '--adv-before-icon': `url("${imgPrefix}${t.advBeforeIcon}")`,
    '--adv-after-icon': `url("${imgPrefix}${t.advAfterIcon}")`,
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
const unreadCount = ref(0)
const btnMsgStyle = ref({})
const btnMsgTheme = computed(() => {
  const t = THEME_CONFIG[vipType.value] || DEFAULT_THEME
  return { borderColor: t.msgBorder, backgroundImage: `url("${imgPrefix}${t.msgIcon}")` }
})

// ===== 计算 =====
const userName = computed(() => userStore.userInfo?.nickName || '微信用户')
const vipType = computed(() => userStore.vipType)

// ===== vip 类型 → 图片映射 =====
const PAGETOP_BG_MAP = {
  normal: 'wxa4.0/my/index-topbgimg.png',
  plus: 'wxa4.0/my/index-topbgimg-plus.png',
  vip: 'wxa4.0/my/index-topbgimg-vip.png',
  svip: 'wxa4.0/my/index-topbgimg-svip.png',
}
const pagetopBg = computed(() => {
  return `url("${imgPrefix}${PAGETOP_BG_MAP[vipType.value] || PAGETOP_BG_MAP.normal}")`
})

const tagImg = computed(() => {
  const expired = userStore.userInfo?.memberExpire
  const map = {
    plus: expired ? 'plusIcon-expire.png' : 'plusIcon.png',
    vip: expired ? 'vipIcon-expire.png' : 'vipIcon.png',
    svip: 'svipIcon.png',
  }
  return imgPrefix + 'wxa4.0/other/' + (map[vipType.value] || 'tcVip2.png')
})

const memberCodeIcon = computed(() => {
  const map = {
    normal: 'icon-member-code-white.png',
    plus: 'icon-member-code-gold.png',
    vip: 'icon-member-code-gold.png',
    svip: 'icon-member-code-silver.png',
  }
  return imgPrefix + 'wxa4.0/other/' + (map[vipType.value] || 'icon-member-code-white.png')
})

const propertyImgs = computed(() => {
  const suffix = ['vip', 'svip'].includes(vipType.value) ? `-${vipType.value}.png` : '.png'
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
  try {
    const [, , dynamic] = await Promise.allSettled([
      userStore.fetchInfo(),
      appStore.fetchInitByLocation(),
      getMemberDynamic({ withIcon: true }),
    ])
    if (dynamic.status === 'fulfilled') {
      const res = dynamic.value
      const icons = res?.icons || {}
      serviceList.value = icons.svr || []
      beerCardOpened.value = icons?.header?.[0]?.ext?.opened ?? false
    }
  } catch (_) { }
}


let pendingNavUrl = ''


const go = (url) => {
  if (!url) return
  if (typeof url !== 'string') return

  // 解析 needLogin 参数
  const needLogin = url.includes('needLogin=true')

  // hash → 本地页面 (目前只有 memberAddr)
  let targetUrl = url
  if (url.includes('#memberAddr')) {
    targetUrl = '/pages-sub/pages_user/address/addressList'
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
    go('/pages_user/wallet/wallet')
    return
  }
  go('/pages_user/wallet/amendPwd?viewType=walletRegister')
}

const handleLogin = () => {
  openLoginModal()
}

// ===== 生命周期 =====
onLoad(() => {
  try {
    const menu = uni.getMenuButtonBoundingClientRect()
    btnMsgStyle.value = {
      top: menu.top + 'px',
      left: menu.left - 50 + 'px',
      width: menu.height + 'px',
      height: menu.height + 'px',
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

/* ===== 根节点 & 我的服务 背景 (vipType 主题由 --root-bg / --myservice-bg 变量控制) ===== */
.myservice {
  background-color: var(--myservice-bg);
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
  padding: 0 64rpx;
  margin-top: 176rpx;
}

.welcome-left image {
  height: 44rpx;
  margin-bottom: 6rpx;
}

.welcome-left text {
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

/* welcome / property 文字颜色 (vipType 主题由 --welcome-text 变量控制) */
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

.myservice-list-child:active {
  background-color: var(--service-active-bg);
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
  color: var(--service-text);
}
</style>
