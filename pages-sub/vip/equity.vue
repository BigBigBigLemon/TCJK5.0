<template>
  <view class="root">
    <custom-navbar title="权益详情" />
    <view class="list">
      <view class="list-item" v-for="item in rightsActData.svr" :key="item.sort" @click="cardItemClick(item)">
        <view class="title-box">
          <image v-if="!isMemberOpened":src="`${imgPrefix}wxa4.0/other/lockColor.png`" mode="widthFix"></image>
          <view class="title">{{ item.title }}</view>
        </view>
        <view class="list-cont">
          <image lazy-load :lazy-load-margin="0" :src="imgPrefix + item.bigUrl" mode="widthFix" />
        </view>
      </view>
    </view>

    <!-- 立即联系专人 (仅 SVIP) -->
    <view class="kefu-btn" v-if="memberType === 'SVIP_MEMBER'" @click="contactService">
      <image class="kefu-icon" lazy-load :lazy-load-margin="0" :src="kefuIcon" mode="aspectFill" />
      <text class="kefu-desc">立即联系专人</text>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad, onShareAppMessage } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { useDepotStore } from '@/store/depot'
import { useMemberStore } from '@/store/member'
import { sendBirthdayCoupon } from '@/api/vip'
import { toast } from '@/utils'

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

// ========== 状态 ==========
const memberType = ref('')
const rightsActData = ref({ svr: [] })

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
  // 特殊: VIP 和 FRANCHISEE 视为同一族
  if (mt === TYPE.VIP && VIP_FAMILY.includes(ut)) return true
  return false
})

// ========== 资源 URL ==========
const lockIcon = `${imgPrefix}wxa4.0/other/lockColor.png`
const kefuIcon = `${imgPrefix}wxa4.0/other/service-white.png`

// ========== 生命周期 ==========
onLoad((option) => {
  memberType.value = option.memberType || ''
  const cached = memberStore.getEquityItemByType(memberType.value)
  if (cached) {
    rightsActData.value = cached
    return
  }
})

// ========== 方法 ==========

/** 点击卡片 */
const cardItemClick = (item) => {
  console.log(item.sort)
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

.title-box image {
  width: 32rpx;
  margin-right: 4rpx;
}

.title-box .title {
  color: #111;
  font-size: 28rpx;
  font-weight: 700;
}

.list-cont {
  margin-top: 24rpx;
  overflow: hidden;
  border-radius: 16rpx;
}

.list-cont image {
  width: 100%;
  display: block;
}

/* 体验卡区域 */
.experience {
  background: #F5F5F5;
  border-radius: 12rpx;
  padding: 32rpx;
  position: relative;
}

.experience.vip-card {
  background: #FFF6EB;
}

.experience.svip-card {
  background: linear-gradient(66deg, #EFEEFF 20.58%, #D0DAFF 57.69%, #FFFBF4 86.56%), #FFF6EB;
}

.experience-title {
  color: #111;
  font-size: 28rpx;
  font-weight: 700;
  line-height: 42rpx;
}

.experience-title::after {
  content: '仅可赠送';
  display: inline-block;
  color: #241DC2;
  font-size: 20rpx;
  padding: 6rpx 12rpx;
  border-radius: 24rpx 12rpx 2rpx 24rpx;
  border: 1rpx solid #241DC2;
  margin-left: 16rpx;
  line-height: 1;
}

.experience-text-box {
  color: #757575;
  font-size: 24rpx;
  font-weight: 500;
  line-height: 36rpx;
  padding-top: 8rpx;
}

.experience-text-box text {
  color: #241DC2;
}

.experience-time {
  color: #757575;
  font-size: 20rpx;
  padding-top: 30rpx;
}

.experience-btn {
  width: 120rpx;
  height: 48rpx;
  border-radius: 16rpx;
  background: #241DC2;
  margin-top: 16rpx;
  color: #fff;
  font-weight: 500;
  font-size: 20rpx;
  padding: 0;
  border: none;
}

.experience-btn::after {
  border: none;
}

.experience image {
  width: 175rpx;
  height: 175rpx;
  position: absolute;
  right: 0;
  bottom: 0;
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
