<template>
  <custom-navbar title="身份验证" />
  <view class="root">
    <view class="page-title">身份验证</view>

    <view class="tip-text">验证码已发送至 {{ maskedMobile }}，注意查收！</view>
    <view class="tip-text-alt">该手机号无法使用，请拨打 4008-519-519 注销</view>

    <view class="input-row">
      <input class="input-code" type="number" v-model="smsCode" maxlength="6" placeholder="请输入验证码" />
      <view class="code-btn" :class="{ disabled: cooldown > 0 }" @click="sendCode">
        {{ cooldown > 0 ? `${cooldown}s 后重发` : '获取验证码' }}
      </view>
    </view>

    <view class="btn-submit" :class="{ disabled: !canSubmit }" @click="submit">
      确认注销
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onUnmounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { logoff } from '@/api/user'
import { toast, hidePhone } from '@/utils'

const userStore = useUserStore()

// 从 logOff 页面传过来的参数
const reasonCode = ref('')
const remark = ref('')

const smsCode = ref('')
const cooldown = ref(0)
let timer = null

const maskedMobile = computed(() => hidePhone(userStore.userInfo?.mobile))
const canSubmit = computed(() => smsCode.value.length === 6)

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

const sendCode = async () => {
  if (cooldown.value > 0) return
  try {
    await userStore.sendSms({ mobile: userStore.userInfo?.mobile, type: 'LOGOUT' })
    toast('验证码已发送', 'success')
    startCooldown()
  } catch (e) {
    console.error('[sendCode]', e)
  }
}

const submit = async () => {
  if (!canSubmit.value) return
  uni.showModal({
    title: '提示',
    content: '确定要注销账号吗？注销后无法恢复',
    confirmColor: '#FF581B',
    success: async (res) => {
      if (!res.confirm) return
      try {
        await logoff({
          mobile: userStore.userInfo?.mobile,
          channelType: 'WXA',
          code: reasonCode.value,
          remark: remark.value,
          smsCode: smsCode.value,
        })
        toast('注销成功', 'success')
        // 清理登录态 + 回首页
        await userStore.logoutAction()
        setTimeout(() => {
          uni.reLaunch({ url: '/pages/my' })
        }, 1500)
      } catch (e) {
        console.error('[logoff]', e)
      }
    },
  })
}

onLoad((option) => {
  reasonCode.value = option?.code || ''
  remark.value = option?.remark ? decodeURIComponent(option.remark) : ''
})

onUnmounted(() => {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
})
</script>

<style scoped>
.root {
  background: #f5f5f5;
  padding: 32rpx;
  padding-bottom: calc(32rpx + env(safe-area-inset-bottom));
}

.page-title {
  font-size: 32rpx;
  font-weight: 500;
  color: #111;
  padding-bottom: 24rpx;
}

.tip-text {
  font-size: 28rpx;
  color: #111;
  line-height: 42rpx;
}

.tip-text-alt {
  color: #999;
  font-size: 24rpx;
  margin-top: 12rpx;
}

.input-row {
  margin-top: 46rpx;
  padding: 0 16rpx;
  height: 92rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 2rpx solid #ccc;
}

.input-code {
  flex: 1;
  height: 88rpx;
  font-size: 28rpx;
  color: #111;
}

.code-btn {
  width: 148rpx;
  height: 48rpx;
  border-radius: 24rpx;
  border: 2rpx solid #241DC2;
  color: #241DC2;
  background: #fff;
  font-size: 20rpx;
  text-align: center;
  line-height: 48rpx;
  margin: 0;
}

.code-btn.disabled {
  color: #999;
}

.btn-submit {
  position: fixed;
  left: 0;
  right: 0;
  bottom: calc(48rpx + env(safe-area-inset-bottom));
  width: 622rpx;
  height: 88rpx;
  margin: 0 auto;
  background: #241DC2;
  border-radius: 44rpx;
  color: #fff;
  font-size: 28rpx;
  font-weight: 500;
  text-align: center;
  line-height: 88rpx;
}

.btn-submit.disabled {
  background: #ccc;
}
</style>
