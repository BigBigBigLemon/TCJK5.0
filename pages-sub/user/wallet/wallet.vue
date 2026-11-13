<template>
    <view class="wallet-page">
        <!-- 余额卡片 -->
        <view class="balance-card" :style="{ backgroundImage: `url(${imgPrefix}wxa4.0/my/walletBg.png)` }">
            <view class="balance-top">
                <view>
                    <view class="label">总资产(元)</view>
                    <view class="total nf600">{{ formatMoney(walletData.total) }}</view>
                </view>
                <view class="detail-link" @click="toDetail">
                    <text>查看明细</text>
                    <image class="right-icon" :src="`${imgPrefix}wxa4.0/other/right1.png`" mode="widthFix" />
                </view>
            </view>
            <view class="balance-bottom">
                <view>
                    <view class="label small">可用(元)</view>
                    <view class="num nf600">{{ formatMoney(walletData.balance) }}</view>
                </view>
                <view class="freeze" @click="toFrozen">
                    <view class="label small">冻结中(元)
                        <image class="right-icon" :src="`${imgPrefix}wxa4.0/other/right1.png`" mode="widthFix" />
                    </view>
                    <view class="num nf600">{{ formatMoney(walletData.frozen) }}</view>
                </view>
            </view>
        </view>

        <!-- 充值金额 -->
        <view class="card">
            <view class="card-title">
                <text>充值金额(元)</text>
                <text class="link" @click="amendPwdHandler">修改密码</text>
            </view>
            <view class="input-row">
                <text class="symbol">￥</text>
                <input class="input-row-input" v-model="priceNum" type="digit" placeholder="请输入充值金额" />
            </view>
            <view class="rule-tip" :class="{ error: ruleError }">
                {{ ruleTip }}
            </view>
            <view class="preview-box">
                <view class="preview-row">
                    <text>可用(元)</text>
                    <text class="value">¥{{ pricePreview.usable }}</text>
                </view>
                <view class="preview-row">
                    <text>冻结(元)</text>
                    <text class="value">¥{{ pricePreview.freeze }}</text>
                </view>
            </view>
        </view>

        <!-- 邀请码 -->
        <view class="card flex items-center gap-md">
            <view class="card-title flex-shrink-0">邀请码(选填)</view>
            <input class="flex-1" type="number" v-model="employeeCode" placeholder="请输入邀请码" />
        </view>

        <!-- 支付方式 -->
        <view class="card">
            <view class="card-title">支付方式</view>
            <view class="pay-item">
                <image class="pay-item-icon" :src="`${imgPrefix}wxa4.0/other/weChat.png`" mode="widthFix" />
                <text class="pay-item-text">微信支付</text>
                <image class="radio-img" :src="payChecked" mode="aspectFit" />
            </view>
        </view>

        <!-- 充值规则 -->
        <view class="rules" v-if="descriptions.length">
            <view class="rules-title">充值规则</view>
            <view class="rules-text" v-for="(item, i) in descriptions" :key="i">{{ item }}</view>
        </view>

        <!-- 底部充值按钮 -->
        <view class="bottom-btn">
            <view class="bottom-btn-btn" :disabled="ruleError || !priceNum" @click="payChange">充值</view>
        </view>

        <!-- 弹窗: 开通钱包 -->
        <view class="modal-mask" v-if="walletPopup">
            <view class="modal-content">
                <view class="modal-title">开通电子钱包</view>
                <view class="modal-body">暂未开通电子钱包，请先开通再充值</view>
                <view class="modal-btns">
                    <button class="modal-btns-btn btn-cancel" @click="walletPopup = false">不同意</button>
                    <button class="modal-btns-btn btn-confirm" @click="toRegister">同意</button>
                </view>
            </view>
        </view>

        <!-- 弹窗: 实名认证 -->
        <view class="modal-mask bottom-sheet" v-if="kycPopup">
            <view class="modal-content">
                <view class="modal-title">完善个人信息</view>
                <view class="modal-body">
                    尊敬的客户，由于充值金额≥10000元，依商务部《单用途商业预付款管理办法》，需对您的身份进行校验。
                </view>
                <view class="kyc-form">
                    <view class="kyc-item">
                        <text class="kyc-item-label">姓名</text>
                        <input class="kyc-item-input" v-model="kycParams.name" type="text" placeholder="请输入真实姓名" />
                    </view>
                    <view class="kyc-item">
                        <text class="kyc-item-label">身份证号码</text>
                        <input class="kyc-item-input" v-model="kycParams.idCard" type="idcard" maxlength="18"
                            placeholder="请输入18位身份证号" />
                    </view>
                </view>
                <view class="modal-btns single">
                    <button class="modal-btns-btn" :disabled="!kycParams.name || !kycParams.idCard"
                        @click="payOrder(kycParams)">确定</button>
                </view>
                <view class="kyc-tip">根据国家相关法律法规，请务必真实准确填写，我们将严格保密!</view>
            </view>
        </view>
    </view>
</template>

<script setup>
import { computed, ref, reactive } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { getWalletBalance, getRechargeAmount, walletRecharge } from '@/api/wallet'
import { formatMoney, toast } from '@/utils'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const userStore = useUserStore()

// ===== 支付方式图片 =====
const checkedImg = `${imgPrefix}wxa4.0/other/checkbox-checked.png`
const uncheckedImg = `${imgPrefix}wxa4.0/other/checkbox.png`
const payChecked = ref(checkedImg) // 当前选中的支付方式图片

// ===== 状态 =====
const walletData = ref({})
const amountNum = ref({})
const priceNum = ref('')
const employeeCode = ref('')
const walletPopup = ref(false)
const kycPopup = ref(false)
const kycParams = reactive({ name: '', idCard: '' })

// ===== 常量 =====
const FIXED_LAT = 31.839549
const FIXED_LON = 108.247175

// ===== 计算 =====
const price = computed(() => Number(priceNum.value) || 0)

const descriptions = computed(() => walletData.value?.chargePromotion?.descriptions || [])
const ruleError = computed(() => {
    const num = price.value
    if (!num) return false
    const rechargeMin = (amountNum.value.rechargeAmount || 0) / 100
    const base = (amountNum.value.amount || 0) / 100
    if (!base) return true
    return num < rechargeMin || !Number.isInteger(num / base)
})
const ruleTip = computed(() => {
    const rechargeMin = (amountNum.value.rechargeAmount || 0) / 100
    const base = (amountNum.value.amount || 100) / 100
    return `${rechargeMin}起充，仅充${base}的整数倍`
})

// 合并预览: 一次计算, 两边复用
const pricePreview = computed(() => {
    if (!price.value || ruleError.value) return { usable: '0.00', freeze: '0.00' }
    const r = computePriceResult(price.value)
    return { usable: r.usable.toFixed(2), freeze: r.freeze.toFixed(2) }
})

const computePriceResult = (num) => {
    const data = walletData.value
    const frozenRate = data?.frozenRule?.frozenRate || 0
    let freeze = num * frozenRate
    const rules = data?.chargePromotion?.rules
    if (Array.isArray(rules) && num) {
        const priceFen = num * 100
        const rule = rules.find(r => priceFen >= r.chargeMinAmount && priceFen <= r.chargeMaxAmount)
        if (rule) {
            if (rule.presentAmount == null && rule.saleAmount == null) {
                console.error('中台配置错误: 无可用金额和冻结金额')
            } else if (rule.saleAmount != null) {
                freeze += num * rule.saleAmount / 100
            } else {
                freeze += rule.presentAmount / 100
            }
        }
    }
    const usable = num * (1 - frozenRate)
    return { freeze, usable }
}

// ===== 数据加载 =====
const loadData = async () => {
    try {
        const [balance, amount] = await Promise.all([
            getWalletBalance(),
            getRechargeAmount({ depotCode: '', lat: FIXED_LAT, lon: FIXED_LON }),
        ])
        walletData.value = balance || {}
        amountNum.value = amount || {}
    } catch (err) {
        console.error('[loadData]', err)
    }
}

// ===== 事件 =====
const amendPwdHandler = () => {
    if (!userStore.userInfo?.hasTurnedOnWallet) {
        walletPopup.value = true
        return
    }
    uni.navigateTo({ url: '/pages-sub/user/wallet/register' })
}

const toDetail = () => {
    uni.navigateTo({ url: '/pages-sub/user/wallet/detail' })
}
const toFrozen = () => {
    uni.navigateTo({ url: '/pages-sub/user/wallet/frozen' })
}

const toRegister = () => {
    walletPopup.value = false
    uni.navigateTo({ url: '/pages-sub/user/wallet/register?viewType=walletRegister' })
}

const payChange = () => {
    if (!userStore.userInfo?.hasTurnedOnWallet) {
        walletPopup.value = true
        return
    }
    const base = (amountNum.value.amount || 100) / 100
    if (!Number.isInteger(price.value / base)) {
        toast(`充值金额必须是${base}的倍数`)
        return
    }
    if (price.value >= 10000) {
        kycPopup.value = true
        return
    }
    payOrder()
}

const payOrder = async (kycInfo) => {
    try {
        const ret = await walletRecharge({
            amount: price.value * 100,
            channel: 'WXA',
            chargeSource: 'WECHAT',
            mobile: userStore.userInfo?.mobile,
            handler: userStore.userInfo?.mobile,
            identityNumber: kycInfo?.idCard || '',
            realName: kycInfo?.realName || kycInfo?.name || '',
            lon: FIXED_LON,
            lat: FIXED_LAT,
            openid: uni.getStorageSync('openid') || '',
            employeeCode: employeeCode.value || '',
        })
        kycPopup.value = false
        wxPay(ret?.payInfo)
    } catch (err) {
        console.error('[payOrder]', err)
    }
}

const wxPay = (payInfo) => {
    if (!payInfo) {
        toast('支付失败')
        return
    }
    const data = typeof payInfo === 'string' ? JSON.parse(payInfo) : payInfo
    uni.requestPayment({
        provider: 'wxpay',
        timeStamp: data.timeStamp,
        nonceStr: data.nonceStr,
        package: data.package,
        signType: data.signType,
        paySign: data.paySign,
        success: async () => {
            toast('充值成功', 'success')
            await loadData()
            setTimeout(() => uni.switchTab({ url: '/pages/home/index' }), 800)
        },
        fail: () => toast('支付已取消'),
    })
}

// ===== 生命周期 =====
onShow(() => {
    if (userStore.isLogin) loadData()
})
</script>

<style>
.wallet-page {
    min-height: 100vh;
    background: #f5f5f5;
    padding: 32rpx 32rpx 200rpx;
    box-sizing: border-box;
}

/* ===== 余额卡片 ===== */
.balance-card {
    width: auto;
    height: 264rpx;
    background-size: 100% 100%;
    border-radius: 16rpx;
    padding: 32rpx;
    color: #fff;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
}

.balance-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
}

.balance-top .label {
    font-size: 28rpx;
    opacity: 0.9;
}

.balance-top .total {
    font-size: 64rpx;
    font-weight: 600;
    margin-top: 32rpx;
    line-height: 1;
}

.detail-link {
    display: flex;
    align-items: center;
    font-size: 24rpx;
    opacity: 0.9;
}

.detail-link .right-icon,
.label .right-icon {
    width: 28rpx;
    height: 28rpx;
    margin-left: 4rpx;
}

.balance-bottom {
    display: flex;
}

.balance-bottom .label.small {
    font-size: 24rpx;
    opacity: 0.7;
    display: flex;
    align-items: center;
}

.balance-bottom .num {
    font-size: 28rpx;
    font-weight: 600;
    margin-top: 6rpx;
}

.balance-bottom .freeze {
    margin-left: auto;
}

/* ===== 通用卡片 ===== */
.card {
    background: #fff;
    border-radius: 16rpx;
    padding: 32rpx;
    margin-top: 32rpx;
}

.card-title {
    font-size: 28rpx;
    font-weight: 500;
    color: #111;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.card-title .link {
    font-size: 24rpx;
    color: #241dc2;
    font-weight: 400;
}

/* 充值输入 */
.input-row {
    display: flex;
    align-items: center;
    border-bottom: 2rpx solid #ccc;
    padding: 24rpx 0 16rpx;
}

.input-row .symbol {
    font-size: 32rpx;
    font-weight: 500;
    color: #111;
    margin: 8rpx 8rpx 0 0;
}

.input-row-input {
    flex: 1;
    font-size: 42rpx;
    color: #111;
}

.rule-tip {
    margin-top: 16rpx;
    font-size: 24rpx;
    color: #999;
}

.rule-tip.error {
    color: #ff581b;
}

.preview-box {
    margin-top: 32rpx;
    background: #f5f5f5;
    border-radius: 8rpx;
    padding: 24rpx;
}

.preview-row {
    display: flex;
    justify-content: space-between;
    font-size: 24rpx;
    color: #999;
    line-height: 44rpx;
}

.preview-row+.preview-row {
    margin-top: 8rpx;
}

.preview-row .value {
    color: #999;
}

/* 支付方式 */
.pay-item {
    display: flex;
    align-items: center;
    margin-top: 24rpx;
    padding-bottom: 24rpx;
}

.pay-item-icon {
    width: 48rpx;
    margin-right: 16rpx;
}

.pay-item-text {
    flex: 1;
    font-size: 28rpx;
    color: #111;
}

.pay-item .radio-img {
    width: 36rpx;
    height: 36rpx;
}

/* 充值规则 */
.rules {
    margin-top: 32rpx;
}

.rules-title {
    font-size: 24rpx;
    color: #111;
    line-height: 36rpx;
}

.rules-text {
    font-size: 24rpx;
    color: #757575;
    line-height: 36rpx;
    margin-top: 4rpx;
}

/* ===== 底部按钮 ===== */
.bottom-btn {
    position: fixed;
    bottom: 0;
    left: 0;
    width: 100%;
    background: #fff;
    padding: 32rpx 32rpx calc(env(safe-area-inset-bottom));
    box-sizing: border-box;
}

.bottom-btn-btn {
    width: 100%;
    height: 88rpx;
    text-align: center;
    line-height: 88rpx;
    background: #241dc2;
    color: #fff;
    border-radius: 44rpx;
    font-size: 32rpx;
    font-weight: 500;
}

.bottom-btn-btn.disabled {
    background: #ccc;
}

.bottom-btn-btn::after {
    border: none;
}

/* ===== 弹窗 ===== */
.modal-mask {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
    z-index: 999;
    display: flex;
    align-items: center;
    justify-content: center;
}

.modal-mask.bottom-sheet {
    align-items: flex-end;
}

.modal-content {
    width: 600rpx;
    background: #fff;
    border-radius: 32rpx;
    padding: 48rpx 40rpx;
    box-sizing: border-box;
}

.modal-mask.bottom-sheet .modal-content {
    width: 100%;
    border-radius: 32rpx 32rpx 0 0;
    padding-bottom: calc(48rpx + env(safe-area-inset-bottom));
}

.modal-title {
    font-size: 32rpx;
    font-weight: 600;
    color: #111;
    text-align: center;
    margin-bottom: 32rpx;
}

.modal-body {
    font-size: 28rpx;
    color: #757575;
    text-align: center;
    line-height: 42rpx;
}

.modal-btns {
    display: flex;
    gap: 24rpx;
    margin-top: 40rpx;
}

.modal-btns.single {
    display: block;
}

.modal-btns-btn {
    flex: 1;
    height: 88rpx;
    line-height: 88rpx;
    border-radius: 44rpx;
    font-size: 32rpx;
    font-weight: 500;
    padding: 0;
}

.modal-btns-btn::after {
    border: none;
}

.modal-btns .btn-cancel {
    background: #fff;
    border: 2rpx solid #241dc2;
    color: #241dc2;
}

.modal-btns .btn-confirm {
    background: #241dc2;
    color: #fff;
}

.modal-btns.single .modal-btns-btn {
    width: 100%;
    background: #241dc2;
    color: #fff;
}

.modal-btns.single .modal-btns-btn.disabled {
    background: #ccc;
}

/* KYC 表单 */
.kyc-form {
    margin-top: 32rpx;
}

.kyc-item {
    display: flex;
    align-items: center;
    background: #f5f5f5;
    border-radius: 12rpx;
    padding: 0 24rpx;
    height: 94rpx;
}

.kyc-item+.kyc-item {
    margin-top: 16rpx;
}

.kyc-item-label {
    font-size: 28rpx;
    color: #111;
    font-weight: 500;
    margin-right: 16rpx;
    flex-shrink: 0;
}

.kyc-item-input {
    flex: 1;
    font-size: 28rpx;
    color: #111;
}

.kyc-tip {
    font-size: 24rpx;
    color: #999;
    text-align: center;
    margin-top: 16rpx;
    line-height: 36rpx;
}
</style>
