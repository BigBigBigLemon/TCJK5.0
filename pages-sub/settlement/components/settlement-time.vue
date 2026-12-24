<template>
  <view>
    <!-- 打烊倒计时 (旧 countdown 组件视觉) -->
    <view class="countdown-bar" v-if="shouldShowCountdown">
      <text class="countdown-text">本店<text class="countdown-time">{{ countdownText }}</text>后打烊</text>
    </view>

    <!-- 三方物流: 单独一行白卡 -->
    <view class="third-row" v-if="from === 'waisong' && isThirdTransport" @click="emit('selectExpress')">
      <text class="third-label">送货物流</text>
      <view class="third-right">
        <text class="third-value" :class="{ 'st-placeholder': !expressName }">
          {{ expressName || '请选择送货物流' }}
        </text>
        <text class="third-fee" v-if="expressName && expressAmount">¥{{ formatMoney(expressAmount) }}</text>
        <view class="st-arrow-right"></view>
      </view>
    </view>

    <!-- 送达 / 自取时间 (旧 .timebox + DeliverTime) -->
    <view class="timebox" v-if="!(from === 'waisong' && isThirdTransport)">
      <text class="timebox-label">{{ from === 'ziqu' ? '自取' : '送达' }}时间</text>
      <view class="deliver-time">
        <view class="time-display" @click="openTimeSheet">
          <text class="selected-time">{{ selectedText }}</text>
          <view class="st-arrow-right5"></view>
        </view>
      </view>
    </view>

    <!-- 慢必赔 (旧 .mbp) -->
    <view class="mbp" v-if="showCompensate" @click="emit('showCompensate')">
      <view class="mbp-icon"></view>
      <text class="mbp-text">{{ shortInfo }}</text>
      <view class="st-help st-help--white"></view>
    </view>

    <!-- 时间选择弹层 (旧 DeliverTime.vue uni-popup) -->
    <half-sheet v-model:show="showTimeSheet" :title="''" :show-close="false" max-height="85vh">
      <view class="st-popup-close" @click="showTimeSheet = false">
        <uni-icons type="closeempty" size="36" color="#111"></uni-icons>
      </view>
      <text class="st-popup-title">选择{{ from === 'ziqu' ? '自取' : '送达' }}时间</text>
      <view class="tips" v-if="businessHours">{{ businessHours }}</view>
      <view class="main flex-start">
        <scroll-view scroll-y type="list" class="leftbox">
          <text
            class="day-item"
            v-for="(day, dIdx) in dayList"
            :key="day.id"
            :class="{ 'day-item--active': dIdx === selectedDayIndex }"
            @click="pickDay(dIdx)"
          >{{ day.weekday }}（{{ day.month }}月{{ day.day }}日）</text>
        </scroll-view>
        <scroll-view scroll-y type="list" class="rightbox">
          <view
            class="time-item"
            v-for="(slot, tIdx) in currentTimes"
            :key="slot.id"
            :class="{ 'time-item--active': dIdxActive && tIdx === selectedTimeIndex }"
            @click="pickTime(slot, tIdx)"
          >
            <text class="time-item-text">{{ slot.displayText || `${slot.value}前` }}</text>
            <view v-if="dIdxActive && tIdx === selectedTimeIndex" class="st-checkbox st-checkbox--checked"></view>
          </view>
        </scroll-view>
      </view>
    </half-sheet>
  </view>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { formatMoney } from '@/utils'
import { buildDeliveryTimeList, buildFetchTimeList, formatBusinessHours, formatCountdown } from '../helpers'

/** 营业倒计时 + 送达/自取时间 + 三方物流 + 慢必赔 (复用旧 DeliverTime / confirmOrder.css) */
const props = defineProps({
  from: { type: String, default: 'waisong' },
  isThirdTransport: { type: Boolean, default: false },
  isAppointment: { type: Boolean, default: false },
  depotRespVo: { type: Object, default: () => ({}) },
  expressName: { type: String, default: '' },
  expressAmount: { type: Number, default: 0 },
  slowWillCompensate: { type: Boolean, default: false },
  shortInfo: { type: String, default: '' },
  noImmediately: { type: Boolean, default: false },
  timeResetKey: { type: Number, default: 0 },
})
const emit = defineEmits(['selectTime', 'selectExpress', 'showCompensate'])

const showTimeSheet = ref(false)
const selectedDayIndex = ref(0)
const selectedTimeIndex = ref(0)
const selectedText = ref('')
const nowTs = ref(Date.now())
let timer = null

const beginTs = computed(() => Number(props.depotRespVo?.beginBusinessTs) || 0)
const endTs = computed(() => Number(props.depotRespVo?.endBusinessTs) || 0)
const businessHours = computed(() => formatBusinessHours(props.depotRespVo))

const dayList = computed(() => props.from === 'ziqu'
  ? buildFetchTimeList(props.depotRespVo)
  : buildDeliveryTimeList(props.depotRespVo, props.noImmediately)
)
const currentTimes = computed(() => dayList.value[selectedDayIndex.value]?.times || [])
const dIdxActive = computed(() => dayList.value.length > 0)
const countdownText = computed(() => formatCountdown(remainingSeconds.value))

const remainingSeconds = computed(() => {
  if (!endTs.value) return 0
  return Math.max(0, Math.floor((endTs.value - nowTs.value) / 1000))
})

const shouldShowCountdown = computed(() => {
  const HALF_HOUR = 30 * 60 * 1000
  if (!(beginTs.value > 0 && endTs.value > 0)) return remainingSeconds.value <= 1800
  return !(nowTs.value >= beginTs.value && nowTs.value < endTs.value - HALF_HOUR)
})

const showCompensate = computed(() =>
  !!props.slowWillCompensate && props.from === 'waisong' && !props.isAppointment
)

const selectFirst = (shouldEmit = false) => {
  selectedDayIndex.value = 0
  selectedTimeIndex.value = 0
  const first = dayList.value[0]?.times?.[0]
  selectedText.value = first?.displayText || ''
  if (shouldEmit && first && !(props.from === 'waisong' && props.isThirdTransport)) {
    emit('selectTime', first)
  }
}

const openTimeSheet = () => {
  selectFirst(false)
  showTimeSheet.value = true
}

const pickDay = (index) => {
  selectedDayIndex.value = index
  selectedTimeIndex.value = 0
}

const pickTime = (slot, index) => {
  selectedTimeIndex.value = index
  selectedText.value = slot.displayText
  showTimeSheet.value = false
  emit('selectTime', slot)
}

watch(() => props.timeResetKey, () => selectFirst(true))
watch(dayList, () => {
  if (!dayList.value[selectedDayIndex.value]?.times?.[selectedTimeIndex.value]) selectFirst(false)
}, { immediate: true })

onMounted(() => {
  selectFirst(true)
  timer = setInterval(() => { nowTs.value = Date.now() }, 1000)
})
onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<style scoped>
.countdown-bar {
  position: relative;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10rpx;
  background: #fff3ef;
  padding: 22rpx 0;
  margin-top: 30rpx;
}
.countdown-text {
  font-weight: 500;
  font-size: 28rpx;
  color: #ff5339;
}
.countdown-time {
  font-size: 30rpx;
  font-weight: 700;
  color: #ff5339;
  margin: 0 10rpx;
}
.third-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 68rpx;
  padding: 16rpx 32rpx;
  margin-top: 32rpx;
  background-color: #fff;
  border-radius: 12rpx;
}
.third-label {
  flex-shrink: 0;
  font-size: 24rpx;
  font-weight: 500;
  color: #111;
}
.third-right {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  margin-left: 32rpx;
}
.third-value {
  line-height: 68rpx;
  font-size: 24rpx;
  color: #111;
}
.third-fee {
  margin: 0 8rpx;
  font-size: 24rpx;
  color: #241dc2;
}
.timebox {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 32rpx;
}
.timebox-label {
  line-height: 42rpx;
  font-size: 28rpx;
  color: #757575;
}
.deliver-time {
  flex: 1;
  text-align: right;
}
.time-display {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 0 20rpx 100rpx;
}
.selected-time {
  flex: 1;
  font-size: 28rpx;
  color: #241dc2;
  font-weight: 600;
  text-align: right;
}
.mbp {
  position: relative;
  display: flex;
  align-items: center;
  min-height: 52rpx;
  padding-right: 24rpx;
  margin-top: 20rpx;
  background-color: #edf2fd;
  border-radius: 4rpx;
}
.mbp-icon {
  flex-shrink: 0;
  width: 124rpx;
  height: 52rpx;
  margin-right: 24rpx;
  background-image: url('https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/takeout/confirmOrder/manbipei.png');
  background-position: center;
  background-size: 100%;
}
.mbp-text {
  flex: 1;
  padding: 8rpx 0;
  margin-right: 8rpx;
  line-height: 30rpx;
  font-size: 20rpx;
  font-weight: 500;
  color: #241dc2;
}
.tips {
  font-size: 24rpx;
  color: #111;
  padding: 20rpx 0;
  text-align: center;
  background-color: #fffae5;
}
.main {
  display: flex;
  justify-content: space-between;
  height: 750rpx;
}
.leftbox {
  flex-shrink: 0;
  width: 280rpx;
  height: 100%;
  background-color: #f5f5f5;
}
.day-item {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 88rpx;
  font-size: 24rpx;
  color: #111;
}
.day-item--active {
  color: #241dc2;
  background-color: #fff;
}
.rightbox {
  flex: 1;
  height: 100%;
}
.time-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 88rpx;
  margin: 0 48rpx;
  border-bottom: 2rpx solid #f5f5f5;
}
.time-item-text {
  font-size: 24rpx;
  color: #111;
}
.time-item--active .time-item-text {
  font-weight: 500;
  color: #241dc2;
}
</style>
