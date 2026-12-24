<template>
  <half-sheet v-model:show="visible" :title="''" :show-close="false" max-height="90vh">
    <view class="st-popup-close" @click="visible = false">
      <uni-icons type="closeempty" size="36" color="#111"></uni-icons>
    </view>
    <text class="st-popup-title">发票信息</text>

    <view class="invoice-bg">
      <!-- 发票抬头 -->
      <view class="form-section">
        <view class="form-section-title">发票抬头</view>
        <view class="type-switch">
          <view class="type-item" :class="{ 'type-item--active': form.invoiceType === '1' }" @click="switchType('1')">
            个人及政府事业单位
          </view>
          <view class="type-item" :class="{ 'type-item--active': form.invoiceType === '0' }" @click="switchType('0')">企业</view>
        </view>

        <view class="form-row" @click="toggleTitlePicker">
          <text class="form-label"><text class="required-star">*</text>抬头名称：</text>
          <input class="form-input" v-model="form.invoiceTitle" placeholder="请选择或填写" placeholder-style="color:#ccc" @click.stop />
          <uni-icons class="form-input-arrow" type="down" size="14" color="#999"></uni-icons>
        </view>

        <view v-if="showTitlePicker" class="title-picker-mask" @click="showTitlePicker = false"></view>
        <view v-if="showTitlePicker" class="title-picker" @click.stop>
          <scroll-view scroll-y type="list" class="title-picker-scroll">
            <view v-for="(t, index) in filteredTitles" :key="t.id || index" class="title-picker-item" @click="pickTitle(t)">
              {{ t.invoiceTitle }}
            </view>
            <view v-if="!filteredTitles.length" class="title-picker-empty">暂无抬头，请手动填写</view>
          </scroll-view>
        </view>

        <view v-if="form.invoiceType === '0'" class="form-row">
          <text class="form-label"><text class="required-star">*</text>企业税号：</text>
          <input class="form-input" v-model="form.identifierNumber" placeholder="填写纳税人识别号" placeholder-style="color:#ccc" />
        </view>

        <template v-if="form.invoiceType === '0'">
          <view v-if="expandMore">
            <view class="form-row">
              <text class="form-label">注册地址：</text>
              <textarea class="form-input form-input--textarea" v-model="form.regAddress" placeholder="请填写注册地址" placeholder-style="color:#ccc" auto-height :maxlength="100" />
            </view>
            <view class="form-row">
              <text class="form-label">注册电话：</text>
              <input class="form-input" v-model="form.regPhone" placeholder="填写注册电话" placeholder-style="color:#ccc" />
            </view>
            <view class="form-row">
              <text class="form-label">开户银行：</text>
              <input class="form-input" v-model="form.bankName" placeholder="填写开户银行" placeholder-style="color:#ccc" />
            </view>
            <view class="form-row">
              <text class="form-label">银行账号：</text>
              <input class="form-input" v-model="form.cardCode" placeholder="填写银行账号" placeholder-style="color:#ccc" />
            </view>
            <view class="form-row">
              <text class="form-label">发票内容：</text>
              <view class="form-input">商品明细</view>
            </view>
          </view>

          <view class="form-row-more" @click="expandMore = !expandMore">
            <text class="form-more-text">{{ expandMore ? '收起更多选填项' : '展开更多选填项' }}</text>
            <uni-icons :type="expandMore ? 'up' : 'down'" size="12" color="#999"></uni-icons>
          </view>
        </template>
      </view>

      <!-- 收票人信息 -->
      <view class="form-section mb-120">
        <view class="form-section-title">收票人信息</view>
        <view class="form-row">
          <text class="form-label"><text class="required-star">*</text>收票人手机号：</text>
          <input class="form-input" v-model="form.receivePhone" placeholder="填写收票人手机号" type="number" placeholder-style="color:#ccc" />
        </view>
        <view class="form-row">
          <text class="form-label"><text class="required-star">*</text>收票人邮箱：</text>
          <input class="form-input" v-model="form.email" placeholder="填写收票人邮箱" placeholder-style="color:#ccc" />
        </view>
      </view>

      <view class="btn-add" @click="handleConfirm">确认</view>
    </view>
  </half-sheet>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useSettlementStore } from '@/store'

/** 发票表单: 复用旧 DialogInvoice 视觉; 前端不校验, 由后端统一校验 (TODO-2) */
const props = defineProps({
  show: { type: Boolean, default: false },
  orderInvoiceInfo: { type: Object, default: () => ({}) },
})
const emit = defineEmits(['update:show', 'confirm'])
const settlementStore = useSettlementStore()

const visible = computed({
  get: () => props.show,
  set: (val) => emit('update:show', val),
})
const form = ref({})
const titleList = ref([])
const showTitlePicker = ref(false)
const expandMore = ref(false)

const filteredTitles = computed(() =>
  titleList.value.filter((t) => String(t.invoiceType) === String(form.value.invoiceType))
)

watch(() => props.show, async (val) => {
  if (val) {
    form.value = {
      invoiceType: '1',
      invoiceTitle: '',
      identifierNumber: '',
      regAddress: '',
      regPhone: '',
      bankName: '',
      cardCode: '',
      receivePhone: '',
      email: '',
      ...(props.orderInvoiceInfo || {}),
    }
    expandMore.value = String(form.value.invoiceType) === '0'
    showTitlePicker.value = false
    titleList.value = await settlementStore.fetchInvoiceTitlesAction()
  }
})

const switchType = (type) => {
  form.value.invoiceType = type
  showTitlePicker.value = false
  if (type === '0') expandMore.value = true
}

const toggleTitlePicker = () => {
  if (titleList.value.length) showTitlePicker.value = !showTitlePicker.value
}

const pickTitle = (title) => {
  const keys = [
    'invoiceTitle', 'identifierNumber', 'regAddress', 'regPhone',
    'bankName', 'cardCode', 'receivePhone', 'email', 'invoiceType',
  ]
  keys.forEach((key) => {
    if (title[key] !== undefined) form.value[key] = title[key]
  })
  if (String(title.invoiceType) === '0') expandMore.value = true
  showTitlePicker.value = false
}

const handleConfirm = () => {
  emit('confirm', { ...form.value })
  visible.value = false
}
</script>

<style scoped>
.invoice-bg {
  background-color: #f5f5f5;
  min-height: 900rpx;
}
.form-section {
  position: relative;
  background-color: #fff;
  border-radius: 16rpx;
  padding: 34rpx;
  margin: 24rpx;
}
.form-section-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 12rpx;
}
.form-row {
  position: relative;
  display: flex;
  align-items: center;
  padding: 6rpx 0;
}
.form-label {
  width: 200rpx;
  font-size: 26rpx;
  color: #666;
  flex-shrink: 0;
}
.required-star {
  color: #ff4d4f;
  margin-right: 4rpx;
}
.form-input {
  flex: 1;
  box-sizing: border-box;
  font-size: 28rpx;
  color: #333;
  text-align: right;
  height: 72rpx;
  line-height: 72rpx;
  border-bottom: 1rpx solid #f5f5f5;
  overflow: hidden;
}
.form-input--textarea {
  height: auto;
  min-height: 72rpx;
  line-height: 36rpx;
  padding: 18rpx 0;
}
.form-input-arrow {
  margin-left: 8rpx;
  flex-shrink: 0;
}
.type-switch {
  display: flex;
  margin-bottom: 28rpx;
  gap: 20rpx;
}
.type-item {
  flex: 1;
  height: 72rpx;
  line-height: 72rpx;
  text-align: center;
  font-size: 26rpx;
  color: #666;
  font-weight: 600;
  background-color: #f5f5f5;
  border-radius: 12rpx;
}
.type-item--active {
  color: #241dc2;
  background-color: #eff4fe;
  border: 2rpx solid #241dc2;
}
.form-row-more {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6rpx;
  padding: 24rpx 0 8rpx;
}
.form-more-text {
  font-size: 26rpx;
  color: #999;
}
.title-picker-mask {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 5;
  background-color: transparent;
}
.title-picker {
  position: absolute;
  left: 200rpx;
  top: 240rpx;
  width: 400rpx;
  background-color: #fff;
  border-radius: 12rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.12);
  z-index: 10;
  overflow: hidden;
}
.title-picker-scroll {
  max-height: 220rpx;
  padding: 8rpx 0;
}
.title-picker-item {
  padding: 16rpx 24rpx;
  font-size: 26rpx;
  color: #333;
  line-height: 36rpx;
  border-bottom: 1rpx solid #f5f5f5;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}
.title-picker-empty {
  padding: 20rpx 24rpx;
  font-size: 24rpx;
  color: #999;
  text-align: center;
}
.mb-120 {
  margin-bottom: 40rpx;
}
.btn-add {
  margin: 0 64rpx 40rpx;
  height: 88rpx;
  line-height: 88rpx;
  text-align: center;
  font-size: 28rpx;
  color: #fff;
  background-color: #241dc2;
  border-radius: 44rpx;
}
</style>
