<template>
    <half-sheet class="vipcode-dialog" v-model:show="visible" :height="'auto'" :hide-tab-bar="true" :z-index="999">
        <!-- 头部标题栏 -->
        <view class="vipcode-header">
            <text class="vipcode-header-title">会员码</text>
            <uni-icons class="vipcode-header-close" type="closeempty" size="20" color="#999" @click="close" />
        </view>

        <!-- 内容卡片 —— 主题 CSS 变量注入, 子节点消费 -->
        <view class="vipcode-content" :style="vipThemeVars">
            <!-- 会员信息区 -->
            <view class="vipcode-info">
                <image class="vipcode-info-icon" :src="vipIconUrl" mode="heightFix" />
                <text class="vipcode-info-greet">亲爱的{{ userStore.userInfo?.nickName || '用户' }}，{{ timePeriod }}好</text>
            </view>
            <view class="vipcode-info-border"></view>

            <!-- 二维码 -->
            <view class="vipcode-qr-wrap">
                <view v-if="qrLoading" class="vipcode-qr-placeholder">加载中...</view>
                <umi-barcode v-else-if="codeData" class="qr-barcode flex-shrink-0" :value="codeData"
                    :foreground="themeColor" :width="440" :height="440" :margin="0" />
                <view v-else class="vipcode-qr-placeholder">获取失败</view>
            </view>
            <view class="vipcode-countdown">
                <text>{{ countDown === 0 ? '已过期' : countDown }}s</text>后自动刷新
            </view>
            <!-- 分割线 -->
            <view class="vipcode-divider"></view>

            <!-- 权益菜单 -->
            <view class="vipcode-equity">
                <view v-for="(item, index) in vipEquity" :key="index" class="vipcode-equity-item">
                    <image class="vipcode-equity-img" :src="imgPrefix + item.image" mode="aspectFill" />
                    <text class="vipcode-equity-name">{{ item.name }}</text>
                </view>
            </view>
        </view>

        <!-- 会员卡片 -->
        <image v-if="memberType !== 'SVIP_MEMBER' && memberCardInfo.icon" class="vipcode-membercard"
            :src="imgPrefix + memberCardInfo.icon" mode="scaleToFill" />

        <!-- 底部 CTA —— 与 .vipcode-content 平级, 拿不到 CSS 变量, 单独传颜色 -->
        <view v-if="memberType !== 'SVIP_MEMBER'" class="vipcode-cta" :style="{ backgroundImage: `url(${btnBgUrl})` }"
            @click="goToVipPage">
            <text class="vipcode-cta-text" :style="{ color: ctaTextColor }">{{ vipCtaText }}</text>
        </view>
    </half-sheet>
</template>

<script setup>
import { computed, ref, watch, onBeforeUnmount } from 'vue'
import { useUserStore } from '@/store/user'
import { useAppStore } from '@/store/app'
import { getMemberCardIconInfo } from '@/api/user'
import { navigate } from '@/utils/navigator'
import UmiBarcode from '@/uni_modules/umi-barcode/components/umi-barcode/umi-barcode.vue'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const userStore = useUserStore()
const appStore = useAppStore()

// ===== Props / Emits =====
const props = defineProps({
    show: { type: Boolean, default: false },
})
const emit = defineEmits(['update:show'])

// ===== 状态 =====
const visible = ref(props.show)
const countDown = ref(60)
const codeData = ref('')
const qrLoading = ref(false)
const memberCardInfo = ref({})
const memberEquityList = ref([])
let timer = null

// ===== 性能优化: 缓存时间戳 =====
const CACHE_TTL = 5 * 60 * 1000   // 权益/卡图缓存 5min
const QR_TTL = 60                 // 二维码有效期 60s (与 countdown 同步)
let equityCacheAt = 0             // 权益列表上次拉取时间
let cardCacheAt = 0               // 卡图上次拉取时间
let qrFreshUntil = 0              // 当前码过期绝对时间

// ===== 会员类型（直接取后端原始枚举）=====
const memberType = computed(() => userStore.userInfo?.type || '')

// ===== 主题配置 —— 单一数据源, 所有 memberType 差异集中在这里 =====
const THEME_MAP = {
    // 普通用户（无会员类型）
    NORMAL_MEMBER: {
        icon: `${imgPrefix}wxa4.0/other/tcVip.png`,
        ctaText: '立即开通',
        qrColor: '#111111',
        btnBgUrl: '/static/images/other/btn-plus.png',
        cssVars: {
            '--vip-bg': '#ffd01c',
            '--vip-theme': '#111111',
            '--vip-border': '#241dc2',
            '--vip-btn-text': '#111111',
        },
    },
    // PLUS 会员
    PAID_MEMBER: {
        icon: `${imgPrefix}wxa4.0/other/plusIcon.png`,
        ctaText: '立即升级',
        qrColor: '#fff',
        btnBgUrl: '/static/images/other/btn-vip.png',
        cssVars: {
            '--vip-bg': '#241DC2',
            '--vip-theme': '#fff',
            '--vip-border': '#FFD01C',
            '--vip-btn-text': '#FFD293',
        },
    },
    // VIP 会员 (FRANCHISEE_MEMBER 与 VIP_MEMBER 样式一致)
    FRANCHISEE_MEMBER: {
        icon: `${imgPrefix}wxa4.0/other/vipIcon.png`,
        ctaText: '立即续费',
        qrColor: '#ffd293',
        btnBgUrl: '/static/images/other/btn-vip.png',
        cssVars: {
            '--vip-bg': 'linear-gradient(11deg, #121212 0%, #3C2D23 100%)',
            '--vip-theme': '#ffd293',
            '--vip-border': '#FFD293',
            '--vip-btn-text': '#FFD293',
        },
    },
    VIP_MEMBER: {
        icon: `${imgPrefix}wxa4.0/other/vipIcon.png`,
        ctaText: '立即续费',
        qrColor: '#ffd293',
        btnBgUrl: '/static/images/other/btn-vip.png',
        cssVars: {
            '--vip-bg': 'linear-gradient(11deg, #121212 0%, #3C2D23 100%)',
            '--vip-theme': '#ffd293',
            '--vip-border': '#FFD293',
            '--vip-btn-text': '#FFD293',
        },
    },
    SVIP_MEMBER: {
        icon: `${imgPrefix}wxa4.0/other/svipIcon.png`,
        ctaText: '立即续费',
        qrColor: '#C4CFF6',
        btnBgUrl: '/static/images/other/btn-svip.png',
        cssVars: {
            '--vip-bg': 'linear-gradient(141deg, #0B1424 0%, #243151 76.5%, #222449 100%)',
            '--vip-theme': '#C4CFF6',
            '--vip-border': '#C4CFF6',
            '--vip-btn-text': '#C4CFF6',
        },
    },
}

const currentTheme = computed(() => THEME_MAP[memberType.value] || THEME_MAP.NORMAL_MEMBER)

// 派生 —— 模板需要的具体值
const vipIconUrl = computed(() => currentTheme.value.icon)
const vipCtaText = computed(() => currentTheme.value.ctaText)
const themeColor = computed(() => currentTheme.value.qrColor)
const btnBgUrl = computed(() => currentTheme.value.btnBgUrl)
const vipThemeVars = computed(() => currentTheme.value.cssVars)
// CTA 文字颜色: .vipcode-cta 与 .vipcode-content 平级, 拿不到 CSS 变量, 单独取
const ctaTextColor = computed(() => currentTheme.value.cssVars['--vip-btn-text'])

// ===== 权益菜单 =====
const VIP_EQUITY_MAP = {
    FRANCHISEE_MEMBER: [
        { name: '配送特权', image: 'wxa4.0/vipCode/vipDelivery.png' },
        { name: '每月权益礼包', image: 'wxa4.0/vipCode/vipMonth.png' },
        { name: '会员专享价', image: 'wxa4.0/vipCode/vipPrice.png' },
        { name: '生日礼遇', image: 'wxa4.0/vipCode/vipBirthday.png' },
    ],
    VIP_MEMBER: [
        { name: '配送特权', image: 'wxa4.0/vipCode/vipDelivery.png' },
        { name: '每月权益礼包', image: 'wxa4.0/vipCode/vipMonth.png' },
        { name: '省不足退差额', image: 'wxa4.0/vipCode/vipRefund.png' },
        { name: '生日礼遇', image: 'wxa4.0/vipCode/vipBirthday.png' },
    ],
    SVIP_MEMBER: [
        { name: '配送特权', image: 'wxa4.0/vipCode/svipDelivery.png' },
        { name: '每月权益礼包', image: 'wxa4.0/vipCode/svipMonth.png' },
        { name: '会员专享价', image: 'wxa4.0/vipCode/svipPrice.png' },
        { name: '生日礼遇', image: 'wxa4.0/vipCode/svipBirthday.png' },
    ],
    PAID_MEMBER: [
        { name: '配送特权', image: 'wxa4.0/vipCode/distribution.png' },
        { name: '每月权益礼包', image: 'wxa4.0/vipCode/month.png' },
        { name: '省不足退差额', image: 'wxa4.0/vipCode/refund.png' },
        { name: '生日礼遇', image: 'wxa4.0/vipCode/birthday.png' },
    ],
}

const DEFAULT_EQUITY = [
    { name: '配送特权', image: 'wxa4.0/vipCode/distribution.png' },
    { name: '生日礼遇', image: 'wxa4.0/vipCode/birthday.png' },
    { name: '购物无忧', image: 'wxa4.0/vipCode/shopping.png' },
]

const vipEquity = computed(() => {
    const t = userStore.userInfo?.type || ''
    const fromApi = memberEquityList.value.find(e => e.type === t)
    if (fromApi?.equityList?.length) {
        return fromApi.equityList.map(e => ({ name: e.name, image: e.image }))
    }
    return VIP_EQUITY_MAP[t] || DEFAULT_EQUITY
})

// ===== 问候语时段 =====
const timePeriod = computed(() => {
    const h = new Date().getHours()
    if (h < 12) return '早上'
    if (h < 18) return '下午'
    return '晚上'
})

// ===== 打开弹窗 =====
const open = async () => {
    visible.value = true
    emit('update:show', true)

    // 权益列表: 5min 内复用缓存
    if (Date.now() - equityCacheAt > CACHE_TTL) {
        equityCacheAt = Date.now()
        appStore.fetchMemberEquity().then(data => {
            memberEquityList.value = data?.equityList || []
        }).catch(() => { equityCacheAt = 0 })
    }

    // 卡图: 5min 内复用缓存
    if (Date.now() - cardCacheAt > CACHE_TTL) {
        cardCacheAt = Date.now()
        getMemberCardIconInfo().then(data => {
            memberCardInfo.value = data || {}
        }).catch(() => { cardCacheAt = 0 })
    }

    // 二维码: 剩余 >10s 时复用, 跳过 genCode
    const remain = Math.round((qrFreshUntil - Date.now()) / 1000)
    if (remain > 10 && codeData.value) {
        startCountdown(remain)
    } else {
        await refreshQrCode()
    }
}

// ===== 关闭弹窗 =====
const close = () => {
    stopTimer()
    visible.value = false
    emit('update:show', false)
}

// ===== 刷新二维码 =====
const refreshQrCode = async () => {
    qrLoading.value = true
    try {
        const data = await userStore.genCode()
        if (!visible.value) return   // 弹窗已关闭: 丢弃结果, 不重启定时器
        codeData.value = data || ''
        qrFreshUntil = Date.now() + QR_TTL * 1000
        startCountdown()
    } catch (err) {
        console.error('获取会员码失败', err)
        if (visible.value) uni.showToast({ title: '获取会员码失败，请重试', icon: 'none' })
    } finally {
        qrLoading.value = false
    }
}

const startCountdown = (initial = 60) => {
    stopTimer()
    countDown.value = initial
    timer = setInterval(() => {
        countDown.value -= 1
        if (countDown.value <= 0) {
            stopTimer()
            refreshQrCode()
        }
    }, 1000)
}

const stopTimer = () => {
    if (timer) {
        clearInterval(timer)
        timer = null
    }
}

// ===== 跳转会员页 —— 写入当前 type enum, vip/index.vue 读它来定位 swiper + 开弹窗 =====
const goToVipPage = () => {
    const t = memberType.value
    if (t && t !== 'SVIP_MEMBER') uni.setStorageSync('pendingVipType', t)
    close()
    navigate('/pages/vip/index')
}

// ===== Sync: v-model =====
watch(() => props.show, (v) => {
    if (v && !visible.value) open()
    else if (!v && visible.value) close()
})

watch(visible, (v) => {
    emit('update:show', v)
})

onBeforeUnmount(stopTimer)
</script>

<style scoped>
/* ===== 头部 ===== */
.vipcode-header {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 32rpx 32rpx 24rpx;
}

.vipcode-header-title {
    font-size: 32rpx;
    font-weight: 600;
    color: #111;
}

.vipcode-header-close {
    position: absolute;
    right: 32rpx;
    top: 50%;
    transform: translateY(-50%);
}

/* ===== 会员卡片 —— CSS 变量由 JS vipThemeVars 注入, 此处仅兜底 ===== */
.vipcode-content {
    --vip-bg: #ffd01c;
    --vip-theme: #010101;
    --vip-border: #241dc2;
    --vip-btn-text: #111111;

    position: relative;
    margin: 0 30rpx;
    height: 760rpx;
    border-radius: 20rpx;
    overflow: hidden;
    background: var(--vip-bg);
}

.vipcode-info {
    padding: 40rpx 40rpx 0;
    display: flex;
    align-items: center;
    gap: 8rpx;
}

.vipcode-info-icon {
    height: 44rpx;
}

.vipcode-info-greet {
    font-size: 32rpx;
    font-weight: 700;
    line-height: 48rpx;
    color: var(--vip-theme);
}

.vipcode-info-border {
    height: 4rpx;
    margin: 20rpx 40rpx 0;
    background-color: var(--vip-border);
}

/* ===== 二维码 ===== */
.vipcode-qr-wrap {
    width: 100%;
    height: 410rpx;
    display: flex;
    justify-content: center;
    align-items: center;
}

.vipcode-qr-placeholder {
    width: 310rpx;
    height: 310rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24rpx;
    color: #999;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 12rpx;
}

.vipcode-countdown {
    font-size: 20rpx;
    text-align: center;
    line-height: 30rpx;
    color: var(--vip-theme);
}

/* ===== 分割线 ===== */
.vipcode-divider {
    width: 100%;
    height: 16rpx;
    background: url('/static/images/other/fgx.png');
    background-size: 100% 100%;
    margin-top: 20rpx;
    position: relative;
    top: 10rpx;
}

/* ===== 权益菜单 —— 名称颜色消费 --vip-theme ===== */
.vipcode-equity {
    display: flex;
    justify-content: space-around;
    padding: 20rpx 0 32rpx;
}

.vipcode-equity-item {
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
}

.vipcode-equity-img {
    width: 96rpx;
    height: 96rpx;
}

.vipcode-equity-name {
    font-size: 24rpx;
    line-height: 36rpx;
    margin-top: 8rpx;
    color: var(--vip-theme);
}

/* ===== 会员卡片 ===== */
.vipcode-membercard {
    display: block;
    width: calc(100% - 60rpx);
    height: 240rpx;
    margin: 30rpx;
}

/* ===== 底部 CTA —— 背景图由模板 :style 直接注入 ===== */
.vipcode-cta {
    width: 690rpx;
    height: 120rpx;
    margin: 0 30rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    background-size: 100% 100%;
    background-repeat: no-repeat;
}

.vipcode-cta-text {
    font-size: 28rpx;
    font-weight: 700;
    line-height: 36rpx;
}
</style>
