<template>
    <custom-navbar title="修改手机号" />
    <view class="phone-page">
        <view class="list-card">
            <!-- 当前手机 / 新手机 -->
            <view class="list-item">
                <view class="title">{{ isStep1 ? '当前手机' : '新手机号' }}</view>
                <view class="input-wrap" v-if="isStep1">
                    {{ hidePhone(userStore.userInfo?.mobile) }}
                </view>
                <view class="input-wrap" v-else>
                    <input type="number" v-model="newMobile" placeholder="请输入新手机号" maxlength="11" />
                </view>
            </view>

            <!-- 验证码 -->
            <view class="list-item">
                <view class="title">验证码</view>
                <view class="input-wrap">
                    <input type="number" v-model="smsCode" placeholder="请输入验证码" maxlength="6" />
                    <view class="code-btn" :class="{ disabled: cooldown > 0 }" @click="sendCode">
                        {{ cooldown > 0 ? `${cooldown}s 后重发` : '获取验证码' }}
                    </view>
                </view>
            </view>
        </view>

        <!-- 语音验证码 -->
        <view class="voice-tip">
            <view class="text">
                原手机号无法收到短信？
                <button class="contact-btn" open-type="contact"
                    send-message-path="/pages-sub/user/userInfo/phone">联系客服</button>
            </view>
        </view>

        <!-- 主按钮 -->
        <view class="submit-btn" :class="{ disabled: !canSubmit }" @click="submit">
            {{ isStep1 ? '下一步' : '确认修改' }}
        </view>

        <!-- 语音验证码 -->
        <view class="voice-tip" @click="sendVoiceCode">
            <text class="voice-text">没收到短信？试试</text>
            <text class="voice-btn">获取语音验证码</text>
        </view>
    </view>
</template>

<script setup>
import { computed, ref, onUnmounted } from 'vue'
import { onHide } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { sendChangeMobileCode, sendTtsCode, verifyOldMobile, changeMobile } from '@/api/user'
import { toast } from '@/utils'

const userStore = useUserStore()

// ===== 状态 =====
const isStep1 = ref(true) // true=验证旧手机, false=绑定新手机
const newMobile = ref('')
const smsCode = ref('')
const cooldown = ref(0)
let timer = null

// ===== 计算 =====
const canSubmit = computed(() => {
    if (!smsCode.value) return false
    if (!isStep1.value) {
        if (!/^1\d{10}$/.test(newMobile.value)) return false
    }
    return true
})

// ===== 倒计时管理 =====
const startCooldown = () => {
    cooldown.value = 60
    timer = setInterval(() => {
        cooldown.value--
        if (cooldown.value <= 0) {
            clearInterval(timer)
            timer = null
        }
    }, 1000)
}

const stopCooldown = () => {
    if (timer) {
        clearInterval(timer)
        timer = null
    }
    cooldown.value = 0
}

onHide(stopCooldown)
onUnmounted(stopCooldown)

// ===== 发送短信验证码 =====
const sendCode = async () => {
    if (cooldown.value > 0) return

    const mobile = isStep1.value ? userStore.userInfo?.mobile : newMobile.value
    if (!isStep1.value && !/^1\d{10}$/.test(mobile)) {
        toast('请输入正确的手机号')
        return
    }

    try {
        await sendChangeMobileCode({ isNew: !isStep1.value, mobile })
        toast('验证码已发送', 'success')
        startCooldown()
    } catch (err) {
        console.error('[sendCode]', err)
    }
}

// ===== 发送语音验证码 =====
const sendVoiceCode = async () => {
    const mobile = isStep1.value ? userStore.userInfo?.mobile : newMobile.value
    if (!mobile) {
        toast('请先输入手机号')
        return
    }
    try {
        await sendTtsCode({ mobile, smsType: 'UP_BANDING_MOBILE' })
        toast('语音验证码已发送')
    } catch (err) {
        console.error('[sendVoiceCode]', err)
    }
}

// ===== 提交 =====
const submit = async () => {
    if (!canSubmit.value) return

    try {
        if (isStep1.value) {
            // 第一步: 验证旧手机
            await verifyOldMobile({ mobile: userStore.userInfo?.mobile, smsCode: smsCode.value })
            smsCode.value = ''
            stopCooldown()
            isStep1.value = false
        } else {
            // 第二步: 绑定新手机
            await changeMobile({
                oldMobile: userStore.userInfo?.mobile,
                newMobile: newMobile.value,
                newSmsCode: smsCode.value,
            })
            toast('修改成功', 'success')
            await userStore.fetchInfo()
            setTimeout(() => uni.navigateBack(), 800)
        }
    } catch (err) {
        console.error('[submit]', err)
    }
}

// ===== 工具 =====
const hidePhone = (mobile) => {
    if (!mobile) return ''
    if (mobile.length < 11) return mobile
    return mobile.slice(0, 3) + '****' + mobile.slice(-4)
}
</script>

<style>
.phone-page {
    min-height: 100vh;
    background: #f5f6f8;
    padding: 32rpx;
    box-sizing: border-box;
}

/* ===== 列表卡片 ===== */
.list-card {
    background: #fff;
    border-radius: 16rpx;
    padding: 0 32rpx;
}

.list-item {
    display: flex;
    align-items: center;
    border-bottom: 2rpx solid #f5f5f5;
    padding: 32rpx 0;
}

.list-item:last-child {
    border-bottom: none;
}

.list-item .title {
    flex-shrink: 0;
    width: 112rpx;
    color: #111;
    font-size: 28rpx;
    font-weight: 500;
    line-height: 42rpx;
}

.input-wrap {
    flex: 1;
    display: flex;
    align-items: center;
    margin-left: 16rpx;
    color: #757575;
    font-size: 28rpx;
    line-height: 42rpx;
}

.input-wrap input {
    flex: 1;
    font-size: 28rpx;
}

.code-btn {
    flex-shrink: 0;
    padding: 12rpx 24rpx;
    font-size: 24rpx;
    line-height: 24rpx;
    border: 2rpx solid #241dc2;
    border-radius: 32rpx;
    color: #241dc2;
    margin-left: 16rpx;
}

.code-btn.disabled {
    border-color: #ccc;
    color: #ccc;
}

.contact-btn {
    display: inline-block;
    padding: 0;
    margin: 0 0 0 8rpx;
    border: none;
    border-radius: 0;
    background: transparent;
    color: #241dc2;
    font-size: 24rpx;
    line-height: 1;
    vertical-align: middle;
}

.contact-btn::after {
    border: none;
}

/* ===== 语音验证码 ===== */
.voice-tip {
    text-align: right;
    color: #999;
    font-size: 24rpx;
    margin-top: 24rpx;
    padding-right: 16rpx;
}

.voice-tip .text {
    display: flex;
    align-items: center;
    justify-content: flex-end;
}

.voice-text {
    color: #999;
    display: inline-block;
}

.voice-btn {
    color: #241dc2;
    display: inline-block;
}

/* ===== 主按钮 ===== */
.submit-btn {
    width: 100%;
    height: 88rpx;
    line-height: 88rpx;
    text-align: center;
    background: #241dc2;
    color: #fff;
    border-radius: 44rpx;
    font-size: 32rpx;
    font-weight: 500;
    margin-top: 64rpx;
}

.submit-btn.disabled {
    background: #ccc;
}
</style>
