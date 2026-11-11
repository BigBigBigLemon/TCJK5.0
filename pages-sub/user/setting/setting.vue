<template>
    <view class="setting-page">
        <view class="list-card">
            <!-- 头像 -->
            <view class="list-item right-icon" @click="chooseAvatar">
                <view class="title">头像</view>
                <image class="avatar" :src="avatarSrc" mode="aspectFill" />
            </view>

            <view class="list-item">
                <view class="title">会员等级</view>
                <view class="text">{{ vipLabel }}</view>
            </view>

            <view class="list-item right-icon" @click="goChangePhone">
                <view class="title">手机号码</view>
                <view class="text">{{ hidePhone(userStore.userInfo?.mobile) }}</view>
            </view>

            <view class="list-item right-icon" @click="openEditPopup('修改昵称')">
                <view class="title">昵称</view>
                <view class="text">{{ userStore.userInfo?.nickName || '未设置' }}</view>
            </view>

            <picker mode="selector" :range="sexOptions" range-key="label" @change="onSexChange">
                <view class="list-item right-icon">
                    <view class="title">性别</view>
                    <view class="text">{{ currentSexLabel }}</view>
                </view>
            </picker>

            <picker mode="date" :end="today" :value="userStore.userInfo?.birthday || ''" @change="onBirthdayChange">
                <view class="list-item right-icon">
                    <view class="title">生日</view>
                    <view class="text">{{ userStore.userInfo?.birthday || '未维护' }}</view>
                </view>
            </picker>

            <view class="list-item right-icon" @click="openEditPopup('修改电子邮箱')">
                <view class="title">电子邮箱</view>
                <view class="text">{{ userStore.userInfo?.email || '未设置' }}</view>
            </view>
        </view>

        <!-- 客服说明 -->
        <view class="service-tip">
            个人信息删除，联系客服<text class="tel">4008-519-519</text>
        </view>

        <!-- 编辑弹窗 -->
        <view class="popup-mask" v-if="popupVisible" @click="popupVisible = false">
            <view class="popup-content" @click.stop>
                <view class="popup-close" @click="popupVisible = false">
                    <image :src="`${imgPrefix}wxa4.0/other/close.png`" mode="widthFix" />
                </view>
                <view class="popup-title">{{ popupTitle }}</view>
                <view class="popup-body">
                    <input class="popup-input" v-model="popupValue" :maxlength="isEmailEdit ? 50 : 8"
                        :placeholder="isEmailEdit ? '请输入邮箱' : '请输入昵称'" />
                </view>
                <view class="popup-btns">
                    <button class="popup-btn popup-btn-cancel" @click="popupVisible = false">取消</button>
                    <button class="popup-btn popup-btn-confirm" :loading="submitting" @click="submitEdit">确定</button>
                </view>
            </view>
        </view>
    </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { updateUserInfo, uploadAvatar } from '@/api/user'
import { VIP_DICT, toast } from '@/utils'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const userStore = useUserStore()

// ===== 常量 =====
const defaultAvatar = `${imgPrefix}wxa4.0/my/icon-message.png` // TODO: 替换为真正的默认头像
const sexOptions = [
    { label: '男', value: 'male' },
    { label: '女', value: 'female' },
    { label: '保密', value: 'secret' },
]
const today = new Date().toISOString().slice(0, 10)

// ===== 计算 =====
const vipLabel = computed(() => VIP_DICT[userStore.userInfo?.type]?.label || '普通会员')
const currentSexLabel = computed(() => sexOptions.find((s) => s.value === userStore.userInfo?.sexType)?.label || '未设置')
const isEmailEdit = computed(() => popupTitle.value === '修改电子邮箱')
const avatarSrc = computed(() => {
    const url = userStore.userInfo?.portraitUrl
    return url ? imgPrefix + url : defaultAvatar
})

// ===== 弹窗 =====
const popupVisible = ref(false)
const popupTitle = ref('')
const popupValue = ref('')
const submitting = ref(false)

const openEditPopup = (title) => {
    popupTitle.value = title
    popupValue.value = title === '修改电子邮箱'
        ? userStore.userInfo?.email || ''
        : userStore.userInfo?.nickName || ''
    popupVisible.value = true
}

const submitEdit = async () => {
    const value = popupValue.value.trim()
    if (!value) {
        toast('请输入内容')
        return
    }
    const params = isEmailEdit.value ? { email: value } : { nickName: value }
    submitting.value = true
    try {
        await updateUserInfo(params)
        await userStore.fetchInfo()
        toast('修改成功', 'success')
        popupVisible.value = false
    } catch (err) {
        console.error('[submitEdit]', err)
    } finally {
        submitting.value = false
    }
}

// ===== 修改性别 =====
const onSexChange = async (e) => {
    const sex = sexOptions[e.detail.value]?.value
    if (!sex) return
    await updateUserInfo({ sex })
    await userStore.fetchInfo()
    toast('修改成功', 'success')
}

// ===== 修改生日 =====
const onBirthdayChange = async (e) => {
    const birthday = e.detail.value
    if (!birthday) return
    await updateUserInfo({ birthday })
    await userStore.fetchInfo()
    toast('修改成功', 'success')
}

// ===== 头像 =====
const chooseAvatar = () => {
    uni.chooseMedia({
        count: 1,
        mediaType: ['image'],
        sourceType: ['album', 'camera'],
        success: async (res) => {
            const tempFilePath = res.tempFiles[0]?.tempFilePath
            if (!tempFilePath) return
            try {
                const data = await uploadAvatar(tempFilePath)
                await updateUserInfo({ portraitUrl: data?.name || data })
                await userStore.fetchInfo()
                toast('修改成功', 'success')
            } catch (err) {
                console.error('[uploadAvatar]', err)
            }
        },
    })
}

// ===== 跳转修改手机号 =====
const goChangePhone = () => {
    uni.navigateTo({ url: '/pages-sub/user/setting/phone' })
}

// ===== 工具: 手机号脱敏 =====
const hidePhone = (mobile) => {
    if (!mobile) return '未设置'
    if (mobile.length < 11) return mobile
    return mobile.slice(0, 3) + '****' + mobile.slice(-4)
}

// ===== 生命周期 =====
onShow(() => {
    if (userStore.isLogin) userStore.fetchInfo()
})
</script>

<style>
.setting-page {
    min-height: 100vh;
    background: #f5f6f8;
    padding: 32rpx;
    box-sizing: border-box;
}

/* ===== 列表卡片 ===== */
.list-card {
    background: #fff;
    border-radius: 20rpx;
    padding: 0 32rpx;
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

.list-item .text {
    flex: 1;
    color: #757575;
    font-size: 28rpx;
    line-height: 42rpx;
    display: flex;
    justify-content: flex-end;
    align-items: center;
}

/* 右侧箭头 */
.right-icon::after {
    content: '';
    width: 38rpx;
    height: 38rpx;
    margin-left: 12rpx;
    background: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/right4.png") center/contain no-repeat;
}

/* 头像 */
.avatar {
    width: 96rpx;
    height: 96rpx;
    border-radius: 50%;
    margin-left: auto;
}

/* ===== 客服说明 ===== */
.service-tip {
    text-align: center;
    color: #999;
    font-size: 24rpx;
    line-height: 36rpx;
    margin-top: 64rpx;
}

.service-tip .tel {
    color: #241dc2;
    padding-left: 4rpx;
}

/* ===== 编辑弹窗 ===== */
.popup-mask {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
    z-index: 999;
    display: flex;
    align-items: flex-end;
}

.popup-content {
    width: 100%;
    background: #fff;
    border-radius: 32rpx 32rpx 0 0;
    padding: 40rpx 32rpx calc(56rpx + env(safe-area-inset-bottom));
    position: relative;
}

.popup-close {
    position: absolute;
    right: 48rpx;
    top: 52rpx;
}

.popup-close image {
    width: 28rpx;
}

.popup-title {
    text-align: center;
    font-size: 32rpx;
    font-weight: 500;
    color: #111;
    padding-top: 10rpx;
    margin-bottom: 48rpx;
}

.popup-body {
    height: 94rpx;
    background: #f5f5f5;
    border-radius: 12rpx;
    display: flex;
    align-items: center;
    padding: 0 24rpx;
}

.popup-input {
    width: 100%;
    text-align: center;
    font-size: 28rpx;
    color: #111;
}

.popup-btns {
    display: flex;
    gap: 22rpx;
    margin-top: 48rpx;
}

.popup-btn {
    flex: 1;
    height: 88rpx;
    line-height: 88rpx;
    border-radius: 44rpx;
    font-size: 36rpx;
    font-weight: 500;
    padding: 0;
    border: 2rpx solid #241dc2;
}

.popup-btn-cancel {
    background: #fff;
    color: #241dc2;
}

.popup-btn-confirm {
    background: #241dc2;
    color: #fff;
}

.popup-btn::after {
    border: none;
}
</style>
