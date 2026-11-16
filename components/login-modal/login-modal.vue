<template>
  <half-sheet :show="sheetShow" height="78vh" :z-index="1000" @update:show="handleSheetUpdate" @open="onOpen"
    @close="onClose">
    <image class="headerBg absolute" :src="`${imgPrefix}wxa4.0/login/loginBg.png`" mode="widthFix"></image>
    <view class="login-view relative flex flex-col">
      <!-- 共用: 关闭按钮 -->
      <view class="close-btn absolute">✕</view>

      <!-- quick 块: logo + 快捷登录按钮 -->
      <view class="login-block login-block--quick absolute flex flex-col"
        :class="{ 'login-block--show': currentView === 'quick' }">
        <image class="quick-logo" :src="imgPrefix + 'wxa4.0/logo.png'" mode="aspectFit" />
        <view v-if="!agreed" class="login-btn primary-btn w-full flex-center radius-pill" @click="checkAndQuickLogin">
          手机号码快捷登录
        </view>
        <button v-else class="login-btn primary-btn w-full flex-center radius-pill" open-type="getPhoneNumber"
          @getphonenumber="onGetPhoneNumber">
          手机号码快捷登录
        </button>
      </view>

      <!-- input 块: 标题 + 手机号 + 验证码 + 登录/注册 + 语音 -->
      <view class="login-block login-block--input absolute flex flex-col"
        :class="{ 'login-block--show': currentView === 'input' }">
        <view class="input-header flex-col mb-lg">
          <text class="input-title text-hero font-semibold">手机号登录</text>
          <text class="input-subtitle text-md text-tertiary">未注册手机号登录后自动注册为同城酒库会员</text>
        </view>
        <view class="input-field flex items-center mb-sm border-b">
          <text class="field-prefix font-medium">+86</text>
          <view class="prefix-divider" />
          <input class="phone-input flex-1 h-full" type="number" maxlength="11" :value="phoneNumber"
            @input="onPhoneInput" placeholder="请输入手机号码" placeholder-class="placeholder" />
          <view v-if="phoneNumber" class="clear-x text-center" @click.stop="clearPhone">✕</view>
        </view>
        <view class="input-field code-field flex items-center mb-sm border-b">
          <input class="code-input flex-1 h-full" type="number" maxlength="6" :value="verifyCode" @input="onCodeInput"
            placeholder="请输入验证码" placeholder-class="placeholder" />
          <view class="send-code-btn relative flex-center radius-pill overflow-hidden"
            :class="{ disabled: !canSendCode, loading: sendCodeLoading }" :disabled="!canSendCode" @click="sendCode">
            <text class="btn-text">{{ countdownText }}</text>
            <view v-if="sendCodeLoading" class="btn-spinner small" />
          </view>
        </view>
        <view class="login-btn login-submit w-full flex-center radius-pill mt-lg"
          :class="{ active: canLoginBtn, disabled: !canLoginBtn, loading: loginLoading }" @click="codeLogin">
          <view v-if="loginLoading" class="btn-spinner small" />
          <text v-else>登录/注册</text>
        </view>
        <view class="voice-link-row flex-center py-md text-md">
          <text class="voice-text text-tertiary">没有收到短信验证？请尝试</text>
          <text class="voice-link text-brand">语音验证码</text>
        </view>
      </view>

      <!-- 共用: 协议勾选 -->
      <agreement-row :agreed="agreed" @toggle="toggleAgreement" @open="openAgreement"/>

      <!-- 共用: 其他登录方式 -->
      <view class="other-login mt-lg flex-col-center gap-md">
        <view class="divider flex items-center gap-md w-full">
          <view class="divider-line flex-1" />
          <text class="divider-text text-base">其他登录方式</text>
          <view class="divider-line flex-1" />
        </view>
        <view class="other-icon flex-col-center" @click="switchView(currentView === 'quick' ? 'input' : 'quick')">
          <image class="icon-circle" :src="currentView === 'quick'
            ? `${imgPrefix}wxa4.0/other/login-phone.png`
            : `${imgPrefix}wxa4.0/other/login-wechat.png`" mode="aspectFit" />
          <text class="icon-label text-base text-secondary">{{ currentView === 'quick' ? '手机号' : '微信登录' }}</text>
        </view>
      </view>
    </view>

    <!-- 协议提醒弹窗 -->
    <view v-if="popupStatus" class="agreement-popup fixed inset-0 flex-center">
      <view class="agreement-popup-content bg-card radius-lg">
        <view class="agreement-popup-title text-center font-semibold mb-md">用户协议与隐私政策</view>
        <view class="agreement-popup-text text-md text-secondary mb-lg">
          未注册手机号登录后将自动生成账号, 请认真阅读
          <text class="link text-brand" @click="openAgreement('agreement/summary.html')">《隐私政策》</text>和
          <text class="link text-brand" @click="openAgreement('agreement/user.html')">《用户协议》</text>
          的全部条款, 接受后可开始使用我们的服务
        </view>
        <view class="agreement-popup-btns flex gap-md">
          <view class="agreement-btn flex-1 flex-center radius-pill">不同意</view>
          <button v-if="currentView === 'quick'" class="agreement-btn flex-1 flex-center radius-pill"
            open-type="getPhoneNumber" @getphonenumber="agreePopup($event)">同意</button>
          <view v-else class="agreement-btn flex-1 flex-center radius-pill" @click="agreePopup()">同意</view>
        </view>
      </view>
    </view>
  </half-sheet>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useUserStore } from '@/store/user'
import halfSheet from '@/components/half-sheet/half-sheet.vue'
import agreementRow from './agreement-row.vue'
import { useCountdown } from '@/utils/countdown.mjs'
import { COUNTDOWN_SECONDS, isValidPhone, sanitizePhone, isValidCode, canSendCode as canSendCodeFn, formatCountdown } from '@/utils/login-validate.mjs'
import { sendSmsCode, sendTtsCode } from '@/api/user'
import { consumePendingNav } from '@/utils'

const props = defineProps({
  show: { type: Boolean, default: false },
  redirectParams: { type: Object, default: () => ({}) }
})
const emit = defineEmits(['update:show', 'login-success', 'open', 'close'])

const userStore = useUserStore()
const imgPrefix = import.meta.env.VITE_IMG_PREFIX

const sheetShow = ref(false)
const currentView = ref('quick')
const agreed = ref(false)
const popupStatus = ref(false)
const phoneNumber = ref('')
const verifyCode = ref('')
const sendCodeLoading = ref(false)
const loginLoading = ref(false)
const innerRedirect = ref({})

const { count: codeTimer, start: startCountdown, stop: stopCountdown } = useCountdown(COUNTDOWN_SECONDS)

const canSendCode = computed(() => canSendCodeFn({
  phone: phoneNumber.value,
  countdown: codeTimer.value,
  loading: sendCodeLoading.value
}))
// 按钮可点击条件: 手机号 + 验证码合法, 不依赖协议勾选(点击后再校验协议)
const canLoginBtn = computed(() => isValidPhone(phoneNumber.value) && isValidCode(verifyCode.value) && !loginLoading.value)
const countdownText = computed(() => formatCountdown(codeTimer.value))

// --- 监听 props.show ---
watch(() => props.show, (val) => {
  sheetShow.value = val
  if (val) {
    resetForm()
    innerRedirect.value = { ...props.redirectParams }
    currentView.value = 'quick'
  }
})

// --- 对外方法 ---
const open = (params = {}) => {
  props.show || emit('update:show', true)
  innerRedirect.value = { ...props.redirectParams, ...params }
}
const close = () => { emit('update:show', false); stopCountdown() }
const resetForm = () => {
  phoneNumber.value = ''
  verifyCode.value = ''
  sendCodeLoading.value = false
  loginLoading.value = false
  agreed.value = false
}
defineExpose({ open, close, resetForm })

// --- half-sheet 事件 ---
const handleSheetUpdate = (val) => {
  sheetShow.value = val
  emit('update:show', val)
  if (!val) stopCountdown()
}
const onOpen = () => emit('open')
const onClose = () => emit('close')

// --- 视图切换 ---
const switchView = (view) => { currentView.value = view }

// --- 协议 ---
const toggleAgreement = () => { agreed.value = !agreed.value }
const openAgreement = (html) => {
  uni.navigateTo({ url: `/pages-sub/common/webview?agreement=${html}` })
}

// --- 输入 ---
const onPhoneInput = (e) => { phoneNumber.value = sanitizePhone(e.detail.value) }
const clearPhone = () => { phoneNumber.value = ''; }
const onCodeInput = (e) => {
  verifyCode.value = (e.detail.value || '').replace(/\D/g, '').slice(0, 6)
}

// --- 获取验证码 ---
const sendCode = async () => {
  if (!canSendCode.value) return
  try {
    sendCodeLoading.value = true
    await sendSmsCode({ mobile: phoneNumber.value, type: 'QUICK_LOGIN' })
    // request.js 拦截器已过滤非 0 code, 能走到这里就是成功
    startCountdown()
    uni.showToast({ title: '验证码已发送', icon: 'none' })
  } catch {
    // request.js 已自动 showToast 业务错误, 此处静默
  } finally {
    sendCodeLoading.value = false
  }
}

// --- 语音验证码 ---
const sendVoiceCode = async () => {
  if (!agreed.value) { popupStatus.value = true; return }
  if (!isValidPhone(phoneNumber.value)) { errorMsg.value = '请输入正确的手机号'; return }
  if (!isValidCode(verifyCode.value)) { errorMsg.value = '请先获取验证码'; return }
  try {
    await sendTtsCode({ mobile: phoneNumber.value, smsType: 'VOICE_LOGIN' })
    uni.showToast({ title: '语音验证码已发送', icon: 'none' })
  } catch {
    // request.js 已自动 showToast
  }
}

// --- 验证码登录 ---
const codeLogin = async () => {
  if (!canLoginBtn.value || loginLoading.value) return
  if (!agreed.value) { popupStatus.value = true; return }
  try {
    loginLoading.value = true
    const data = await userStore.smsLoginAction({
      mobile: phoneNumber.value,
      smsCode: verifyCode.value,
      channelCode: 'WXA'
    })
    // smsLoginAction 内部已 setLoginState
    handleLoginSuccess(data)
  } catch {
    // request.js 已自动 showToast
  } finally {
    loginLoading.value = false
  }
}

// --- 快捷登录前置校验(未勾选时的按钮入口, 仅负责弹协议弹窗) ---
const checkAndQuickLogin = () => {
  if (!agreed.value) popupStatus.value = true
}

// --- 微信授权入口(参考旧项目 getPhoneNumber) ---
const onGetPhoneNumber = (e) => {
  if (!agreed.value) { popupStatus.value = true; return }
  // 用户主动拒绝授权 — 不弹协议, 静默退出
  if (e.detail?.errMsg?.includes('user deny')) return
  if (e.detail?.errMsg !== 'getPhoneNumber:ok') {
    errorMsg.value = '获取手机号授权失败'
    return
  }
  if (!e.detail?.code) {
    errorMsg.value = '授权结果异常, 请重试'
    return
  }
  doQuickLogin(e.detail.code)
}

// --- 快捷登录实际逻辑(参考旧项目 quickLogin + bindTel) ---
const doQuickLogin = async (phoneCode) => {
  try {
    // 1) 获取微信 login code
    const { code: wxCode } = await new Promise((resolve, reject) =>
      uni.login({ provider: 'weixin', success: resolve, fail: reject })
    )
    // 2) 调后端 /wxa/phone-login（request.js 已解包 data.data）
    const data = await userStore.wxPhoneLoginAction({ code: wxCode, phoneCode })
    handleLoginSuccess(data)
  } catch (err) {
    // request.js 拦截器会自动 showToast 业务错误, 这里只做静默兜底
    // TODO: 若后端仍返回 code=1 需要绑定手机号(旧项目逻辑), 可在此根据错误类型
    //       或让 phone-login 接口跳过拦截返回原始 { code, data } 后判断, 再调 doBindTel
    errorMsg.value = err?.message || '登录失败, 请稍后重试'
  }
}

// --- 绑定手机号(参考旧项目 bindTel, 后端需要时启用) ---
const doBindTel = async (params) => {
  try {
    const data = await userStore.wxBindTelAction(params)
    handleLoginSuccess(data)
  } catch (err) {
    errorMsg.value = err?.message || '绑定手机号失败'
  }
}

// --- 协议弹窗同意 ---
const agreePopup = async (e) => {
  agreed.value = true
  popupStatus.value = false
  if (currentView.value === 'quick' && e?.detail?.errMsg) {
    onGetPhoneNumber(e)
  } else if (currentView.value === 'input') {
    codeLogin()
  }
}

// --- 登录成功后统一处理 ---
const handleLoginSuccess = (data) => {
  uni.showToast({ title: '登录成功', icon: 'success' })
  emit('login-success', data)
  close()
  // 补跳登录前被拦截的目标页
  consumePendingNav()
}
</script>

<style scoped>
/* ================================================================
   login-modal — 仅保留动画 / 状态类 / 固定尺寸 / 非 token 值 / 伪类
   ================================================================ */

/* --- login-view --- */
.login-view {
  padding: 80rpx 56rpx 60rpx;
  border-top-left-radius: 32rpx;
  border-top-right-radius: 32rpx;
}

.headerBg {
  width: 100%;
  border-radius: 32rpx 32rpx 0 0;
}

/* --- login-block: 双视图切换动画 (绝对定位 + transform + transition, 无法原子化) --- */
.login-block {
  top: 0;
  left: 0;
  right: 0;
  opacity: 0;
  transform: translateY(24rpx);
  pointer-events: none;
}

.login-block--show {
  position: relative;
  opacity: 1;
  transform: translateY(0);
  pointer-events: auto;
  transition: opacity 280ms ease, transform 280ms cubic-bezier(0.16, 1, 0.3, 1);
}

/* --- 关闭按钮 --- */
.close-btn {
  top: 24rpx;
  right: 32rpx;
  width: 60rpx;
  height: 60rpx;
  font-size: 40rpx;
  color: #999;
}

/* --- quick 块 --- */
.quick-logo {
  width: 160rpx;
  height: 160rpx;
  margin: 40rpx auto 48rpx;
}

/* --- input 块 --- */
.input-header {
  gap: 12rpx;
}

.input-title {
  color: #222;
}

/* --- 通用按钮 --- */
.login-btn {
  height: 88rpx;
  border: none;
  font-size: 30rpx;
  font-weight: 500;
  position: relative;
  box-sizing: border-box;
}

.login-btn::after {
  border: none;
}

.primary-btn {
  background: #241DC2;
  color: #fff;
}

.login-submit {
  margin-top: 32rpx;
  background: #ddd;
  color: #fff;
}

.login-submit.active {
  background: #241DC2;
}

.login-submit.loading {
  color: transparent;
}

.login-submit.loading .btn-spinner {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.login-submit.disabled {
  background: #ddd;
  color: #fff;
}

/* --- 表单输入 --- */
.input-field {
  height: 88rpx;
  padding: 0 24rpx;
  border-bottom: 1rpx solid #ccc;
}

.field-prefix {
  font-size: 30rpx;
  color: #222;
}

.prefix-divider {
  width: 2rpx;
  height: 32rpx;
  background: #e0e0e0;
  margin: 0 16rpx;
}

.phone-input,
.code-input {
  height: 100%;
  font-size: 30rpx;
  color: #222;
}

.placeholder {
  color: #bbb;
}

.clear-x {
  width: 58rpx;
  height: 48rpx;
  font-size: 28rpx;
  color: #ccc;
}

/* 获取验证码按钮 */
.send-code-btn {
  height: 64rpx;
  padding: 0 24rpx;
  background: transparent;
  border: 1rpx solid #241DC2;
  font-size: 26rpx;
  color: #241DC2;
  white-space: nowrap;
}

.send-code-btn.disabled {
  border-color: #999;
  color: #999;
}

.send-code-btn.loading .btn-text {
  color: transparent;
}

.send-code-btn.loading .btn-spinner {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

/* --- 语音验证码 --- */
.voice-link-row {
  padding: 16rpx 0 8rpx;
}

.voice-link {
  margin-left: 4rpx;
}

/* --- 其他登录方式 --- */
.other-login {
  gap: 24rpx;
}

.divider-line {
  height: 2rpx;
  background: #e8e8e8;
}

.other-icon {
  gap: 8rpx;
}

.icon-circle {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  background: #f5f5f7;
}

/* --- 协议弹窗 --- */
.agreement-popup {
  background: rgba(0, 0, 0, 0.5);
  z-index: 1100;
}

.agreement-popup-content {
  width: 560rpx;
  padding: 48rpx 40rpx 32rpx;
}

.agreement-popup-title {
  font-size: 34rpx;
}

.agreement-popup-text {
  line-height: 1.6;
}

.agreement-btn {
  height: 80rpx;
  font-size: 28rpx;
  border: none;
  box-sizing: border-box;
}

.agreement-btn::after {
  border: none;
}

.agreement-btn.reject {
  background: #f5f5f5;
  color: #666;
}

.agreement-btn.accept {
  background: #241DC2;
  color: #fff;
}
</style>
