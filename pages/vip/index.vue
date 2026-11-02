<template>
  <!-- 根容器（主题 class 由当前卡类型自动切换） -->
  <view class="vip-root">

    <!-- ========== 未登录空态 ========== -->
    <view v-if="!userStore.isLogin" class="no-login flex-col-center">
      <EmptyData first-line="您还没有登录" second-line="请登录后查看会员" :img-url="`${imgPrefix}wxa4.0/noData.png`" />
      <view class="btn-login" :style="{ backgroundImage: `url(${imgPrefix}wxa4.0/other/toLogin.png)` }"
        @click="loginModalShow = true"></view>
      <LoginModal v-model:show="loginModalShow" @login-success="onLoginSuccess" />
    </view>

    <!-- ========== 已登录 ========== -->
    <template v-else>

      <!-- ========== 顶部会员卡片 swiper ========== -->
      <VipCardSwiper :current="current" :img-prefix="imgPrefix" :equity-list="equityList" :vip-type="userVipType"
        @update:current="current = $event" />

      <!-- ========== 主体内容区 ========== -->
      <view class="vip-body">


      </view>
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

// ================================================================
// Store & 基础状态
// ================================================================
const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const userStore = useUserStore()
const locate = useLocateStore()

const loginModalShow = ref(false)
const current = ref(0)

// API 原始数据
const plusData = ref({})
const vipData = ref({})
const upgradeData = ref({})

// 权益
const equityList = ref([])
const currentTextJson = ref({})


// 券包
const giftBagRaw = ref([])
const giftBagAll = ref(0)
const couponReceived = ref(false)

// ================================================================
// Computed
// ================================================================

const userVipType = computed(() => userStore.vipType)
// 权益数组合并：sort=6 体验卡移到最前
// const rightsAllItems = computed(() => {
//   const list = currentTextJson.value?.svr || []
//   if (userStore.vipType === 'normal') return list
//   const filtered = list.filter(i => i.sort !== '6')
//   const expCard = list.find(i => i.sort === '6')
//   if (expCard) return [{ ...expCard, isExperience: true }, ...filtered]
//   return [{ sort: '6', title: userStore.vipType === 'plus' ? 'PLUS会员体验卡' : 'VIP会员体验卡', simUrl: '', isExperience: true }, ...filtered]
// })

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
    equityList.value = res?.equityList || []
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

const refreshVipTabs = () => {
  current.value = 0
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
