<template>
  <view class="rights">
    <!-- 标题行 -->
    <view class="rights-head">
      <view class="rights-title">{{ rightsName }}</view>
      <view class="rights-more" @click="$emit('navigate', '权益详情')">
        <text>查看权益详情</text>
        <text>›</text>
      </view>
    </view>

    <!-- 权益方卡 grid -->
    <view class="rights-grid">
      <view class="rc" v-for="(item, idx) in rightsList" :key="idx" @click="$emit('item-click', item)">

        <!-- 体验卡（sort=6，插在最前面） -->
        <template v-if="item.sort === '6' && item.isExperience">
          <view class="rc-exp">
            <view class="rc-exp-title">{{ userStore.vipType === 'plus' ? 'PLUS' : 'VIP' }}会员体验卡</view>
            <view class="rc-exp-desc">已分享{{ useCount }}张 / 还有{{ allCount - useCount }}张</view>
            <button class="rc-exp-btn" open-type="share">分享</button>
          </view>
        </template>

        <!-- 生日礼遇（sort=7，带领取按钮） -->
        <template v-else-if="item.sort === '7' && item.title === '生日礼遇'">
          <view class="rc-item">
            <image class="rc-icon" :src="imgPrefix + item.simUrl" mode="aspectFill" />
            <view class="rc-title">{{ item.title }}</view>
            <view class="rc-desc">{{ item.desc || '优惠券包' }}</view>
            <view class="rc-cta">领取</view>
          </view>
        </template>

        <!-- 普通权益 -->
        <template v-else>
          <view class="rc-item">
            <image class="rc-icon" :src="imgPrefix + item.simUrl" mode="aspectFill" />
            <view class="rc-title">{{ item.title }}</view>
            <view class="rc-desc">{{ item.desc || '' }}</view>
          </view>
        </template>

      </view>
    </view>

    <!-- SVIP 专属客服按钮 -->
    <view v-if="userStore.vipType === 'svip'" class="rights-svip-kefu" @click="$emit('navigate', '客服')">
      立即联系专人
    </view>
  </view>
</template>

<script setup>
import { useUserStore } from '@/store/user'

defineProps({
  rightsName: { type: String, default: '我的权益' },
  rightsList: { type: Array, default: () => [] },
  rightsRightImage: { type: [Number, String], default: '' },
  useCount: { type: Number, default: 0 },
  allCount: { type: Number, default: 0 },
  imgPrefix: { type: String, required: true },
})

defineEmits(['item-click', 'navigate'])
const userStore = useUserStore()
</script>

<style scoped></style>
