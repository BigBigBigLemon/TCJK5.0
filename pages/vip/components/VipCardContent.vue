<template>
  <view class="cc">
    <!-- 背景图 -->
    <image class="cc-bg" :src="config.contBg" mode="widthFix" />

    <!-- tag 角标 -->
    <view v-if="tagtStatus !== 'hidden'" class="cc-tag" :class="{ expired: tagtStatus === 'expired' }">
      <image v-if="tagtStatus === 'locked' && config.tagt.lockedIcon" :src="`${imgPrefix}wxa4.0/other/${config.tagt.lockedIcon}`" mode="widthFix" />
      <text>{{ tagtStatus === 'owned' ? config.tagt.owned : tagtStatus === 'locked' ? config.tagt.locked : config.tagt.expiredText }}</text>
    </view>

    <!-- 大标题 -->
    <view class="cc-title">{{ config.title }}</view>

    <!-- 副标题 -->
    <view v-if="config.subtitle" class="cc-subtitle">{{ config.subtitle }}</view>

    <!-- 状态区分区渲染 3 种情况 -->

    <!-- ① 已开通：saved 金额区 -->
    <view v-if="config.vipCard.show && isOwned && !isExpired" class="cc-saved">
      <view class="cc-saved-head">
        <image :src="`${imgPrefix}wxa4.0/other/${config.vipCard.coinIcon}`" mode="widthFix" />
        <text>{{ config.vipCard.savedLabel }}</text>
      </view>
      <view class="cc-saved-body">
        <view class="cc-saved-amount">￥{{ (activeInfo.discountMoney || 0) / 100 }}</view>
        <view class="cc-saved-btn" @click="$emit('view-save-detail', config.vipCard.saveDetailMemberType)">查看每单节省明细</view>
      </view>
    </view>

    <!-- ② 已过期：过期提示 -->
    <view v-if="config.vipCard.show && isExpired" class="cc-expired">已过期 {{ activeInfo.discountDays }} 天</view>

    <!-- ③ 未开通：CTA 横条 -->
    <view v-if="config.cta.show && !isOwned" class="cc-cta">
      <view class="cc-cta-left">
        <text class="cc-cta-price">¥{{ config.cta.price }}</text>
        <text class="cc-cta-desc">{{ config.cta.desc }}</text>
      </view>
      <view class="cc-cta-right">立即开通 ›</view>
    </view>

    <!-- 同城当前等级 banner -->
    <view v-if="config.localBanner.show && isOwned" class="cc-local">
      <view class="cc-local-left">● {{ config.localBanner.text }}</view>
      <view class="cc-local-right">
        <text>预计每年省 ¥{{ config.localBanner.saveAmount }}</text>
        <text>立即升级 ›</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'

/**
 * config 由外层 VipCardSwiper.getCardConfig() 生成
 * 包含: contBg / title / subtitle / tagt / vipCard / cta / localBanner
 */
const props = defineProps({
  config: { type: Object, required: true },
  isOwned: { type: Boolean, default: false },
  activeInfo: { type: Object, default: () => ({}) },
  imgPrefix: { type: String, required: true },
})

defineEmits(['view-save-detail'])

/** tagt 状态机: owned / locked / expired / hidden */
const tagtStatus = computed(() => {
  if (props.config.tagt.showOwnedOnly) return props.isOwned ? 'owned' : 'hidden'
  if (props.isOwned) return 'owned'
  if (props.config.tagt.showExpired && props.activeInfo?.memberExpire) return 'expired'
  if (props.config.tagt.showLocked) return 'locked'
  return 'hidden'
})

const isExpired = computed(() =>
  props.config.vipCard.show && props.config.vipCard.hasExpired && props.activeInfo?.memberExpire
)
</script>

<style scoped></style>
