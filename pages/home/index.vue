<template>
  <view class="container">
    <view class="header">
      <text class="title"  @click="showBasic = true" >{{ title }}</text>
      <text class="subtitle" @click="showVIP = true" >{{ subtitle }}</text>
    </view>

    <view class="section">
      <view class="section-title">用户状态 (Pinia Store)</view>
      <view class="info-row">
        <text>登录状态：</text>
        <text :class="userStore.isLogin ? 'status-online' : 'status-offline'">
          {{ userStore.isLogin ? '已登录' : '未登录' }}
        </text>
      </view>
      <view class="info-row" v-if="userStore.isLogin">
        <text>昵称：</text>
        <text>{{ userStore.nickname || '-' }}</text>
      </view>
      <button class="btn btn-primary" @click="handleLogin">模拟登录</button>
      <button class="btn btn-secondary" @click="handleLogout" v-if="userStore.isLogin">退出登录</button>
    </view>

    <view class="section">
      <view class="section-title">工具函数示例</view>
      <view class="info-row">
        <text>当前时间：</text>
        <text>{{ currentTime }}</text>
      </view>
      <button class="btn btn-primary" @click="handleToast">显示 Toast</button>
      <button class="btn btn-primary" @click="handleLoading">显示 Loading</button>
    </view>

    <view class="section">
      <view class="section-title">uni-ui 组件示例</view>
      <uni-notice-bar :text="uiTip" :speed="40" color="#1890ff" />
      <view class="ui-row">
        <text class="ui-label">标签组件：</text>
        <uni-tag text="推荐" type="primary" size="small" />
        <uni-tag text="热卖" type="red" size="small" />
        <uni-tag text="新品" type="success" size="small" />
      </view>
      <view class="ui-row">
        <text class="ui-label">图标组件：</text>
        <uni-icons type="heart" color="#ff4d4f" size="20" @click="uni.navigateTo({ url: '/pages-sub/demo/half-sheet-demo' })" />
        <uni-icons type="star" color="#faad14" size="20"/>
        <uni-icons type="home" color="#1890ff" size="20" />
        <uni-icons type="search" color="#52c41a" size="20" />
      </view>
    </view>

    <public-dialog />
    <!-- 半屏弹窗 -->
    <half-sheet v-model:show="showBasic" @open="onOpen" @close="onClose">
      <view class="content">
        <view class="content__title">showBasic</view>
      </view>
    </half-sheet>
    <half-sheet v-model:show="showVIP" @open="onOpen" @close="onClose">
      <view class="content">
        <view class="content__title">showVIP</view>
      </view>
    </half-sheet>
  </view>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useUserStore } from '@/store/user'
import { toast, showLoading, hideLoading, formatDate } from '@/utils'
import { dialog } from '@/utils/dialog'

const title = ref('同城酒库')
const subtitle = ref('miniprogram5.0 项目模板')
const currentTime = ref(formatDate(new Date()))
const uiTip = ref('欢迎使用 uni-app + Vue3 + Pinia 架构模板')

const userStore = useUserStore()

let timer = null

onMounted(() => {
  timer = setInterval(() => {
    currentTime.value = formatDate(new Date())
  }, 1000)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})

const handleLogin = async () => {
  try {
    showLoading('登录中...')
    await userStore.loginAction({ phone: '13800000000', code: '123456' })
    await userStore.getUserInfoAction()
    toast('登录成功', 'success')
  } catch (e) {
    console.error(e)
  } finally {
    hideLoading()
  }
}

const handleLogout = () => {
  userStore.logoutAction()
  toast('已退出登录')
}

const handleToast = () => {
  toast('这是一条提示消息', 'none')
}

const handleLoading = () => {
  showLoading('加载中...')
  setTimeout(() => {
    hideLoading()
    toast('加载完成', 'success')
  }, 1500)
}



// 半屏弹窗
const showBasic = ref(false)
const showVIP = ref(false)

const onOpen = () => {
  console.log('[open] 弹窗完全打开')
}

const onClose = () => {
  console.log('[close] 弹窗开始关闭')
}
</script>

<style lang="scss" scoped>
.container {
  padding: 30rpx;
  min-height: 100vh;
  background-color: #f5f5f5;
  box-sizing: border-box;
}

.header {
  text-align: center;
  margin-bottom: 40rpx;
  padding: 40rpx 0;

  .title {
    display: block;
    font-size: 48rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 10rpx;
  }

  .subtitle {
    display: block;
    font-size: 28rpx;
    color: #999;
  }
}

.section {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;

  .section-title {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 20rpx;
    padding-bottom: 16rpx;
    border-bottom: 1rpx solid #eee;
  }

  .info-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16rpx 0;
    font-size: 28rpx;
    color: #666;
  }
}

.status-online {
  color: #52c41a;
  font-weight: 500;
}

.status-offline {
  color: #999;
}

.btn {
  margin-top: 20rpx;
  border-radius: 8rpx;
  font-size: 28rpx;

  &.btn-primary {
    background-color: #1890ff;
    color: #fff;
  }

  &.btn-secondary {
    background-color: #fff;
    color: #1890ff;
    border: 1rpx solid #1890ff;
  }
}

.ui-row {
  display: flex;
  align-items: center;
  padding: 20rpx 0;
  flex-wrap: wrap;
  gap: 16rpx;
}

.ui-label {
  font-size: 28rpx;
  color: #666;
  margin-right: 10rpx;
}
</style>
