<template>
    <custom-navbar title="修改支付密码" />
  <view class="root">
        <view class="listBox">
            <!-- 当前手机 -->
            <view class="listItem">
                <view class="title">当前手机</view>
                <view class="text">{{ hidePhone(userStore.userInfo?.mobile) }}</view>
            </view>

            <!-- 验证码 -->
            <view class="listItem">
                <view class="title">验证码</view>
                <view class="inputBox">
                    <input type="number" maxlength="6" v-model="smsCode" placeholder="请输入验证码" />
                    <view class="code-btn" :class="{ disabled: cooldown > 0 }" @click="sendCode">
                        {{ cooldown > 0 ? `${cooldown}s 后重发` : '获取验证码' }}
                    </view>
                </view>
            </view>

            <!-- 密码 -->
            <view class="listItem">
                <view class="title">新密码</view>
                <view class="inputBox">
                    <input type="number" maxlength="6" v-model="password" :password="showPwd ? false : true"
                        placeholder="请输入6位支付密码" />
                    <image class="eye" :src="eyeIcon" mode="widthFix" @click="showPwd = !showPwd" />
                </view>
            </view>

            <!-- 确认密码 -->
            <view class="listItem">
                <view class="title">确认密码</view>
                <view class="inputBox">
                    <input type="number" maxlength="6" v-model="confirmPassword" :password="showPwd ? false : true"
                        placeholder="请再次输入6位支付密码" />
                    <image class="eye" :src="eyeIcon" mode="widthFix" @click="showPwd = !showPwd" />
                </view>
            </view>
        </view>

        <!-- 主按钮 -->
        <view class="btnBox">
            <view class="main-btn" :disabled="!canSubmit" @click="submit">{{ isRegister ? '确认开通' : '确认修改' }}</view>
            <view class="voice-tip" v-if="cooldown > 0" @click="sendVoiceCode">
                没有收到短信？请尝试 <text>语音验证码</text>
            </view>
        </view>
    </view>
</template>

<script setup>
import { computed, ref, onUnmounted } from 'vue'
import { onLoad, onHide } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { sendWalletSms, sendChangePwdSms, changeWalletPassword, registerWallet } from '@/api/wallet'
import { encryptPassword } from '@/utils/request'
import { toast, hidePhone } from '@/utils'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const userStore = useUserStore()

// ===== 状态 =====
const isRegister = ref(false) // true=开通钱包, false=修改密码
const smsCode = ref('')
const password = ref('')
const confirmPassword = ref('')
const showPwd = ref(false)
const cooldown = ref(0)
let timer = null

// ===== 常量 =====
const PWD_REGEX = /^\d{6}$/

// ===== 计算 =====
const canSubmit = computed(() => PWD_REGEX.test(smsCode.value) && PWD_REGEX.test(password.value) && PWD_REGEX.test(confirmPassword.value))
const eyeIcon = computed(() => `${imgPrefix}wxa4.0/other/${showPwd.value ? 'showPwd' : 'hidePwd'}.png`)

// ===== 生命周期 =====
onLoad((option) => {
    isRegister.value = option?.viewType === 'walletRegister'
    uni.setNavigationBarTitle({ title: isRegister.value ? '开通电子钱包' : '修改支付密码' })
})

// ===== 倒计时 =====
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
    if (timer) { clearInterval(timer); timer = null }
    cooldown.value = 0
}
onHide(stopCooldown)
onUnmounted(stopCooldown)

// ===== 发送短信验证码 =====
const sendCode = async () => {
    if (cooldown.value > 0) return
    try {
        const mobile = userStore.userInfo?.mobile
        const memberId = userStore.userInfo?.memberId
        if (isRegister.value) {
            await sendWalletSms({ mobile, memberId })
        } else {
            await sendChangePwdSms({ mobile, memberId })
        }
        toast('验证码已发送', 'success')
        startCooldown()
    } catch (err) {
        console.error('[sendCode]', err)
    }
}

// ===== 语音验证码 (占位, 等用户 API) =====
const sendVoiceCode = () => {
    toast('功能开发中')
}

// ===== 提交 =====
const submit = async () => {
    if (password.value !== confirmPassword.value) {
        toast('两次密码不一致')
        return
    }
    if (!PWD_REGEX.test(password.value)) {
        toast('请输入6位数字密码')
        return
    }

    try {
        if (isRegister.value) {
            await registerWallet({
                channel: 'WXA',
                smsCode: smsCode.value,
                walletPassword: encryptPassword(password.value),
            })
            toast('开通成功', 'success')
            await userStore.fetchInfo()
            setTimeout(() => uni.navigateBack(), 800)
        } else {
            await changeWalletPassword({
                newWalletPassword: encryptPassword(password.value),
                smsCode: smsCode.value,
            })
            toast('修改成功', 'success')
            setTimeout(() => uni.navigateBack(), 800)
        }
    } catch (err) {
        console.error('[submit]', err)
    }
}

// ===== 提交 =====
</script>

<style>
.root {
    min-height: 100vh;
    background: #f5f5f5;
    padding: 32rpx;
    box-sizing: border-box;
}

.listBox {
    background: #fff;
    border-radius: 16rpx;
    padding: 0 32rpx;
}

.listItem {
    display: flex;
    align-items: center;
    padding: 32rpx 0;
    border-bottom: 2rpx solid #f5f5f5;
}

.listItem:last-child {
    border-bottom: none;
}

.listItem .title {
    flex-shrink: 0;
    width: 140rpx;
    color: #111;
    font-size: 28rpx;
    font-weight: 500;
}

.listItem .text {
    flex: 1;
    color: #111;
    font-size: 28rpx;
}

.inputBox {
    flex: 1;
    display: flex;
    align-items: center;
}

.inputBox input {
    flex: 1;
    font-size: 28rpx;
}

.inputBox .eye {
    width: 35rpx;
    padding: 15rpx;
    flex-shrink: 0;
}

.code-btn {
    flex-shrink: 0;
    padding: 16rpx 24rpx;
    font-size: 24rpx;
    border: 2rpx solid #241dc2;
    border-radius: 32rpx;
    color: #241dc2;
    margin-left: 16rpx;
}

.code-btn.disabled {
    border-color: #ccc;
    color: #ccc;
}

/* ===== 主按钮 ===== */
.btnBox {
    margin-top: 64rpx;
}

.main-btn {
    width: 100%;
    height: 88rpx;
    line-height: 88rpx;
    text-align: center;
    background: #241dc2;
    color: #fff;
    border-radius: 44rpx;
    font-size: 32rpx;
    font-weight: 500;
}

.main-btn.disabled {
    background: #ccc;
}

.main-btn::after {
    border: none;
}

.voice-tip {
    text-align: center;
    color: #999;
    font-size: 24rpx;
    margin-top: 24rpx;
}

.voice-tip text {
    color: #241dc2;
}
</style>
