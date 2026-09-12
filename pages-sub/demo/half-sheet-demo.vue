<template>
  <view class="demo-page">
    <custom-navbar title="half-sheet 示例" @back="onBack" />

    <view class="section">
      <text class="section__title">基础用法</text>
      <view class="btn-row">
        <view class="btn" @tap="showBasic = true">默认 60vh</view>
        <view class="btn" @tap="showCustom = true">自定义 40vh</view>
        <view class="btn" @tap="showNoMask = true">禁止遮罩关闭</view>
      </view>
    </view>

    <view class="section">
      <text class="section__title">Slots 用法</text>
      <view class="btn-row">
        <view class="btn" @tap="showHeader = true">带 Header + Close</view>
        <view class="btn" @tap="showList = true">ActionSheet</view>
      </view>
    </view>

    <view class="section">
      <text class="section__title">Pinia 交互</text>
      <text class="counter">关闭次数：{{ sheetCloseCount }}</text>
      <view class="btn" @tap="showPinia = true">打开（关闭时 +1）</view>
    </view>

    <!-- ===== 示例 1: 默认 ===== -->
    <half-sheet v-model:show="showBasic" @open="onOpen" @close="onClose">
      <view class="content">
        <view class="content__title">默认半屏弹窗</view>
        <text class="content__desc">高度默认 60vh，点击遮罩可关闭。</text>
      </view>
    </half-sheet>

    <!-- ===== 示例 2: 自定义高度 ===== -->
    <half-sheet v-model:show="showCustom" height="40vh">
      <view class="content">
        <view class="content__title">40vh 小弹窗</view>
        <text class="content__desc">height 支持 vh / px / rpx。</text>
      </view>
    </half-sheet>

    <!-- ===== 示例 3: 禁止遮罩关闭 ===== -->
    <half-sheet v-model:show="showNoMask" :mask-closable="false">
      <view class="content">
        <view class="content__title">需要手动关闭</view>
        <text class="content__desc">点击遮罩不关闭，必须点按钮。</text>
        <view class="btn btn--primary" @tap="showNoMask = false">我知道了</view>
      </view>
    </half-sheet>

    <!-- ===== 示例 4: header slot + close ===== -->
    <half-sheet v-model:show="showHeader" height="50vh">
      <template #header>
        <view class="sheet-header">
          <text class="sheet-header__title">筛选条件</text>
          <text class="sheet-header__close" @tap="showHeader = false">✕</text>
        </view>
      </template>
      <view class="content">
        <view class="content__title">这里是内容区</view>
        <text class="content__desc">标题和关闭按钮放在 header slot。</text>
      </view>
    </half-sheet>

    <!-- ===== 示例 5: ActionSheet ===== -->
    <half-sheet v-model:show="showList" height="auto">
      <view class="action-list">
        <view v-for="item in actions" :key="item.label" class="action-item" @tap="handleAction(item)">
          <text class="action-item__icon">{{ item.icon }}</text>
          <text class="action-item__label">{{ item.label }}</text>
        </view>
        <view class="action-cancel" @tap="showList = false">取消</view>
      </view>
    </half-sheet>

    <!-- ===== 示例 6: Pinia 交互 ===== -->
    <half-sheet v-model:show="showPinia" height="50vh" @open="onPiniaOpen" @close="onPiniaClose">
      <view class="content">
        <view class="content__title">Pinia 示例</view>
        <text class="content__desc">关闭时 console 一条日志，示例如何对接 Store。</text>
      </view>
    </half-sheet>

    <!-- public-dialog 也演示一下 -->
    <public-dialog />
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { dialog } from '@/utils/dialog'

// v-model:show 的双向绑定变量
const showBasic = ref(false)
const showCustom = ref(false)
const showNoMask = ref(false)
const showHeader = ref(false)
const showList = ref(false)
const showPinia = ref(false)

// Pinia 关闭次数示例
const sheetCloseCount = ref(0)

const actions = [
  { icon: '✎', label: '编辑', action: 'edit' },
  { icon: '⎘', label: '复制', action: 'copy' },
  { icon: '↗', label: '分享', action: 'share' },
  { icon: '🗑', label: '删除', action: 'delete', danger: true }
]

const onBack = () => {
  uni.navigateBack()
}

const onOpen = () => {
  console.log('[open] 弹窗完全打开')
}

const onClose = () => {
  console.log('[close] 弹窗开始关闭')
}

const handleAction = (item) => {
  dialog.alert(`点击了 ${item.label}`)
  showList.value = false
}

// ===== Pinia 交互示例 =====
const onPiniaOpen = () => {
  console.log('[Pinia] open → 可调用 store.doSomething()')
  // 示例：store 打开弹窗时做一些事
  // useCounterStore().incOpenCount()
}
const onPiniaClose = () => {
  sheetCloseCount.value++
  console.log('[Pinia] close → 可调用 store.doSomething()，当前关闭次数:', sheetCloseCount.value)
  // 示例：store 监听关闭次数
  // const store = useCounterStore()
  // store.incCloseCount()
}
</script>

<style lang="scss" scoped>
.demo-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 40rpx;
}

.section {
  margin-top: 24rpx;
  padding: 24rpx;
  background-color: #fff;
}

.section__title {
  display: block;
  font-size: 26rpx;
  color: #999;
  margin-bottom: 16rpx;
}

.btn-row {
  display: flex;
  gap: 16rpx;
  flex-wrap: wrap;
}

.btn {
  padding: 16rpx 32rpx;
  border-radius: 8rpx;
  background-color: #1890ff;
  color: #fff;
  font-size: 28rpx;
  line-height: 1.4;
}

.btn--primary {
  margin-top: 24rpx;
}

.counter {
  display: block;
  font-size: 32rpx;
  color: #333;
  margin-bottom: 16rpx;
  font-family: monospace;
}

/* ===== half-sheet 内的内容 ===== */
.content {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 48rpx 32rpx;
}

.content__title {
  font-size: 34rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 16rpx;
}

.content__desc {
  font-size: 28rpx;
  color: #666;
  line-height: 1.6;
  text-align: center;
}

.sheet-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 28rpx 32rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.sheet-header__title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
}

.sheet-header__close {
  font-size: 36rpx;
  color: #999;
  padding: 8rpx 16rpx;
}

.action-list {
  padding: 16rpx 32rpx 32rpx;
}

.action-item {
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 28rpx 0;
  border-bottom: 1rpx solid #f0f0f0;
  font-size: 30rpx;
  color: #333;
}

.action-item__icon {
  font-size: 32rpx;
}

.action-cancel {
  margin-top: 16rpx;
  padding: 28rpx 0;
  text-align: center;
  font-size: 30rpx;
  color: #666;
  background-color: #f5f5f5;
  border-radius: 12rpx;
}
</style>
