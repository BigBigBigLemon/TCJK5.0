<template>
  <view class="rights">
    <!-- 标题栏 -->
    <view class="title-box flex-between" @click="goEquity">
      <view class="title font-w900">专属权益</view>
      <view class="desc text-sm" :style="{ color: textColor }">查看权益详情<uni-icons type="right" size="14"
          :color="textColor" /></view>
    </view>

    <!-- 权益方卡: 两列 -->
    <view class="rights-content">
      <view class="col-left">
        <view v-for="item in splitLR.L" :key="item.sort" class="img-item" @click="onRightsItemClick(item)">
          <image class="card-img"
            :src="(item.title.includes('体验卡') && props.rightsInfo.list !== null) ? `${imgPrefix}wxa4.0/vipCode/${memberType === 'PAID_MEMBER' ? 'plusCardBg' : 'vipCardBg'}.png` : imgPrefix + item.simUrl"
            mode="aspectFill" />
          <view v-if="item.title.includes('体验卡') && props.rightsInfo.list !== null" class="text-overlay"
            :style="{ color: memberType === 'PAID_MEMBER' ? '#523900' : '#402913' }">
            <view class="card-title yahei-font">{{ memberType === 'PAID_MEMBER' ? 'PLUS' : 'VIP' }}会员体验卡</view>
            <view class="card-count">
              <text>已分享</text>
              <view class="count-num num-font">{{ rightsInfo?.useCount || 0 }}</view>
              <text>张</text>
              <text>还有</text>
              <view class="count-num num-font">{{ (rightsInfo?.allCount || 0) - (rightsInfo?.useCount || 0) }}</view>
              <text>张</text>
            </view>
          </view>
        </view>
      </view>
      <view class="col-right">
        <view v-for="item in splitLR.R" :key="item.sort" class="img-item" @click="onRightsItemClick(item)">
          <image class="card-img" :src="imgPrefix + item.simUrl" mode="aspectFill" />
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { toast } from '@/utils'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX

const props = defineProps({
  rightsInfo: { type: Object, default: () => { } },
  textColor: { type: String, default: '#333' },
  memberType: { type: String, default: '' },
})
// 一次遍历分左右列, 模板里直接用 splitLR.L / splitLR.R
const splitLR = computed(() =>
  (props.rightsInfo?.svr || []).reduce((acc, item, i) => {
    const g = Math.floor(i / 3), k = i % 3
    const isEvenGroup = g % 2 === 0
      ; (isEvenGroup ? (k === 0 ? acc.L : acc.R) : (k === 2 ? acc.R : acc.L)).push(item)
    return acc
  }, { L: [], R: [] })
)

const goEquity = () => {
  uni.navigateTo({
    url: `/pages-sub/vip/equity?memberType=${props.memberType}`,
  })
}

// ================================================================
// 事件回调
// ================================================================
const onRightsItemClick = async (item) => {
  if (item.title.includes('体验卡') && props.rightsInfo.list !== null) toast('分享体验卡')
  if (item.title === '生日礼遇') {
    const status = props.rightsInfo?.birthdayCouponStatus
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
    emit('birthday-click', item)
  }
  if (item.title === '活跃礼') {
    emit('active-gift-click', item)
  }
}


defineExpose({
  goEquity,
})

const emit = defineEmits(['birthday-click', 'active-gift-click'])
</script>

<style scoped>
.rights {
  margin: 0 32rpx;
  padding-bottom: 160rpx;
  box-sizing: border-box;
}

.title-box {
  height: 92rpx;
}

.desc {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

/* ===== Flex 两列 ===== */
.rights-content {
  display: flex;
  gap: 24rpx;
}

.col-left,
.col-right {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.img-item {
  position: relative;
  height: 150rpx;
  border-radius: 16rpx;
  overflow: hidden;
}

.card-img {
  width: 100%;
  height: 100%;
}

/* 文字覆盖层: 盖在图片上方, 底部左对齐 */
.text-overlay {
  position: absolute;
  top: 32rpx;
  left: 20rpx;
  bottom: 0;
  right: 0;
  z-index: 1;
}

.card-title {
  font-size: 27rpx;
  font-weight: 700;
}

.card-count {
  margin-top: 12rpx;
  font-size: 24rpx;
  display: flex;
  align-items: center;
  gap: 4rpx;
}

.count-num {
  font-size: 24rpx;
  font-weight: 700;
}

/* 大卡 (324rpx = 150rpx*2 + gap 24rpx) */
.col-left .img-item:nth-child(3n+1) {
  height: 324rpx;
}

.col-right .img-item:nth-child(3n) {
  height: 324rpx;
}
</style>
