<template>
  <half-sheet :show="sheetShow" height="78vh" :z-index="1000" @update:show="handleSheetUpdate" @open="onOpen"
    @close="onClose">
    <image class="headerBg" :src="`${imgPrefix}wxa4.0/login/loginBg.png`" mode="widthFix"></image>
    <view class="login-view">
      <!-- 共用: 关闭按钮 -->
      <view class="close-btn" @click="close">✕</view>

      <!-- quick 块: logo + 快捷登录按钮 -->
      <view class="login-block login-block--quick" :class="{ 'login-block--show': currentView === 'quick' }">
        <image class="quick-logo" :src="imgPrefix + 'wxa4.0/logo.png'" mode="aspectFit" />
        <view v-if="!agreed" class="login-btn primary-btn" @click="checkAndQuickLogin">
          手机号码快捷登录
        </view>
        <button v-else class="login-btn primary-btn" open-type="getPhoneNumber" @getphonenumber="onGetPhoneNumber">
          手机号码快捷登录
        </button>
      </view>

      <!-- input 块: 标题 + 手机号 + 验证码 + 登录/注册 + 语音 -->
      <view class="login-block login-block--input" :class="{ 'login-block--show': currentView === 'input' }">
        <view class="input-header">
          <text class="input-title">手机号登录</text>
          <text class="input-subtitle">未注册手机号登录后自动注册为同城酒库会员</text>
        </view>
        <view class="input-field">
          <text class="field-prefix">+86</text>
          <view class="prefix-divider" />
          <input class="phone-input" type="number" maxlength="11" :value="phoneNumber" @input="onPhoneInput"
            placeholder="请输入手机号码" placeholder-class="placeholder" />
          <view v-if="phoneNumber" class="clear-x" @click.stop="clearPhone">✕</view>
        </view>
        <view class="input-field code-field">
          <input class="code-input" type="number" maxlength="6" :value="verifyCode" @input="onCodeInput"
            placeholder="请输入验证码" placeholder-class="placeholder" />
          <view class="send-code-btn" :class="{ disabled: !canSendCode, loading: sendCodeLoading }"
            :disabled="!canSendCode" @click="sendCode">
            <text class="btn-text">{{ countdownText }}</text>
            <view v-if="sendCodeLoading" class="btn-spinner small" />
          </view>
        </view>
        <view class="login-btn login-submit" :class="{ active: canLoginBtn, disabled: !canLoginBtn, loading: loginLoading }"
          @click="codeLogin">
          <view v-if="loginLoading" class="btn-spinner small" />
          <text v-else>登录/注册</text>
        </view>
        <view class="voice-link-row" @click="sendVoiceCode">
          <text class="voice-text">没有收到短信验证？请尝试</text>
          <text class="voice-link">语音验证码</text>
        </view>
      </view>

      <!-- 共用: 协议勾选 -->
      <agreement-row :agreed="agreed" @toggle="toggleAgreement" @open="openAgreement" />

      <!-- 共用: 其他登录方式 -->
      <view class="other-login">
        <view class="divider">
          <view class="divider-line" />
          <text class="divider-text">其他登录方式</text>
          <view class="divider-line" />
        </view>
        <view class="other-icon" @click="switchView(currentView === 'quick' ? 'input' : 'quick')">
          <image class="icon-circle" :src="currentView === 'quick'
            ? `${imgPrefix}wxa4.0/other/login-phone.png`
            : `${imgPrefix}wxa4.0/other/login-wechat.png`" mode="aspectFit" />
          <text class="icon-label">{{ currentView === 'quick' ? '手机号' : '微信登录' }}</text>
        </view>
      </view>
    </view>

    <!-- 协议提醒弹窗 -->
    <view v-if="popupStatus" class="agreement-popup" @click="popupStatus = false">
      <view class="agreement-popup-content" @click.stop>
        <view class="agreement-popup-title">用户协议与隐私政策</view>
        <view class="agreement-popup-text">
          未注册手机号登录后将自动生成账号, 请认真阅读
          <text class="link" @click="openAgreement('privacy')">《隐私政策》</text>和
          <text class="link" @click="openAgreement('user')">《用户协议》</text>
          的全部条款, 接受后可开始使用我们的服务
        </view>
        <view class="agreement-popup-btns">
          <view class="agreement-btn reject" @click="popupStatus = false">不同意</view>
          <button v-if="currentView === 'quick'" class="agreement-btn accept" open-type="getPhoneNumber"
            @getphonenumber="agreePopup($event)">同意</button>
          <view v-else class="agreement-btn accept" @click="agreePopup()">同意</view>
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
const openAgreement = (type) => {
  uni.navigateTo({ url: type === 'privacy' ? '/pages/webview/privacy' : '/pages/webview/agreement' })
}

// --- 输入 ---
const onPhoneInput = (e) => { phoneNumber.value = sanitizePhone(e.detail.value) }
const clearPhone = () => { phoneNumber.value = ''; console.log("dinale") }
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
}
</script>

<style scoped>
/* ── login-view ── */
.login-view {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 80rpx 56rpx 60rpx;
  border-top-left-radius: 32rpx;
  border-top-right-radius: 32rpx;
}

.headerBg {
  width: 100%;
  position: absolute;
  border-radius: 32rpx 32rpx 0 0;
}

/* ── login-block: 两个 block 始终渲染, class 控制显示 ── */
.login-block {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  display: flex;
  flex-direction: column;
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

/* ── 关闭按钮 ── */
.close-btn {
  position: absolute;
  top: 24rpx;
  right: 32rpx;
  width: 60rpx;
  height: 60rpx;
  font-size: 40rpx;
  color: #999;
}

/* ── quick 块 ── */
.quick-logo {
  width: 160rpx;
  height: 160rpx;
  margin: 40rpx auto 48rpx;
}

/* ── input 块 ── */
.input-header {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  margin-bottom: 32rpx;
}

.input-title {
  font-size: 40rpx;
  font-weight: 600;
  color: #222;
}

.input-subtitle {
  font-size: 26rpx;
  color: #999;
}

/* ── 通用按钮 ── */
/* view 按钮 & 带 open-type 必须保留的 button 共用此样式 */
.login-btn {
  width: 100%;
  height: 88rpx;
  border-radius: 44rpx;
  border: none;
  font-size: 30rpx;
  font-weight: 500;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  box-sizing: border-box;
}

/* 保留的 <button open-type> 覆盖微信默认样式 */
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

/* disabled 态(用 class 而非属性选择器, 因微信小程序组件 wxss 不允许属性选择器) */
.login-submit.disabled {
  background: #ddd;
  color: #fff;
}

/* ── 表单输入 ── */
.input-field {
  display: flex;
  align-items: center;
  height: 88rpx;
  padding: 0 24rpx;
  margin-bottom: 16rpx;
  border-bottom: 1rpx solid #ccc;
}

.field-prefix {
  font-size: 30rpx;
  color: #222;
  font-weight: 500;
}

.prefix-divider {
  width: 2rpx;
  height: 32rpx;
  background: #e0e0e0;
  margin: 0 16rpx;
}

.phone-input,
.code-input {
  flex: 1;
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
  text-align: center;
  color: #ccc;
}

/* 获取验证码按钮 */
.send-code-btn {
  position: relative;
  height: 64rpx;
  padding: 0 24rpx;
  background: transparent;
  border: 1rpx solid #241DC2;
  border-radius: 32rpx;
  font-size: 26rpx;
  color: #241DC2;
  display: flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
  overflow: hidden;
}

.send-code-btn.disabled {
  border-color: #999;
  color: #999;
}

/* loading 状态: 文字透明但仍占位, spinner 绝对居中覆盖 */
.send-code-btn.loading .btn-text {
  color: transparent;
}

.send-code-btn.loading .btn-spinner {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

/* countdown 期间也保持 disabled 样式(canSendCode 已返回 false, 此处留作冗余兜底) */

/* ── 错误提示 ── */
.error-row {
  display: flex;
  align-items: center;
  gap: 8rpx;
  padding: 8rpx 0;
  font-size: 26rpx;
}

.error-text {
  font-size: 24rpx;
  color: #ff4d4f;
}

/* ── 语音验证码 ── */
.voice-link-row {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 16rpx 0 8rpx;
  font-size: 26rpx;
}

.voice-text {
  color: #999;
}

.voice-link {
  color: #241DC2;
  margin-left: 4rpx;
}

/* ── 其他登录方式 ── */
.other-login {
  margin-top: 32rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24rpx;
}

.divider {
  display: flex;
  align-items: center;
  gap: 24rpx;
  width: 100%;
}

.divider-line {
  flex: 1;
  height: 2rpx;
  background: #e8e8e8;
}

.divider-text {
  font-size: 24rpx;
  color: #bbb;
}

.other-icon {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
}

.icon-circle {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  background: #f5f5f7;
}

.icon-label {
  font-size: 24rpx;
  color: #666;
}

/* ── 协议弹窗 ── */
.agreement-popup {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1100;
}

.agreement-popup-content {
  width: 560rpx;
  background: #fff;
  border-radius: 24rpx;
  padding: 48rpx 40rpx 32rpx;
}

.agreement-popup-title {
  font-size: 34rpx;
  font-weight: 600;
  color: #222;
  text-align: center;
  margin-bottom: 24rpx;
}

.agreement-popup-text {
  font-size: 26rpx;
  color: #666;
  line-height: 1.6;
  margin-bottom: 32rpx;
}

.agreement-popup-btns {
  display: flex;
  gap: 24rpx;
}

.agreement-btn {
  flex: 1;
  height: 80rpx;
  border-radius: 40rpx;
  border: none;
  font-size: 28rpx;
  box-sizing: border-box;
}

/* 保留的 <button open-type> 覆盖微信默认样式 */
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

.link {
  color: #241DC2;
}
</style>
