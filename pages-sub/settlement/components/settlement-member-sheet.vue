<template>
  <half-sheet v-model:show="visible" :title="''" :show-close="false" max-height="80vh">
    <view class="st-popup-close" @click="visible = false">
      <uni-icons type="closeempty" size="36" color="#111"></uni-icons>
    </view>
    <text class="st-popup-title">开通PLUS会员套餐</text>

    <scroll-view scroll-y type="list" class="member-scroll">
      <view
        class="member-card"
        v-for="(card, index) in cardList"
        :key="card.cardCode || index"
        :class="{ 'member-card--active': index === selectedIndex }"
        @click="selectedIndex = index"
      >
        <view class="member-card-info">
          <text class="member-card-name">{{ card.cardName || 'PLUS会员' }}</text>
          <text class="member-card-desc">{{ card.availableTime || '365天' }}</text>
        </view>
        <view class="member-card-price">
          <text class="member-price"><text class="member-yen">￥</text>{{ formatMoney(card.discountPrice) }}</text>
          <text class="member-origin" v-if="card.cardPrice && card.cardPrice !== card.discountPrice">
            ￥{{ formatMoney(card.cardPrice) }}
          </text>
        </view>
        <view class="st-checkbox" :class="index === selectedIndex ? 'st-checkbox--checked' : ''"></view>
      </view>
      <empty-data v-if="!cardList.length" first-line="暂无可售会员套餐" />

      <view class="member-agree" @click="agreed = !agreed">
        <view class="st-checkbox" :class="agreed ? 'st-checkbox--checked' : ''"></view>
        <text class="member-agree-text">同意《会员服务协议》</text>
      </view>
    </scroll-view>

    <view class="st-btn-view">
      <view class="st-btn" :class="{ 'st-btn--disabled': !agreed || !selectedCard }" @click="handleConfirm">立即开通</view>
    </view>
  </half-sheet>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { formatMoney, toast } from '@/utils'
import { useSettlementStore, useMemberStore, useLocateStore } from '@/store'

/** PLUS 会员开通弹层 (按钮与卡片复用旧会员弹窗视觉) */
const props = defineProps({ show: { type: Boolean, default: false } })
const emit = defineEmits(['update:show', 'success'])

const settlementStore = useSettlementStore()
const memberStore = useMemberStore()
const locateStore = useLocateStore()

const visible = computed({
  get: () => props.show,
  set: (val) => emit('update:show', val),
})
const cardList = ref([])
const selectedIndex = ref(0)
const agreed = ref(false)
const selectedCard = computed(() => cardList.value[selectedIndex.value] || null)

watch(() => props.show, async (val) => {
  if (val) {
    agreed.value = false
    selectedIndex.value = 0
    const bm = locateStore.bMapLocation || {}
    await memberStore.fetchPlusCardInfo({
      lat: bm.lat,
      lon: bm.lng,
      depotCode: settlementStore.storeData?.depotCode,
    })
    cardList.value = memberStore.plusCardInfo?.cardList || []
  }
})

const handleConfirm = async () => {
  if (!agreed.value || !selectedCard.value) return
  await settlementStore.purchaseMemberAction({
    card: selectedCard.value,
    handler: '',
    coupon: null,
    type: true,
  })
  toast('会员开通成功')
  visible.value = false
  emit('success')
}
</script>

<style scoped>
.member-scroll {
  max-height: 720rpx;
  padding: 0 32rpx;
}
.member-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 32rpx;
  margin-top: 24rpx;
  border-radius: 12rpx;
  border: 2rpx solid #f5f5f5;
  background-color: #f5f5f5;
}
.member-card--active {
  border-color: #241dc2;
  background-color: #eff4fe;
}
.member-card-info {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}
.member-card-name {
  font-size: 28rpx;
  font-weight: 600;
  color: #111;
}
.member-card-desc {
  font-size: 20rpx;
  color: #999;
}
.member-card-price {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  margin-right: 16rpx;
}
.member-price {
  font-size: 36rpx;
  font-weight: 700;
  color: #241dc2;
}
.member-yen {
  margin-right: 2rpx;
  font-size: 20rpx;
  font-weight: 700;
}
.member-origin {
  font-size: 20rpx;
  color: #757575;
  text-decoration: line-through;
}
.member-agree {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin: 32rpx 0;
}
.member-agree-text {
  font-size: 24rpx;
  color: #666;
}
.st-btn--disabled {
  opacity: 0.5;
}
</style>
