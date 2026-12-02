<template>
  <view class="root">
    <custom-navbar title="权益详情" />
    <view class="list">
      <view class="list-item" v-for="item in rightsActData.svr" :key="item.sort" @click="cardItemClick(item)">
        <view class="title-box">
          <image v-if="!isMemberOpened" class="lock-icon" :src="lockIcon" mode="widthFix" />
          <text class="title">{{ item.title }}</text>
        </view>
        <view class="list-cont">
          <!-- 体验卡可领取状态 -->
          <view class="exp-card" :class="expCardClass" v-if="isExperienceCard(item)">
            <view class="exp-title">
              {{ expCardLabel }}体验卡
              <text class="exp-badge">仅可赠送</text>
            </view>
            <view class="exp-text">
              已被领取<text class="exp-count">{{ rightsActData.useCount }}</text>张 / {{ rightsActData.allCount }}张
            </view>
            <view class="exp-time" v-if="firstListDate">有效期：{{ firstListDate.effectiveDate }}-{{ firstListDate.deadlineDate }}</view>
            <button
              class="exp-btn"
              open-type="share"
              :disabled="rightsActData.useCount === rightsActData.allCount"
              @click.stop
            >立即赠送</button>
            <image class="exp-img" :src="expCardImg" mode="widthFix" />
          </view>

          <!-- 普通权益卡片大图 -->
          <image v-else class="cont-image" lazy-load :lazy-load-margin="0" :src="imgPrefix + item.bigUrl" mode="widthFix" />
        </view>
      </view>
    </view>

    <!-- 立即联系专人 (仅 SVIP) -->
    <view class="kefu-btn" v-if="memberType === 'SVIP_MEMBER'" @click="contactService">
      <image class="kefu-icon" lazy-load :lazy-load-margin="0" :src="kefuIcon" mode="aspectFill" />
      <text class="kefu-desc">立即联系专人</text>
    </view>

    <!-- 活跃礼弹窗 -->
    <DialogActiveGift v-model:show="activeGiftShow" />
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad, onShareAppMessage } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { useDepotStore } from '@/store/depot'
import { useMemberStore } from '@/store/member'
import { sendBirthdayCoupon } from '@/api/coupon'
import { toast } from '@/utils'
import DialogActiveGift from '@/pages/vip/components/DialogActiveGift.vue'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const userStore = useUserStore()
const depotStore = useDepotStore()
const memberStore = useMemberStore()

// ========== 常量 ==========
const TYPE = {
  NORMAL: 'NORMAL_MEMBER',
  PAID: 'PAID_MEMBER',
  VIP: 'VIP_MEMBER',
  FRANCHISEE: 'FRANCHISEE_MEMBER',
  SVIP: 'SVIP_MEMBER',
}
const VIP_FAMILY = [TYPE.VIP, TYPE.FRANCHISEE]

/** 会员类型 → 体验卡缩略图文件名 / 背景色 / 分享 title 映射 */
const EXP_CARD_CONFIG = {
  [TYPE.PAID]:      { label: 'PLUS', file: 'plusCard',  bg: 'exp-card--plus',  share: 'PLUS' },
  [TYPE.VIP]:       { label: 'VIP',  file: 'vipCard',   bg: 'exp-card--vip',   share: 'VIP' },
  [TYPE.FRANCHISEE]:{ label: 'VIP',  file: 'vipCard',   bg: 'exp-card--vip',   share: 'VIP' },
  [TYPE.SVIP]:      { label: 'SVIP', file: 'svipCard',  bg: 'exp-card--svip',  share: 'SVIP' },
}

// ========== 状态 ==========
const memberType = ref('')
const rightsActData = ref({ svr: [] })
const activeGiftShow = ref(false)

// ========== 计算属性 ==========
/** 当前登录用户的会员类型 (后端原始值, 如 'SVIP_MEMBER') */
const userVipType = computed(() => userStore.userInfo?.type || TYPE.NORMAL)

/**
 * 开通状态 —— memberType (页面目标) vs userVipType (用户当前)
 *   规则: 相等即开通; VIP_MEMBER 时 FRANCHISEE_MEMBER 也算开通
 */
const isMemberOpened = computed(() => {
  const mt = memberType.value
  const ut = userVipType.value
  if (mt === ut) return true
  if (mt === TYPE.VIP && VIP_FAMILY.includes(ut)) return true
  return false
})

/** 生日礼领取状态, 从权益数据取 */
const birthdayCouponStatus = computed(() => rightsActData.value.birthdayCouponStatus)

/** 体验卡配置 —— 按当前页面目标会员类型取 */
const expCardConfig = computed(() => EXP_CARD_CONFIG[memberType.value])

/** 体验卡名称前缀 (PLUS / VIP / SVIP) */
const expCardLabel = computed(() => expCardConfig.value?.label || 'VIP')

/** 体验卡缩略图 URL */
const expCardImg = computed(() => expCardConfig.value
  ? `${imgPrefix}wxa4.0/vipCode/${expCardConfig.value.file}.png`
  : '')

/** 体验卡背景色类 */
const expCardClass = computed(() => expCardConfig.value?.bg || '')

/** 权益数据里第一张体验卡的有效期 */
const firstListDate = computed(() => rightsActData.value.list?.[0])

// ========== 资源 URL ==========
const lockIcon = `${imgPrefix}wxa4.0/other/lockColor.png`
const kefuIcon = `${imgPrefix}wxa4.0/other/service-white.png`

// ========== 生命周期 ==========
onLoad((option) => {
  memberType.value = option.memberType || ''
  const cached = memberStore.getEquityItemByType(memberType.value)
  if (cached) {
    rightsActData.value = cached
  }
})

onShareAppMessage(() => {
  if (!rightsActData.value.list?.length) return {}
  const cfg = expCardConfig.value
  if (!cfg) return {}

  const urlParams = {
    cardType: rightsActData.value.list?.[0]?.cardType || '',
    donateId: userStore.memberId,
    depotCode: depotStore.recommendDepot?.depotCode || '',
  }
  const shareUrl = encodeURIComponent(
    `https://tcjk.com/memberRights/getVIP.html?needLogin=true&client=WXA`
    + `&cardTyp=${urlParams.cardType}&depotCode=${urlParams.depotCode}`
    + `&donateId=${urlParams.donateId}&customerId=${userStore.customerId}`
  )
  return {
    title: `送您一张${cfg.share}会员体验卡,快来领取吧！`,
    path: `/pages-sub/common/webview?url=${shareUrl}`,
    imageUrl: `${imgPrefix}wxa4.0/vip/${cfg.file.replace('Card', 'Share')}.png`,
  }
})

// ========== 方法 ==========

/** 是否体验卡 (满足可领取的条件) */
const isExperienceCard = (item) => {
  return item.title?.includes('体验卡')
    && !isMemberOpened.value
    && userVipType.value !== TYPE.NORMAL
}

/** 点击权益卡片 — 分发到对应处理 */
const cardItemClick = (item) => {
  if (item.title.includes('体验卡')) return
  if (item.title === '生日礼遇') return handleBirthdayCoupon(item)
  if (item.title === '活跃礼') return openActiveGift()
}

/** 生日礼遇完整状态机 */
const handleBirthdayCoupon = async (item) => {
  const status = birthdayCouponStatus.value
  if (status == null) return toast('不满足领取条件')
  if (status === 'BIRTHDAY_INFO_NOT_INCOMPLETE') {
    uni.showModal({
      content: '您还没有完善生日信息，请完善生日信息再领取',
      confirmText: '去完善',
      success: r => { if (r.confirm) uni.navigateTo({ url: '/pages-sub/user/userInfo/userInfo.vue' }) },
    })
    return
  }
  if (status === 'RECEIVED') return toast('已领取生日礼')
  try { await sendBirthdayCoupon(item); toast('领取成功') } catch (_) { }
}

/** 打开活跃礼弹窗 */
const openActiveGift = () => {
  activeGiftShow.value = true
}

/** 联系客服 */
const contactService = () => {
  const url = encodeURIComponent('https://kf.tcjk.com/index/index/chat?client=wxa')
  uni.navigateTo({ url: `/pages-sub/common/webview?url=${url}` })
}
</script>

<style scoped>
.root {
  padding: 32rpx 32rpx 100rpx;
  background-color: #fff;
}

/* 权益列表 */
.list-item {
  margin-top: 48rpx;
}

.list-item:first-child {
  margin-top: 0;
}

.title-box {
  display: flex;
  align-items: center;
}

.lock-icon {
  width: 28rpx;
  margin-right: 4rpx;
  margin-bottom: 8rpx;
}

.title {
  color: #111;
  font-size: 28rpx;
  font-weight: 700;
}

.list-cont {
  margin-top: 24rpx;
  overflow: hidden;
  border-radius: 16rpx;
}

.cont-image {
  width: 100%;
  display: block;
}

/* ========== 体验卡可领取状态 ========== */
.exp-card {
  position: relative;
  padding: 32rpx;
  border-radius: 16rpx;
  background: #F5F5F5;
}

.exp-card--plus {
  background: #FFF6EB;
}

.exp-card--vip {
  background: #FFF6EB;
}

.exp-card--svip {
  background: linear-gradient(66deg, #EFEEFF 20.58%, #D0DAFF 57.69%, #FFFBF4 86.56%), #FFF6EB;
}

.exp-title {
  display: flex;
  align-items: center;
  line-height: 42rpx;
  color: #111;
  font-size: 28rpx;
  font-weight: 700;
}

.exp-badge {
  margin-left: 16rpx;
  padding: 6rpx 12rpx;
  border: 1rpx solid #241DC2;
  border-radius: 24rpx 12rpx 2rpx 24rpx;
  color: #241DC2;
  font-size: 20rpx;
  line-height: 1;
}

.exp-text {
  padding-top: 8rpx;
  color: #757575;
  font-size: 24rpx;
  font-weight: 500;
  line-height: 36rpx;
}

.exp-count {
  color: #241DC2;
  padding: 0 10rpx;
}

.exp-card--plus .exp-count,
.exp-card--vip .exp-count {
  color: #111;
}

.exp-time {
  padding-top: 30rpx;
  color: #757575;
  font-size: 20rpx;
}

.exp-btn {
  width: 120rpx;
  height: 48rpx;
  margin-top: 16rpx;
  border-radius: 16rpx;
  background: #241DC2;
  color: #fff;
  font-size: 20rpx;
  font-weight: 500;
  line-height: 48rpx;
  padding: 0;
  border: none;
}

.exp-btn::after {
  border: none;
}

.exp-btn[disabled] {
  background: #C0BFBF;
  color: #fff;
}

.exp-img {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 175rpx;
  height: 175rpx;
}

/* 客服按钮 */
.kefu-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 120rpx;
  margin-top: 20rpx;
  background-image: url('https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/kefu-btn-bg.png');
  background-size: 100% 100%;
}

.kefu-icon {
  width: 44rpx;
  height: 44rpx;
  margin-right: 20rpx;
}

.kefu-desc {
  font-weight: 500;
  color: #fff;
}
</style>
