<template>
  <!-- 根容器（主题 class 由当前卡类型自动切换） -->
  <view class="vip-root" :style="{ backgroundColor: rootBgColor }">

    <!-- ========== 未登录空态 ========== -->
    <view v-if="!userStore.isLogin" class="no-login flex-col-center">
      <EmptyData first-line="您还没有登录" second-line="请登录后查看会员" :img-url="`${imgPrefix}wxa4.0/noData.png`" />
      <view class="btn-login" :style="{ backgroundImage: `url(${imgPrefix}wxa4.0/other/toLogin.png)` }"
        @click="loginModalShow = true"></view>
      <LoginModal v-model:show="loginModalShow" @login-success="onLoginSuccess" />
    </view>

    <!-- ========== 已登录 ========== -->
    <template v-else>
      <!-- ========== 会员卡片 swiper ========== -->
      <VipCardSwiper :equity-list="equityList" :current="current" :vip-type="userStore.vipType"
        @update:current="current = $event" />

      <!-- ========== 会员专属券包 ========== -->
      <VipGiftBag :swiper-vip-type="currentType" @receive="receiveGiftBag" />
      <!-- ========== 会员专属权益 ========== -->
      <VipRights :rights-list="equityList[current]?.svr" />

      <!-- ========== 会员开通按钮 ========== -->
      <VipBottomBtn v-if="!popupShow" :visible="showBottomBtn" :swiper-vip-type="currentType"
        :is-plus-upgrade="isPlusUpgrade"
        :location-permission="locate.locationPermission"
        @open-popup="openPopup" />
    </template>

    <!-- ========== 开通/续费弹窗 ========== -->
    <VipPopup v-model:show="popupShow" :title="popupTitle">
      <!-- plus 升级 vip -->
      <template v-if="isPlusUpgrade">
        <view class="popup-content">
          <text class="popup-desc">plus 会员升级为 VIP 会员</text>
          <text class="popup-price">升级价 ￥{{ memberStore.plusUpgradePrice / 100 }}</text>
        </view>
      </template>
      <!-- 普通 plus 开通 -->
      <template v-else-if="currentType === 'PAID_MEMBER'">
        <view class="popup-content">
          <text class="popup-desc">开通 PLUS 会员</text>
          <text class="popup-price">￥{{ memberStore.plusCardPrice / 100 }} /年</text>
        </view>
      </template>
      <!-- VIP / 加盟商开通 -->
      <template v-else-if="currentType === 'VIP_MEMBER' || currentType === 'FRANCHISEE_MEMBER'">
        <view class="popup-content">
          <text class="popup-desc">开通 VIP 会员</text>
          <text class="popup-price">￥{{ memberStore.vipCardPrice / 100 }} /年</text>
        </view>
      </template>

      <!-- 弹窗内的开通按钮 -->
      <VipBottomBtn :visible="showBottomBtn" :swiper-vip-type="currentType"
        :is-plus-upgrade="isPlusUpgrade"
        :location-permission="locate.locationPermission"
        inline
        @confirm="onConfirmVip" />
    </VipPopup>

    <!-- ========== E. 登录弹窗（全局浮层） ========== -->
  </view>
</template>

<script setup>
import { computed, ref, onMounted, onBeforeUnmount } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { useLocateStore } from '@/store/locate'
import { useMemberStore } from '@/store/member'
import { getMemberEquity } from '@/api/init'
import { receiveMonthCoupon, sendBirthdayCoupon } from '@/api/coupon'
import { toast } from '@/utils'
import EmptyData from '@/components/empty-data/empty-data.vue'
import LoginModal from '@/components/login-modal/login-modal.vue'
import VipCardSwiper from './components/VipCardSwiper.vue'
import VipGiftBag from './components/VipGiftBag.vue'
import VipRights from './components/VipRights.vue'
import VipBottomBtn from './components/VipBottomBtn.vue'
import VipPopup from './components/VipPopup.vue'

// ================================================================
// Store & 基础状态
// ================================================================
const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const userStore = useUserStore()
const locate = useLocateStore()
const memberStore = useMemberStore()

const loginModalShow = ref(false)
const popupShow = ref(false)
const current = ref(0)

// 权益
const equityListRaw = ref([])
const currentTextJson = ref({})


// ================================================================
// Computed
// ================================================================

// 当前展示的会员类型
const currentType = computed(() => equityList.value[current.value]?.type)

// 是否 plus 升级 vip 场景
const isPlusUpgrade = computed(() => userStore.vipType === 'plus' && currentType.value === 'PAID_MEMBER')

// 弹窗标题
const popupTitle = computed(() => {
  if (isPlusUpgrade.value) return '升级为VIP会员'
  switch (currentType.value) {
    case 'PAID_MEMBER': return 'PLUS会员开通'
    case 'VIP_MEMBER': return 'VIP会员开通'
    case 'FRANCHISEE_MEMBER': return '加盟商会员开通'
    default: return '会员开通'
  }
})

// 是否显示开通/续费按钮 
const showBottomBtn = computed(() => ['PAID_MEMBER', 'VIP_MEMBER', 'FRANCHISEE_MEMBER'].includes(currentType.value))

// 根容器背景色: 按当前卡类型切
const rootBgColor = computed(() => {
  switch (currentType.value) {
    case 'VIP_MEMBER':
    case 'FRANCHISEE_MEMBER': return '#111'
    case 'SVIP_MEMBER': return '#16171F'
    default: return '#F5F6F8' // normal / paid 默认浅灰
  }
})

// 卡片列表：按 vipType 从全量数组中 slice 出对应展示的卡片列表
const VIP_EQUITY_SLICE = { normal: [0, 3], plus: [1, 3], vip: [2, 3], fvip: [2, 3], svip: [3, 4] }
const equityList = computed(() => {
  const list = equityListRaw.value
  const type = userStore.vipType
  const [s, e] = VIP_EQUITY_SLICE[type] || [0, list.length]
  return list.slice(s, e)
})
// ================================================================
// API 函数
// ================================================================

// 获取开通/升级会员信息（数据统一写入 memberStore，子组件按需读取）
const fetchMemberInfo = async () => {
  const params = {
    lat: locate.bMapLocation.lat || '37.788308',
    lon: locate.bMapLocation.lng || '112.56496',
  }
  try {
    await Promise.all([memberStore.fetchPlusCardInfo(params), memberStore.fetchVipCardInfo(params)])
    if (userStore.vipType === 'plus') {
      try { await memberStore.fetchPlusUpgradeInfo(params) } catch (_) { }
    }
  } catch (e) { console.error('fetchMemberInfo failed:', e) }
}

// 获取权益列表
const fetchRights = async () => {
  try {
    const res = await getMemberEquity()
    equityListRaw.value = res?.equityList || []
  } catch (e) { console.error('fetchRights failed:', e) }
}

// 获取券包列表 (数据写入 memberStore.monthCouponList)
const fetchGiftBag = async () => {
  if (userStore.vipType === 'normal' || !userStore.isLogin) return
  try {
    await memberStore.fetchMonthCouponList()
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

const openPopup = () => {
  popupShow.value = true
}

const onConfirmVip = () => {
  // TODO: 接入支付流程
  toast('支付流程开发中')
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
  if (memberStore.isCouponReceived) return
  const eventIds = memberStore.monthCouponList.map(i => i.eventId).filter(Boolean)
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

onMounted(() => uni.$on('locationUpdated', handleLocationUpdate))
onBeforeUnmount(() => uni.$off('locationUpdated', handleLocationUpdate))
</script>

<style src="./vip.css" scoped></style>
