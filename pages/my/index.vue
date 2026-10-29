<template>
  <view class="root" :class="userStore.vipType">
    <!-- 顶部区域 -->
    <view class="pagetop">
      <!-- 消息按钮 -->
      <view class="btn-msg" :style="btnMsgStyle" @click="go('/pages/message/index')">
        <text v-if="unreadCount">{{ unreadCount > 99 ? '99+' : unreadCount }}</text>
      </view>

      <!-- 未登录 -->
      <view v-if="!userStore.isLogin" class="pagetop-nologin">
        <view class="flex">
          <text>Hi，等你好酒了\n欢迎来到同城酒库～</text>
          <view class="login-btn" @click="handleLogin">登录/注册</view>
        </view>
        <text class="tip">登录后查看更多精彩内容</text>
      </view>

      <!-- 已登录 -->
      <view v-else-if="userStore.userInfo" class="pagetop-haslogin">
        <view class="welcome">
          <view class="welcome-left">
            <image :src="tagImg" mode="heightFix" />
            <text>你好，{{ userName }}</text>
          </view>
          <!-- 会员二维码图标（点击暂未实现弹窗） -->
          <image class="member-code-icon" :src="memberCodeIcon" mode="aspectFill" />
        </view>

        <view class="property">
          <view class="property-child" @click="goWallet">
            <image :src="propertyImgs.dzqb" mode="scaleToFill" />
            <text class="label">电子钱包</text>
            <text class="num"><text>￥</text>{{ formatMoney(userStore.userInfo.walletBalance || 0) }}</text>
          </view>

          <view class="property-child" @click="go('/package/beerCard/index')">
            <image :src="propertyImgs.pjk" mode="scaleToFill" />
            <text class="label">啤酒卡</text>
            <text v-if="beerCardOpened" class="num"><text>￥</text>{{ formatMoney(userStore.userInfo.beercardBalance ||
              0) }}</text>
            <text v-else class="num dectivated">未开通</text>
          </view>

          <view class="property-child" @click="go('/pages_user/coupon/coupon')">
            <image :src="propertyImgs.yhq" mode="scaleToFill" />
            <text class="label">优惠券</text>
            <text class="num">{{ userStore.userInfo.discountCouponCount || 0 }}</text>
          </view>

          <view class="property-child" @click="go('/pages_user/coupon/coupon')">
            <image :src="propertyImgs.dhq" mode="scaleToFill" />
            <text class="label">兑换券</text>
            <text class="num">{{ userStore.userInfo.exchangeCouponCount || 0 }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 会员广告条 -->
    <text v-if="userStore.isLogin && userStore.userInfo.discountTitle" class="member-advertisement"
      @click="go('/pages/vip')">{{
        userStore.userInfo.discountTitle }}</text>

    <!-- 广告轮播 -->
    <swiper class="advs" v-if="advs.length" autoplay circular :interval="4000" :duration="300">
      <swiper-item v-for="(item, i) in advs" :key="i" @click="item.url && go(item.url)">
        <image :src="item.picUrl" mode="aspectFill" />
      </swiper-item>
    </swiper>

    <!-- 我的服务 -->
    <view class="myservice">
      <text class="myservice-title">我的服务</text>
      <view class="myservice-list">
        <template v-for="item in serviceList" :key="item.name">
          <view v-if="item.notLoginShow || userStore.isLogin" class="myservice-list-child"
            @click="item.url && go(item.url)">
            <image :src="imgPrefix + item.icon" mode="scaleToFill" />
            <text>{{ item.name }}</text>
          </view>
        </template>
        <view class="myservice-list-child" @click="go('/pages_user/setting/setting')">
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

// ===== 登录弹窗 =====
const loginModalShow = ref(false)
const loginModalRef = ref(null)

const openLoginModal = () => {
  loginModalShow.value = true
}

const onLoginSuccess = async () => {
  await refreshData()
}

// ===== 状态 =====
const advs = ref([])
const serviceList = ref([])
const beerCardOpened = ref(false)
const unreadCount = ref(0)
const btnMsgStyle = ref({})

// ===== 计算 =====
const userName = computed(() => userStore.userInfo?.nickName || '微信用户')
const vipType = computed(() => userStore.vipType)

// ===== vip 类型 → 图片映射 =====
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
// 登录成功 / onShow 时调: initData + userInfo + memberDynamic 三项并行刷新
async function refreshData() {
  if (!userStore.isLogin) return
  try {
    const [, , dynamic] = await Promise.allSettled([
      // 1) 刷新用户信息(钱包/啤酒卡余额等) — request.js 已解包 data.data
      userStore.fetchInfo(),
      // 2) 刷新 appInit(首页品类/depot 等) — 更新到 appStore.initData
      appStore.fetchInitByLocation(),
      // 3) 刷新会员动态(服务列表/啤酒卡开通状态等)
      getMemberDynamic({ withIcon: true }),
    ])
    // 只处理 getMemberDynamic 的结果(另外两个已经各自 store 内部 set)
    if (dynamic.status === 'fulfilled') {
      const res = dynamic.value
      const icons = res?.icons || {}
      serviceList.value = icons.svr || []
      beerCardOpened.value = icons?.header?.[0]?.ext?.opened ?? false
    }
  } catch (_) {
    // Promise.allSettled 已经吞掉单个失败, 这里兜底静默
  }
}

// ===== 跳转 =====
function go(url) {
  if (!url) return
  uni.navigateTo({ url, fail: () => uni.switchTab({ url }) })
}

function goWallet() {
  const info = userStore.userInfo
  if (info?.hasTurnedOnWallet) {
    go('/pages_user/wallet/wallet')
    // 订阅消息（简化，可后续补）
    return
  }
  go('/pages_user/wallet/amendPwd?viewType=walletRegister')
}

function handleLogin() {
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
/* ===== 顶部背景 ===== */
.pagetop {
  height: 500rpx;
  background: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/my/index-topbgimg.png") center no-repeat;
  background-size: 100% 500rpx;
  overflow: hidden;
}

.root.plus .pagetop {
  background-image: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/my/index-topbgimg-plus.png");
}

.root.vip .pagetop {
  background-image: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/my/index-topbgimg-vip.png");
}

.root.svip .pagetop {
  background-image: url("https://tcjk-dev.oss-cn-beijing.aliyuncs.com/wxa4.0/my/index-topbgimg-svip.png");
}

.root.svip {
  background-color: #16171F;
}

.root.svip .myservice {
  background-color: #16171F;
}

/* ===== 消息按钮 ===== */
.btn-msg {
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1rpx solid rgba(0, 0, 0, .08);
  border-radius: 50%;
  background: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/my/icon-message.png") center no-repeat;
  background-size: 36rpx;
  background-color: transparent;
  overflow: visible;
}

.root.vip .btn-msg,
.root.svip .btn-msg {
  border-color: rgba(255, 255, 255, .08);
  background-image: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/my/icon-message-white.png");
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

.pagetop-nologin>.flex {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 104rpx;
}

.pagetop-nologin>.flex text {
  line-height: 52rpx;
  font-size: 36rpx;
  font-weight: 700;
}

.pagetop-nologin>.flex .login-btn {
  height: 64rpx;
  border-radius: 32rpx;
  background-color: #241DC2;
  color: #fff;
  line-height: 64rpx;
  text-align: center;
  padding: 0 24rpx;
}

.pagetop-nologin>.tip {
  display: block;
  margin-top: 24rpx;
  line-height: 36rpx;
  font-size: 24rpx;
  color: #757575;
}

/* ===== 已登录 ===== */
.pagetop-haslogin {
  padding: 0 64rpx;
  margin-top: 176rpx;
}

.welcome {
  overflow: hidden;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.welcome-left {
  display: flex;
  flex-direction: column;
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

.property {
  display: flex;
  justify-content: space-between;
}

.property-child {
  width: 140rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 10rpx;
}

.property-child image {
  width: 60rpx;
  height: 60rpx;
  flex-shrink: 0;
}

.property-child .label {
  line-height: 28rpx;
  font-size: 20rpx;
  font-weight: 500;
  color: #11111199;
  margin: 8rpx 0 6rpx;
}

.property-child .num {
  line-height: 40rpx;
  font-size: 32rpx;
  font-weight: 600;
}

.property-child .num text {
  font-size: 24rpx;
  font-weight: 700;
  margin-right: 4rpx;
}

.property-child .dectivated {
  font-size: 26rpx;
  font-weight: 700;
}

/* vip 深色主题文字颜色 */
.root.plus .welcome text,
.root.vip .welcome text,
.root.svip .welcome text,
.root.plus .property-child .num,
.root.vip .property-child .num,
.root.svip .property-child .num,
.root.plus .property-child .num text,
.root.vip .property-child .num text,
.root.svip .property-child .num text {
  color: #fff;
}

.root.plus .property-child .label,
.root.vip .property-child .label,
.root.svip .property-child .label {
  color: #ffffff99;
}

/* ===== 会员广告条 ===== */
.member-advertisement {
  display: flex;
  align-items: center;
  height: 80rpx;
  padding: 0 52rpx;
  font-size: 20rpx;
  font-weight: 500;
  color: #fff;
  background-color: #172CE5;
}

.member-advertisement::before {
  content: '';
  width: 32rpx;
  height: 32rpx;
  margin-right: 16rpx;
  background: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/gift.png") center;
  background-size: cover;
}

.member-advertisement::after {
  content: '';
  width: 32rpx;
  height: 32rpx;
  margin-left: auto;
  background: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/right1.png") center;
  background-size: cover;
}

.root.plus .member-advertisement {
  color: #241DC2;
  background-color: #FFD01C;
}

.root.plus .member-advertisement::before {
  background-image: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/icon-gift-plus.png");
}

.root.plus .member-advertisement::after {
  background-image: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/right2.png");
}

.root.vip .member-advertisement,
.root.svip .member-advertisement {
  color: #FFD293;
  background-color: #242222;
}

.root.vip .member-advertisement::after,
.root.svip .member-advertisement::after {
  background-image: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/right3.png");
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
  font-weight: 700;
}

.myservice-list {
  margin-top: 30rpx;
  display: flex;
  flex-wrap: wrap;
}

.myservice-list-child {
  position: relative;
  width: 25%;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24rpx 0;
}

.myservice-list-child:active {
  background-color: #fafafa;
}

.root.svip .myservice-list-child:active {
  background-color: #222;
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
  color: #4D4D4D;
}

.root.svip .myservice-list-child text {
  color: #ccc;
}
</style>
