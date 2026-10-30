<template>
  <!-- 根容器（主题 class 由当前卡类型自动切换） -->
  <view class="vip-root" :class="vipBoxClass">

    <!-- ========== A. 未登录空态 ========== -->
    <view v-if="!userStore.isLogin" class="no-login flex-col-center">
      <EmptyData first-line="您还没有登录" second-line="请登录后查看会员"
        img-url="https://tcjk-dev.oss-cn-beijing.aliyuncs.com/wxa4.0/noData.png" />
      <view class="btn-login" :style="{ backgroundImage: `url(${imgPrefix}wxa4.0/other/toLogin.png)` }" @click="loginModalShow = true"></view>
      <LoginModal v-model:show="loginModalShow" @login-success="onLoginSuccess" />
    </view>

    <!-- ========== 已登录 ========== -->
    <template v-else>

      <!-- ========== B. 顶部会员卡片 swiper ========== -->
      <VipCardSwiper :vip-list="vipList" :current="current" :top-bg="topBg" :show-rights-btn="showRightsBtn"
        :plus-data="plusData" :vip-data="vipData" :is-svip-showing-vip-bg="isSvipShowingVipBg"
        :validity-text="currentTextJson.validityText" :bottom-btn="bottomBtnConfig" :img-prefix="imgPrefix"
        @update:current="current = $event" @view-save-detail="viewSaveDetail" @bottom-btn-click="handleBottomBtnClick"
        @open-rights="openRightsAgreement" />

      <!-- ========== C. 主体内容区 ========== -->
      <view class="vip-body">

        <!-- C-1. 未开通引导 lock 区 -->
        <view v-if="showLockArea" class="vip-lock">
          <view class="vip-lock-banner" @click="openPopup(currentVipType)">
            <image lazy-load :src="`${imgPrefix}wxa4.0/vip/vipGift${currentLockGiftIndex}.png`" mode="widthFix" />
          </view>
          <scroll-view class="vip-lock-coupons" scroll-x show-scrollbar="false">
            <view v-for="item in couponDataSource" :key="item.couponId" class="vip-lock-coupon">
              <image lazy-load :src="item.pic" mode="heightFix" />
            </view>
          </scroll-view>
        </view>

        <!-- C-2. 会员券包（已开通 PLUS/VIP/SVIP 才显示）-->
        <VipGiftBag v-if="showVipCoupon" :gift-bag-all="giftBagAll" :coupon-received="couponReceived"
          :gift-bag-raw="giftBagRaw" :img-prefix="imgPrefix" @receive="receiveGiftBag" />

        <!-- C-3. 专享权益 -->
        <VipRights :rights-name="rightsName" :rights-list="rightsAllItems" :rights-right-image="rightsRightImage"
          :img-prefix="imgPrefix" @item-click="rightsItemClick" @navigate="navigateStub" />

      </view>

      <!-- ========== D. 底部固定开通/升级按钮 ========== -->
      <VipBottomBtn :current-card="currentCard" :vip-type="userStore.vipType"
        :plus-price="plusData?.cardList?.[0]?.discountPrice / 100"
        :vip-price="vipData?.cardList?.[0]?.discountPrice / 100"
        :upgrade-price="upgradeData?.cardList?.[0]?.discountPrice / 100"
        :card-price="upgradeData?.cardList?.[0]?.cardPrice / 100" :location-permission="locate.locationPermission"
        @open-popup="tryOpenPopup" />
    </template>

    <!-- ========== E. 登录弹窗（全局浮层） ========== -->
  </view>
</template>

<script setup>
import { computed, ref, onMounted, onBeforeUnmount } from 'vue'
import { onShow, onPullDownRefresh } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { useLocateStore } from '@/store/locate'
import { getPlusMemberInfo, getVipMemberInfo, getPlusUpgradeVipInfo } from '@/api/memberCard'
import { getMemberEquity } from '@/api/init'
import { getMonthCouponList, receiveMonthCoupon, sendBirthdayCoupon } from '@/api/coupon'
import { toast } from '@/utils'
import EmptyData from '@/components/empty-data/empty-data.vue'
import LoginModal from '@/components/login-modal/login-modal.vue'
import VipCardSwiper from './components/VipCardSwiper.vue'
import VipBottomBtn from './components/VipBottomBtn.vue'
import VipGiftBag from './components/VipGiftBag.vue'
import VipRights from './components/VipRights.vue'

// ================================================================
// 静态配置
// ================================================================
const VIP_TYPES = {
  LOCAL: '同城会员', PLUS: 'PLUS会员', VIP: 'VIP会员', SVIP: 'SVIP会员',
}
const TAB_MAP = {
  svip: [VIP_TYPES.SVIP],
  vip: [VIP_TYPES.VIP],
  plus: [VIP_TYPES.PLUS, VIP_TYPES.VIP],
  normal: [VIP_TYPES.LOCAL, VIP_TYPES.PLUS, VIP_TYPES.VIP],
}
const BG_MAP = {
  [VIP_TYPES.LOCAL]: `${import.meta.env.VITE_IMG_PREFIX}/wxa4.0/vip/vipBg.png`,
  [VIP_TYPES.PLUS]: `${import.meta.env.VITE_IMG_PREFIX}/wxa4.0/vip/plusBg.png`,
  [VIP_TYPES.VIP]: `${import.meta.env.VITE_IMG_PREFIX}/wxa4.0/vip/svipBg.png`,
  [VIP_TYPES.SVIP]: `${import.meta.env.VITE_IMG_PREFIX}/wxa4.0/vip/svipBg.png`,
}
const THEME_CLASS_MAP = {
  [VIP_TYPES.PLUS]: 'vipPlusBox',
  [VIP_TYPES.SVIP]: 'ssvipBox',
  [VIP_TYPES.VIP]: 'svipBox',
}
const RIGHTS_ARROW_MAP = { [VIP_TYPES.VIP]: 3, [VIP_TYPES.SVIP]: 3 }
const LOCK_GIFT_MAP = { [VIP_TYPES.PLUS]: 2, [VIP_TYPES.VIP]: 3, [VIP_TYPES.SVIP]: 3 }

// ================================================================
// Store & 基础状态
// ================================================================
const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const userStore = useUserStore()
const locate = useLocateStore()

const loginModalShow = ref(false)
const current = ref(0)
const vipList = ref(TAB_MAP.normal.slice())
const topBg = ref('')
const rightsName = ref('我的权益')

// API 原始数据
const plusData = ref({})
const vipData = ref({})
const upgradeData = ref({})

// 权益
const rightsData = ref([])
const currentTextJson = ref({})
const experienceList = ref([])
const useCount = ref(0)
const allCount = ref(0)

// 券包
const giftBagRaw = ref([])
const giftBagAll = ref(0)
const couponReceived = ref(false)

// ================================================================
// Computed
// ================================================================
const currentCard = computed(() => vipList.value[current.value] || VIP_TYPES.LOCAL)

const vipBoxClass = computed(() => THEME_CLASS_MAP[currentCard.value] || 'vipBox')

const showRightsBtn = computed(() => {
  const card = currentCard.value
  return card !== VIP_TYPES.LOCAL &&
    userStore.userInfo?.type !== 'VIP_MEMBER' &&
    userStore.userInfo?.type !== 'SVIP_MEMBER'
})

const showLockArea = computed(() => {
  const card = currentCard.value
  return (card === VIP_TYPES.PLUS && userStore.vipType !== 'plus') ||
    (card === VIP_TYPES.VIP && userStore.vipType !== 'vip' && userStore.vipType !== 'svip')
})

const showVipCoupon = computed(() => {
  const card = currentCard.value
  return (card === VIP_TYPES.PLUS && userStore.vipType === 'plus') ||
    (card === VIP_TYPES.VIP && userStore.vipType === 'vip') ||
    (card === VIP_TYPES.SVIP && userStore.vipType === 'svip')
})

const bottomBtnConfig = computed(() => {
  const card = currentCard.value
  if (card === VIP_TYPES.LOCAL) return { show: true, text: '立即升级' }
  if (card === VIP_TYPES.PLUS) {
    return { show: true, text: userStore.vipType === 'plus' ? '立即续费' : '立即开通' }
  }
  if (card === VIP_TYPES.VIP) {
    const show = userStore.vipType !== 'svip' && userStore.userInfo?.type !== 'VIP_MEMBER'
    return { show, text: userStore.vipType === 'vip' ? '立即续费' : '立即开通' }
  }
  return { show: false }
})

const rightsRightImage = computed(() => RIGHTS_ARROW_MAP[currentCard.value] || '')

const couponDataSource = computed(() =>
  currentCard.value === VIP_TYPES['VIP会员'] ? vipData.value.couponList : plusData.value.couponList
)

const currentLockGiftIndex = computed(() => LOCK_GIFT_MAP[currentCard.value] || 2)
const currentVipType = currentCard
const isSvipShowingVipBg = computed(() =>
  currentCard.value === VIP_TYPES.VIP && userStore.vipType === 'svip'
)

// 权益数组合并：sort=6 体验卡移到最前
const rightsAllItems = computed(() => {
  const list = currentTextJson.value?.svr || []
  if (userStore.vipType === 'normal') return list
  const filtered = list.filter(i => i.sort !== '6')
  const expCard = list.find(i => i.sort === '6')
  if (expCard) return [{ ...expCard, isExperience: true }, ...filtered]
  return [{ sort: '6', title: userStore.vipType === 'plus' ? 'PLUS会员体验卡' : 'VIP会员体验卡', simUrl: '', isExperience: true }, ...filtered]
})

// ================================================================
// API 函数
// ================================================================
const fetchMemberInfo = async () => {
  const params = {
    lat: locate.bMapLocation.lat || '37.788308',
    lon: locate.bMapLocation.lng || '112.56496',
  }
  try {
    const [plus, vip] = await Promise.all([getPlusMemberInfo(params), getVipMemberInfo(params)])
    plusData.value = plus || {}
    vipData.value = vip || {}
    if (userStore.vipType === 'plus') {
      try { upgradeData.value = (await getPlusUpgradeVipInfo(params)) || {} } catch (_) { }
    }
  } catch (e) { console.error('fetchMemberInfo failed:', e) }
}

const fetchRights = async () => {
  try {
    const res = await getMemberEquity()
    rightsData.value = res?.equityList || []
    applyCurrentTab()
  } catch (e) { console.error('fetchRights failed:', e) }
}

const fetchGiftBag = async () => {
  if (userStore.vipType === 'normal' || !userStore.isLogin) return
  try {
    const res = await getMonthCouponList()
    giftBagAll.value = 0
    res?.forEach(item => { if (item.promotionTypeCode !== 'DISCOUNT') giftBagAll.value += item.faceValue })
    couponReceived.value = !!(res?.find(i => i.status === 'Y'))
    giftBagRaw.value = res || []
  } catch (e) { console.error('fetchGiftBag failed:', e) }
}

// ================================================================
// tab 切换 / 刷新
// ================================================================
const applyCurrentTab = () => {
  const card = currentCard.value
  topBg.value = BG_MAP[card] || BG_MAP[VIP_TYPES.LOCAL]

  const myFlag =
    (card === VIP_TYPES.PLUS && userStore.vipType === 'plus') ||
    (card === VIP_TYPES.VIP && userStore.vipType === 'vip') ||
    (card === VIP_TYPES.SVIP && userStore.vipType === 'svip')
  rightsName.value = myFlag ? '我的权益' : '专属权益'

  const match = rightsData.value.find(i => i.typeName === card)
  if (match) {
    currentTextJson.value = match
    experienceList.value = (userStore.vipType === 'plus' || userStore.vipType === 'vip') ? (match.list || []) : []
    useCount.value = match.useCount || 0
    allCount.value = match.allCount || 0
    if (match.validityDesc) {
      const parts = match.validityDesc.split('-')
      if (parts.length === 3) {
        const [d, m, y] = parts
        currentTextJson.value.validityText = `有效期至${y}年${m}月${d}日`
      }
    }
  }
}

const refreshVipTabs = () => {
  vipList.value = (TAB_MAP[userStore.vipType] || TAB_MAP.normal).slice()
  current.value = 0
  applyCurrentTab()
}

const refreshAll = async () => {
  try {
    refreshVipTabs()
    await Promise.allSettled([fetchMemberInfo(), fetchRights(), fetchGiftBag()])
  } catch (e) { console.error('vip refreshAll failed:', e) }
}

// ================================================================
// 事件回调
// ================================================================
const handleLocationUpdate = () => { fetchMemberInfo() }
const onLoginSuccess = () => {
  uni.showTabBar({ animation: true })
  refreshAll()
}

const handleBottomBtnClick = () => { tryOpenPopup(currentCard.value) }

const tryOpenPopup = (type, _fromUpgrade = false) => {
  if (!locate.locationPermission) {
    uni.showModal({
      title: '定位服务未授权/未开启',
      content: '无法获取门店信息，会员不可办理，请开启定位',
      confirmText: '开启定位',
      success: r => { if (r.confirm) openSettings() },
    })
    return
  }
  openPopup(type)
}

const openPopup = (type) => {
  uni.showModal({
    title: `${type}开通/续费`,
    content: '会员支付流程开发中，后续接入 playVipPopup / playPlusPopup 弹窗组件',
    showCancel: false,
    confirmText: '知道了',
  })
}

const openSettings = () => {
  // #ifdef MP-WEIXIN
  wx.openSetting({
    success: res => {
      locate.locationPermission = res.authSetting?.['scope.userLocation'] || false
      if (locate.locationPermission) { locate.getLocation(); uni.$emit('locationUpdated', true) }
    },
  })
  // #endif
}

const openRightsAgreement = () => { navigateStub('权益细则') }
const viewSaveDetail = (memberType) => { toast(`保存明细页面开发中 (${memberType})`) }
const navigateStub = (name) => { toast(`${name}页面开发中`) }

const receiveGiftBag = async () => {
  if (couponReceived.value) return
  const eventIds = giftBagRaw.value.map(i => i.eventId).filter(Boolean)
  if (!eventIds.length) return
  try {
    await receiveMonthCoupon({ eventIds })
    toast('领取成功')
    await fetchGiftBag()
  } catch (_) { }
}

const rightsItemClick = async (item) => {
  if (item.sort === '15' && item.title === '活跃礼') return navigateStub('活跃领券')
  if (item.sort === '12' && item.title === '省不足退差额') return toast('省不足退差额')
  if (item.sort === '7' && item.title === '生日礼遇') {
    const status = currentTextJson.value?.birthdayCouponStatus
    if (status == null) return toast('不满足领取条件')
    if (status === 'BIRTHDAY_INFO_NOT_INCOMPLETE') {
      uni.showModal({
        content: '您还没有完善生日信息，请完善生日信息再领取',
        confirmText: '去完善',
        success: r => { if (r.confirm) navigateStub('完善生日信息') },
      })
      return
    }
    if (status === 'RECEIVED') return toast('已领取生日礼')
    try { await sendBirthdayCoupon(); toast('领取成功') } catch (_) { }
  }
}

// ================================================================
// 生命周期
// ================================================================
onShow(async () => {
  if (!userStore.isLogin) return
  await locate.checkPermission()
  await refreshAll()
})

onPullDownRefresh(async () => {
  await refreshAll()
  uni.stopPullDownRefresh()
})

onMounted(() => uni.$on('locationUpdated', handleLocationUpdate))
onBeforeUnmount(() => uni.$off('locationUpdated', handleLocationUpdate))
</script>

<style src="./vip.css" scoped></style>
