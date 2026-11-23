﻿<template>
  <!-- 根容器（主题 class 由当前卡类型自动切换）Skyline 不支持 page 级滚动, 必须用 scroll-view -->
  <scroll-view scroll-y class="vip-root" :class="themeClass" :style="{ height: nav.windowHeight + 'px' }" :show-scrollbar="false">

    <!-- ========== 未登录空态 ========== -->
    <view v-if="!userStore.isLogin" class="no-login flex-col-center">
      <empty-data first-line="您还没有登录" second-line="请登录后查看会员" img-url="wxa4.0/noData.png" />
      <view class="btn-login" :style="{ backgroundImage: `url(${imgPrefix}wxa4.0/other/toLogin.png)` }"
        @click="loginModalShow = true"></view>
      <dialog-login v-model:show="loginModalShow" @login-success="onLoginSuccess" />
    </view>

    <!-- ========== 已登录 ========== -->
    <template v-else>
      <!-- ========== 会员卡片 swiper ========== -->
      <VipCardSwiper :equity-list="equityList" :current="current" :vip-type="vipType"
        @update:current="current = $event" @card-cta-click="onCardCtaClick" />

      <!-- ========== 会员专属券包 ========== -->
      <VipGiftBag :swiper-vip-type="currentType" :user-vip-type="vipType" @receive="receiveGiftBag" />
      <!-- ========== 会员专属权益 ========== -->
      <VipRights :rights-list="equityList[current]?.svr" :text-color="themeTextColor" />

      <!-- ========== 会员开通按钮 ========== -->
      <VipBottomBtn v-if="!popupShow" :visible="showBottomBtn" :swiper-vip-type="currentType"
        :is-plus-upgrade="isPlusUpgrade" :is-renew="isRenew"
        :location-permission="locate.locationPermission" @open-popup="openPopup" />
    </template>

    <!-- ========== 开通/续费弹窗 ========== -->
    <VipPopup v-model:show="popupShow" :title="popupTitle" v-model:recommender-value="recommenderValue"
      :coupon-list="couponList" v-model:selected-gift="selectedGiftId" :theme="popupTheme">
      <!-- 弹窗内的开通按钮 —— inline 模式始终显示, 不受 showBottomBtn (顶级会员隐藏底部 CTA) 影响 -->
      <VipBottomBtn :visible="true" :swiper-vip-type="currentType" :is-plus-upgrade="isPlusUpgrade"
        :is-renew="isRenew" :location-permission="locate.locationPermission" inline @confirm="onConfirmVip" />

      <!-- 勾选协议 -->
      <view class="agreement" :class="{ shake: shakeAgreement }" @click="agreed = !agreed">
        <uni-icons :type="agreed ? 'checkbox-filled' : 'circle'" :size="18" :color="agreed ? '#241DC2' : '#ccc'" />
        <text class="agreement-text">购买即视为同意</text>
        <text class="agreement-link" @click.stop="openAgreement">《{{ agreementTitle }}》</text>
      </view>
    </VipPopup>

    <!-- ========== E. 登录弹窗（全局浮层） ========== -->
  </scroll-view>
</template>

<script setup>
import { computed, ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getNavInfo } from '@/utils/nav'
import { useUserStore } from '@/store/user'
import { useLocateStore } from '@/store/locate'
import { useMemberStore } from '@/store/member'
import { getMemberEquity } from '@/api/init'
import { receiveMonthCoupon, sendBirthdayCoupon } from '@/api/coupon'
import { rechargePlus, rechargeVip, rechargePlusUpgradeVip } from '@/api/member'
import { toast } from '@/utils'
import { TYPE, VIP_FAMILY, EQUITY_DISPLAY } from './constants'
import VipCardSwiper from './components/VipCardSwiper.vue'
import VipGiftBag from './components/VipGiftBag.vue'
import VipRights from './components/VipRights.vue'
import VipBottomBtn from './components/VipBottomBtn.vue'
import VipPopup from './components/VipPopup.vue'

// ================================================================
// Store & 基础状态
// ================================================================
const nav = getNavInfo()
const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const userStore = useUserStore()
const locate = useLocateStore()
const memberStore = useMemberStore()

// 当前登录用户的会员类型（后端原始值, 如 'SVIP_MEMBER'）—— 从 userInfo.type 取
const vipType = computed(() => userStore.userInfo?.type || TYPE.NORMAL)

const loginModalShow = ref(false)
const popupShow = ref(false)
const recommenderValue = ref('')
const selectedGiftId = ref(null)
const current = ref(0)
const agreed = ref(false) // 同意协议
const shakeAgreement = ref(false)
// 弹窗来源上下文, 用于区分 "PAID 用户看 PAID 卡时 BottomBtn 弹升级" vs "卡片底部弹续费"
// 'normal'      —— 默认, 普通开通场景 (NORMAL开PLUS/VIP, PAID开VIP等)
// 'upgrade'     —— PAID 用户点 BottomBtn, 弹窗标题 "开通VIP会员套餐", 调 rechargeVip
// 'renew-plus'  —— PAID 用户点卡片底部, 弹窗标题 "续费PLUS会员套餐", 调 rechargePlusUpgradeVip
const popupContext = ref('normal')

// 权益
const equityListRaw = ref([])
const currentTextJson = ref({})

// ================================================================
// Computed
// ================================================================

// 当前展示的会员类型
const currentType = computed(() => equityList.value[current.value]?.type || '')

// 是否 PLUS 升级 VIP 场景（BottomBtn 文案 "立即升级"）
const isPlusUpgrade = computed(() => vipType.value === TYPE.PAID && currentType.value === TYPE.PAID)

// 是否续费场景: VIP族用户续费 VIP 会员, 或 PAID 用户点卡片底部续费 PLUS
const isRenew = computed(() => {
  const vt = vipType.value
  const ct = currentType.value
  const ctx = popupContext.value
  if (ctx === 'renew-plus') return true
  if (VIP_FAMILY.includes(vt) && VIP_FAMILY.includes(ct)) return true
  return false
})

// VipBottomBtn 显隐：三种情况隐藏 —— NORMAL+NORMAL、VIP族+VIP族、SVIP+SVIP
const showBottomBtn = computed(() => {
  if (vipType.value === TYPE.NORMAL && currentType.value === TYPE.NORMAL) return false
  if (VIP_FAMILY.includes(vipType.value) && VIP_FAMILY.includes(currentType.value)) return false
  if (vipType.value === TYPE.SVIP && currentType.value === TYPE.SVIP) return false
  return true
})

// 弹窗标题 —— 按 (vipType, currentType, popupContext) 三元组精确决定
// PAID 用户看 PAID 卡时, BottomBtn → upgrade → 开通VIP; 卡片底部 → renew-plus → 续费PLUS
const popupTitle = computed(() => {
  const vt = vipType.value
  const ct = currentType.value
  const ctx = popupContext.value
  if (ctx === 'renew-plus') return '续费PLUS会员套餐'       // PAID 用户点卡片底部
  if (vt === TYPE.PAID && ct === TYPE.PAID && ctx === 'upgrade') return '开通VIP会员套餐' // PAID 用户点 BottomBtn
  if (vt === TYPE.NORMAL && ct === TYPE.PAID) return '开通PLUS会员套餐'      // NORMAL 开通 PLUS
  if (vt === TYPE.NORMAL && ct === TYPE.VIP) return '开通VIP会员套餐'        // NORMAL 开通 VIP
  if (VIP_FAMILY.includes(vt) && VIP_FAMILY.includes(ct)) return '续费VIP会员套餐' // VIP/FRANCHISEE 续费
  if (vt === TYPE.PAID && ct === TYPE.VIP) return '开通VIP会员套餐'          // PLUS 开通 VIP
  return '会员开通'
})

// payApi —— 三态: upgrade 走 rechargePlusUpgradeVip (PLUS升级VIP), PLUS场景 (开通/续费) 走 rechargePlus, 其余走 rechargeVip
const payApi = computed(() => {
  const vt = vipType.value
  const ct = currentType.value
  const ctx = popupContext.value
  if (ctx === 'upgrade') return 'upgradeVip'
  if (ctx === 'renew-plus') return 'plus'
  if (vt === TYPE.NORMAL && ct === TYPE.PAID) return 'plus'
  return 'vip'
})

// 协议 —— PLUS 协议: 续费 PLUS (renew-plus) 或 NORMAL 开通 PLUS; 其余走 VIP 协议
const isPlusAgreement = computed(() => {
  const vt = vipType.value
  const ct = currentType.value
  const ctx = popupContext.value
  if (ctx === 'renew-plus') return true
  if (vt === TYPE.NORMAL && ct === TYPE.PAID) return true
  return false
})
const agreementTitle = computed(() =>
  isPlusAgreement.value ? '同城酒库PLUS会员用户协议' : '同城酒库VIP会员用户协议'
)

// Popup 开卡礼主题 —— PLUS 场景 (开通 PLUS / 续费 PLUS) 金色渐变, VIP族/SVIP 深色背景
// 用 isPlusAgreement 判定, 因为 payApi 在 renew-plus 场景是 upgradeVip 不是 plus
const popupTheme = computed(() => {
  if (isPlusAgreement.value) return 'plus'
  const ct = currentType.value
  if (ct === TYPE.SVIP) return 'svip'
  return 'vip'
})

// 主题 class —— 按当前卡片 type 决定
const themeClass = computed(() => {
  const ct = currentType.value
  if (ct === TYPE.PAID) return ''                            // PLUS 浅色系
  if (VIP_FAMILY.includes(ct)) return 'vip-theme-vip'        // VIP 深色 + 金色
  if (ct === TYPE.SVIP) return 'vip-theme-svip'              // SVIP 深蓝紫
  return ''
})
// 主题文字颜色 (供子组件的 uni-icons 等需要传 color prop 的元素使用)
const themeTextColor = computed(() => {
  const ct = currentType.value
  if (VIP_FAMILY.includes(ct)) return '#FFD293'
  if (ct === TYPE.SVIP) return '#C4CFF6'
  return '#333'
})

// 开卡礼列表 —— 从 memberStore 按 popupContext 或 currentType 取
// upgrade (PLUS升级VIP) 取 plusUpgradeInfo, PLUS场景取 plusCardInfo, 其余取 vipCardInfo
const couponList = computed(() => {
  const ctx = popupContext.value
  if (ctx === 'upgrade') return memberStore.plusUpgradeInfo?.couponList || []
  const ct = currentType.value
  if (ct === TYPE.PAID) return memberStore.plusCardInfo?.couponList || []
  return memberStore.vipCardInfo?.couponList || []
})

// 当前场景的卡列表首项 (含 discountPrice / availableTime / cardCode)
const currentCard = computed(() => {
  const ctx = popupContext.value
  if (ctx === 'upgrade') return memberStore.plusUpgradeInfo?.cardList?.[0] || {}
  const ct = currentType.value
  if (ct === TYPE.PAID) return memberStore.plusCardInfo?.cardList?.[0] || {}
  return memberStore.vipCardInfo?.cardList?.[0] || {}
})

// 卡片列表：按 vipType 从全量数组中过滤出对应展示的卡片
const equityList = computed(() => {
  const list = equityListRaw.value
  const allowedTypes = EQUITY_DISPLAY[vipType.value] || [TYPE.NORMAL, TYPE.PAID, TYPE.VIP]
  return list.filter(item => allowedTypes.includes(item?.type))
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
    if (vipType.value === TYPE.PAID) {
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
  if (vipType.value === TYPE.NORMAL || !userStore.isLogin) return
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

// BottomBtn 点击 → 根据 (vipType, currentType) 设置 popupContext 再打开弹窗
const openPopup = () => {
  const vt = vipType.value
  const ct = currentType.value
  if (vt === TYPE.PAID && ct === TYPE.PAID) popupContext.value = 'upgrade'
  else popupContext.value = 'normal'
  popupShow.value = true
}

// 卡片底部 CTA 点击 → 根据 (vipType, 被点卡 type) 设置 popupContext 再打开弹窗
// PAID 用户点 PAID 卡底部 → renew-plus (续费 PLUS), 其他情况 normal
const onCardCtaClick = (cardType) => {
  const vt = vipType.value
  if (vt === TYPE.PAID && cardType === TYPE.PAID) popupContext.value = 'renew-plus'
  else popupContext.value = 'normal'
  popupShow.value = true
}

// 弹窗打开时默认选第一项, 关闭时重置状态
watch(popupShow, (val) => {
  if (val) {
    const first = couponList.value.find(i => i.couponStatus) || couponList.value[0]
    selectedGiftId.value = first?.couponId ?? null
  } else {
    selectedGiftId.value = null
    popupContext.value = 'normal'
  }
})

// 根据 selectedGiftId 从 couponList 中取完整对象
const selectedGiftItem = computed(() =>
  couponList.value.find(i => i.couponId === selectedGiftId.value) || null
)

// 构建支付接口 params
const buildPayParams = () => {
  const openid = uni.getStorageSync('openid') || userStore.userInfo?.openId || ''
  const card = currentCard.value
  const coupon = selectedGiftItem.value
  return {
    amount: card.discountPrice || 0,
    chargeSource: 'WECHAT',
    channel: 'WXA',
    handler: recommenderValue.value,
    vipDuration: card.availableTime || '',
    cardCode: card.cardCode || '',
    openid,
    couponVoList: coupon
      ? [{ activityId: coupon.activityId, couponId: coupon.couponId, couponName: coupon.couponName }]
      : [],
  }
}

const onConfirmVip = async () => {
  if (!agreed.value) {
    shakeAgreement.value = true
    setTimeout(() => shakeAgreement.value = false, 600)
    return
  }
  const params = buildPayParams()
  try {
    // payApi 由 (vipType, currentType, popupContext) 三元组决定
    const apiMap = { plus: rechargePlus, vip: rechargeVip, upgradeVip: rechargePlusUpgradeVip }
    const payData = await apiMap[payApi.value](params)

    const payInfo = JSON.parse(payData.payInfo)
    uni.requestPayment({
      provider: 'wxpay',
      timeStamp: payInfo.timeStamp,
      nonceStr: payInfo.nonceStr,
      package: payInfo.package,
      signType: payInfo.signType,
      paySign: payInfo.paySign,
      success: () => {
        toast('开通成功')
        popupShow.value = false
        refreshAll()
      },
      fail: () => {
        toast('支付未完成')
      },
    })
  } catch { return }  // 拦截器已 toast, 这里只负责短路
}

const openAgreement = () => {
  const file = isPlusAgreement.value ? 'userPLUS.html' : 'userVIP.html'
  uni.navigateTo({ url: `/pages_order/webView?url=${import.meta.env.VITE_IMG_PREFIX}agreement/${file}` })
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
  // 从会员码跳转过来: 定位 swiper 到对应卡 + 自动弹出开通/续费弹窗
  handlePendingVipJump()
})

// 处理从 dialog-vipcode 带过来的 pendingVipType (后端 TYPE enum, 直接匹配 equityList)
const handlePendingVipJump = () => {
  const pendingType = uni.getStorageSync('pendingVipType')
  uni.removeStorageSync('pendingVipType')
  if (!pendingType) return

  // 在已过滤的 equityList 里找目标卡 index
  const idx = equityList.value.findIndex(item => item?.type === pendingType)
  if (idx >= 0) {
    current.value = idx
  } else {
    // 兜底: 目标卡不在展示列表 (如 NORMAL 用户没 NORMAL 卡), 停 PAID 位置
    const paidIdx = equityList.value.findIndex(item => item?.type === TYPE.PAID)
    current.value = paidIdx >= 0 ? paidIdx : 0
  }
  popupContext.value = 'normal'  // 从会员码跳转一律按普通开通/续费处理
  popupShow.value = true
}

onMounted(() => uni.$on('locationUpdated', handleLocationUpdate))
onBeforeUnmount(() => uni.$off('locationUpdated', handleLocationUpdate))
</script>

<style src="./vip.css"></style>
