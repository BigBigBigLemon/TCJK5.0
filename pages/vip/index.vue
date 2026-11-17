<template>
  <!-- 根容器（主题 class 由当前卡类型自动切换） -->
  <view class="vip-root" :class="themeClass">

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
        @update:current="current = $event" />

      <!-- ========== 会员专属券包 ========== -->
      <VipGiftBag :swiper-vip-type="currentType" @receive="receiveGiftBag" />
      <!-- ========== 会员专属权益 ========== -->
      <VipRights :rights-list="equityList[current]?.svr" :text-color="themeTextColor" />

      <!-- ========== 会员开通按钮 ========== -->
      <VipBottomBtn v-if="!popupShow" :visible="showBottomBtn" :swiper-vip-type="currentType"
        :is-plus-upgrade="isPlusUpgrade" :location-permission="locate.locationPermission" @open-popup="openPopup" />
    </template>

    <!-- ========== 开通/续费弹窗 ========== -->
    <VipPopup v-model:show="popupShow" :title="popupTitle" v-model:recommender-value="recommenderValue"
      :coupon-list="couponList" v-model:selected-gift="selectedGiftId">
      <!-- 弹窗内的开通按钮 -->
      <VipBottomBtn :visible="showBottomBtn" :swiper-vip-type="currentType" :is-plus-upgrade="isPlusUpgrade"
        :location-permission="locate.locationPermission" inline @confirm="onConfirmVip" />

      <!-- 勾选协议 -->
      <view class="agreement" :class="{ shake: shakeAgreement }" @click="agreed = !agreed">
        <uni-icons :type="agreed ? 'checkbox-filled' : 'circle'" :size="18" :color="agreed ? '#241DC2' : '#ccc'" />
        <text class="agreement-text">购买即视为同意</text>
        <text class="agreement-link" @click.stop="openAgreement">《{{ agreementTitle }}》</text>
      </view>
    </VipPopup>

    <!-- ========== E. 登录弹窗（全局浮层） ========== -->
  </view>
</template>

<script setup>
import { computed, ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { useLocateStore } from '@/store/locate'
import { useMemberStore } from '@/store/member'
import { getMemberEquity } from '@/api/init'
import { receiveMonthCoupon, sendBirthdayCoupon } from '@/api/coupon'
import { rechargePlus, rechargeVip, rechargePlusUpgradeVip } from '@/api/member'
import { toast } from '@/utils'
import { MODES, TYPE, typeToMode, EQUITY_DISPLAY } from './constants'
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

// 当前登录用户的会员类型（后端原始值, 如 'SVIP_MEMBER'）—— 从 userInfo.type 取
const vipType = computed(() => userStore.userInfo?.type || TYPE.NORMAL)

const loginModalShow = ref(false)
const popupShow = ref(false)
const recommenderValue = ref('')
const selectedGiftId = ref(null)
const current = ref(0)
const agreed = ref(false) // 同意协议
const shakeAgreement = ref(false)

// 权益
const equityListRaw = ref([])
const currentTextJson = ref({})


// ================================================================
// 会员模式 Config —— 所有业务分支的唯一真相源
// src 字段在下面 _buildModeConfig() 中注入 (需要 memberStore 实例)
// 注意: MODES 已从 ./constants 导入
// ================================================================

// 每个 mode 的非数据源属性 (纯配置, 可被其他组件 import 复用)
const MODE_CONFIG = {
  [MODES.PLUS_UPGRADE_VIP]: {
    title: '升级为VIP会员',
    theme: 'vip-theme-vip',
    textColor: '#FFD293',
    agreement: 'plus',           // PLUS 协议
    showBtn: true,
    payApi: 'upgradeVip',        // rechargePlusUpgradeVip
  },
  [MODES.PLUS]: {
    title: '开通 PLUS 会员套餐',
    theme: '',
    textColor: '#333',
    agreement: 'plus',
    showBtn: true,
    payApi: 'plus',              // rechargePlus
  },
  [MODES.VIP]: {
    title: 'VIP套餐',
    theme: 'vip-theme-vip',
    textColor: '#FFD293',
    agreement: 'vip',
    showBtn: true,
    payApi: 'vip',               // rechargeVip
  },
  [MODES.SVIP]: {
    title: 'SVIP套餐',
    theme: 'vip-theme-svip',
    textColor: '#C4CFF6',
    agreement: 'vip',
    showBtn: false,
    payApi: 'vip',
  },
  [MODES.NONE]: {
    title: '会员开通',
    theme: '',
    textColor: '#333',
    agreement: 'vip',
    showBtn: false,
    payApi: '',
  },
}

// 将 memberStore 数据源注入, 得到完整 config
const _buildModeConfig = () => ({
  ...MODE_CONFIG,
  [MODES.PLUS_UPGRADE_VIP]: { ...MODE_CONFIG[MODES.PLUS_UPGRADE_VIP], src: memberStore.plusUpgradeInfo },
  [MODES.PLUS]:             { ...MODE_CONFIG[MODES.PLUS],             src: memberStore.plusCardInfo },
  [MODES.VIP]:              { ...MODE_CONFIG[MODES.VIP],              src: memberStore.vipCardInfo },
  [MODES.SVIP]:             { ...MODE_CONFIG[MODES.SVIP],             src: memberStore.vipCardInfo },
  [MODES.NONE]:             { ...MODE_CONFIG[MODES.NONE],             src: null },
})

// ================================================================
// Computed
// ================================================================

// 当前展示的会员类型
const currentType = computed(() => equityList.value[current.value]?.type || '')

// 是否 plus 升级 vip 场景
const isPlusUpgrade = computed(() => vipType.value === TYPE.PAID && currentType.value === TYPE.PAID)

// 根据当前状态计算 memberMode
const memberMode = computed(() => {
  if (isPlusUpgrade.value) return MODES.PLUS_UPGRADE_VIP
  return typeToMode(currentType.value)
})

// 查表: 当前 mode 的完整配置对象 (含 src / title / theme / ...)
const modeConfig = computed(() => _buildModeConfig()[memberMode.value])

// —— 以下 computed 全部从 modeConfig 取值 ——

// 开卡礼列表
const couponList = computed(() => modeConfig.value.src?.couponList || [])

// 当前场景的卡列表首项 (含 discountPrice / availableTime / cardCode)
const currentCard = computed(() => modeConfig.value.src?.cardList?.[0] || {})

// 弹窗标题
const popupTitle = computed(() => modeConfig.value.title)

// 是否显示开通/续费按钮
const showBottomBtn = computed(() => modeConfig.value.showBtn)

// 协议
const isPlusAgreement = computed(() => modeConfig.value.agreement === 'plus')
const agreementTitle = computed(() =>
  isPlusAgreement.value ? '同城酒库PLUS会员用户协议' : '同城酒库VIP会员用户协议'
)

// 主题 class
const themeClass = computed(() => modeConfig.value.theme)
// 主题文字颜色 (供子组件的 uni-icons 等需要传 color prop 的元素使用)
const themeTextColor = computed(() => modeConfig.value.textColor || '#333')

// 卡片列表：按 vipType 从全量数组中过滤出对应展示的卡片（按 type 过滤, 不依赖索引顺序）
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

const openPopup = () => {
  popupShow.value = true
}

// 弹窗打开时默认选第一项, 关闭时重置
watch(popupShow, (val) => {
  if (val) {
    const first = couponList.value.find(i => i.couponStatus) || couponList.value[0]
    selectedGiftId.value = first?.couponId ?? null
  } else {
    selectedGiftId.value = null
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
    // payApi 由 modeConfig 决定: 'plus' | 'vip' | 'upgradeVip'
    const apiMap = { plus: rechargePlus, vip: rechargeVip, upgradeVip: rechargePlusUpgradeVip }
    const payData = await apiMap[modeConfig.value.payApi](params)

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
  popupShow.value = true
}

onMounted(() => uni.$on('locationUpdated', handleLocationUpdate))
onBeforeUnmount(() => uni.$off('locationUpdated', handleLocationUpdate))
</script>

<style src="./vip.css"></style>
