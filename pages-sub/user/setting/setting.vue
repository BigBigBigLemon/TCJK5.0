<template>
    <view class="root">
        <!-- 版本号 -->
        <view class="list-card">
            <view class="list-item">
                <view class="title">版本号</view>
                <view class="text">{{ version }}</view>
            </view>
        </view>

        <!-- 账号相关 -->
        <view class="list-card">
            <view class="list-item right-icon" @click="go('/pages-sub/user/setting/privacyManagement')">
                <view class="title">隐私管理</view>
            </view>
        </view>

        <view class="list-card">
            <view class="list-item right-icon" @click="go('/pages-sub/user/setting/logOff')">
                <view class="title">注销账号</view>
                <view class="text-sub">注销账号无法恢复，请谨慎操作</view>
            </view>
        </view>

        <!-- 协议与政策 -->
        <view class="list-card">
            <view class="list-item right-icon" @click="goWebview('privacy.html', '隐私权政策')">
                <view class="title">隐私权政策</view>
            </view>
            <view class="list-item right-icon" @click="goWebview('summary.html', '隐私权政策概要')">
                <view class="title">隐私权政策概要</view>
            </view>
            <view class="list-item right-icon" @click="goWebview('user.html', '用户协议')">
                <view class="title">用户协议</view>
            </view>
            <view class="list-item right-icon" @click="goWebview('evaluateRules.html', '信用评价制度与评价规则')">
                <view class="title">信用评价制度与评价规则</view>
            </view>
            <view class="list-item right-icon" @click="goWebview('appAuthority.html', '应用权限说明')">
                <view class="title">应用权限说明</view>
            </view>
            <view class="list-item right-icon" @click="goWebview('infoList.html', '个人信息收集清单')">
                <view class="title">个人信息收集清单</view>
            </view>
            <view class="list-item right-icon" @click="goWebview('SDK.html', '第三方信息数据共享')">
                <view class="title">第三方信息数据共享</view>
            </view>
        </view>

        <!-- 退出登录 -->
        <view class="btn-exit" @click="handleLogout">退出登录</view>
        <view class="icp-text">晋ICP备14006413号-3A</view>
    </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { toast } from '@/utils'

const userStore = useUserStore()

const version = ref('4.0.0')

// 协议 webview 基础地址（待确认，先用占位）
const AGREEMENT_BASE = 'https://tcjk-pro.oss-cn-beijing.aliyuncs.com/agreement/'

// ===== 跳转 =====
const go = (url) => {
    uni.navigateTo({ url })
}

const goWebview = (file, title) => {
    const url = `/pages-sub/common/webview?url=${encodeURIComponent(AGREEMENT_BASE + file)}&title=${encodeURIComponent(title)}`
    uni.navigateTo({ url })
}

// ===== 退出登录 =====
const handleLogout = () => {
    uni.showModal({
        title: '提示',
        content: '确定要退出登录吗？',
        success: async (res) => {
            if (!res.confirm) return
            await userStore.logoutAction()
            toast('退出成功', 'success')
            uni.switchTab({ url: '/pages/my' })
        },
    })
}

// ===== 版本号 =====
onLoad(() => {
    // #ifdef MP-WEIXIN
    try {
        const info = wx.getAccountInfoSync()
        version.value = info.miniProgram.version || '4.0.0'
    } catch (_) { }
    // #endif
})
</script>

<style scoped>
.root {
    min-height: 100vh;
    background: #f5f5f5;
    padding: 32rpx;
    padding-bottom: calc(32rpx + env(safe-area-inset-bottom));
}

/* 列表卡片 */
.list-card {
    background: #fff;
    border-radius: 20rpx;
    padding: 0 32rpx;
    margin-bottom: 32rpx;
}

.list-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 32rpx 0;
    border-bottom: 2rpx solid #f5f5f5;
}

.list-item:last-child {
    border-bottom: none;
}

.list-item .title {
    color: #111;
    font-size: 28rpx;
    font-weight: 500;
    line-height: 42rpx;
}

.list-item .text-sub {
    color: #999;
    font-size: 24rpx;
}

.list-item .text {
    flex: 1;
    color: #757575;
    font-size: 28rpx;
    text-align: right;
    margin-right: 12rpx;
}

/* 右侧箭头 */
.right-icon::after {
    content: '';
    width: 32rpx;
    height: 32rpx;
    background: url('https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/right4.png') center/contain no-repeat;
}

/* 退出按钮 */
.btn-exit {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 622rpx;
    height: 88rpx;
    margin: 16rpx auto 0;
    background: #fff;
    border-radius: 44rpx;
    color: #241DC2;
    font-size: 28rpx;
    font-weight: 500;
}

/* ICP */
.icp-text {
    text-align: center;
    color: #999;
    font-size: 24rpx;
    margin-top: 24rpx;
}
</style>
