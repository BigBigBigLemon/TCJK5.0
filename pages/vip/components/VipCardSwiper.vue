<template>
  <!-- 卡片外层（带背景图）-->
  <view class="card" :style="{ backgroundImage: topBg }">

    <!-- 权益细则悬浮按钮（PLUS/VIP 未开通时显示）-->
    <view v-if="showRightsBtn" class="card-rights-btn" @click="$emit('open-rights')">权益细则 ›</view>

    <!-- swiper：当前身份对应的可选卡列表 -->
    <swiper class="card-swiper" :current="current" @change="onSwiperChange">
      <swiper-item v-for="(item, idx) in vipList" :key="idx">
        <view class="card-item">
          <view class="card-inner">

            <!-- 卡片内部（tag / 标题 / 副标题 / CTA 横条） -->
            <VipCardContent
              :config="getCardConfig(item)"
              :is-owned="getIsOwned(item)"
              :active-info="getActiveInfo(item)"
              :img-prefix="imgPrefix"
              @view-save-detail="(t) => $emit('view-save-detail', t)"
            />

            <!-- 底部有效期 + 操作按钮 -->
            <view v-if="showBottomBar" class="card-bottom">
              <text>{{ validityText || '' }}</text>
              <text v-if="bottomBtn.show" @click="$emit('bottom-btn-click')">{{ bottomBtn.text }}</text>
            </view>

          </view>
        </view>
      </swiper-item>
    </swiper>
  </view>
</template>

<script setup>
import VipCardContent from './VipCardContent.vue'
import { useUserStore } from '@/store/user'

const props = defineProps({
  vipList: { type: Array, required: true },
  current: { type: Number, required: true },
  topBg: { type: String, required: true },
  showRightsBtn: { type: Boolean, default: false },
  plusData: { type: Object, default: () => ({}) },
  vipData: { type: Object, default: () => ({}) },
  isSvipShowingVipBg: { type: Boolean, default: false },
  validityText: { type: String, default: '' },
  bottomBtn: { type: Object, default: () => ({ show: false }) },
  showBottomBar: { type: Boolean, default: true },
  imgPrefix: { type: String, required: true },
})

const emit = defineEmits(['update:current', 'bottom-btn-click', 'view-save-detail', 'open-rights'])
const userStore = useUserStore()

const onSwiperChange = (e) => { emit('update:current', e.detail.current) }

const getIsOwned = (cardType) => {
  const t = userStore.vipType
  if (cardType === 'PLUS会员') return t === 'plus'
  if (cardType === 'VIP会员') return t === 'vip'
  if (cardType === 'SVIP会员') return t === 'svip'
  return true
}

const getActiveInfo = (cardType) => {
  const data = cardType === 'PLUS会员' ? props.plusData : props.vipData
  return data?.memberSimpleInfoVo || data || {}
}

/** 卡类型 → 统一 config 对象（VipCardContent 消费） */
const getCardConfig = (cardType) => {
  const P = props
  const contBgFile = {
    '同城会员': 'vip.png',
    'PLUS会员': 'vipPlus.png',
    'VIP会员': P.isSvipShowingVipBg ? 'svip.png' : 'cvip.png',
    'SVIP会员': 'ssvip.png',
  }[cardType] || 'vip.png'

  return {
    contBg: `${P.imgPrefix}wxa4.0/vip/${contBgFile}`,
    title: cardType,
    subtitle: {
      '同城会员': '已享服务 会员专属特权',
      'PLUS会员': '稳赚不赔 会员省不完全退',
      'VIP会员': '稳赚不赔 会员省不完全退',
      'SVIP会员': '至尊特权 专享尊贵服务',
    }[cardType] || '',
    tagt: {
      owned: '当前等级', locked: '待开通', expiredText: '已过期',
      showOwnedOnly: cardType === '同城会员',
      showLocked: cardType !== '同城会员',
      showExpired: cardType === 'PLUS会员' || cardType === 'VIP会员',
      lockedIcon: cardType === 'PLUS会员' ? 'lock3.png'
        : cardType === 'VIP会员' ? 'lock2.png' : null,
    },
    vipCard: {
      show: cardType !== '同城会员',
      hasExpired: cardType === 'PLUS会员' || cardType === 'VIP会员',
      coinIcon: { 'PLUS会员': 'coin.png', 'VIP会员': 'vip_coin.png', 'SVIP会员': 'svip_coin.png' }[cardType],
      savedLabel: '已为您省下',
      colorClass: cardType === 'PLUS会员' ? 'vip-card-plus'
        : cardType === 'VIP会员' ? 'vip-card-vip' : '',
      saveDetailMemberType: { 'PLUS会员': 'PAID_MEMBER', 'VIP会员': 'FRANCHISEE_MEMBER', 'SVIP会员': 'SVIP_MEMBER' }[cardType],
    },
    cta: {
      show: true,
      price: cardType === 'PLUS会员' ? '128' : cardType === 'VIP会员' ? '128' : '',
      desc: cardType === 'PLUS会员' ? '付费订阅即可享受9折优惠'
        : cardType === 'VIP会员' ? '付费订阅即可享受8.5折优惠' : '',
    },
    localBanner: {
      show: cardType === '同城会员',
      text: '已享受过 5 次免费配送服务',
      saveAmount: '999',
    },
  }
}
</script>

<style scoped></style>
