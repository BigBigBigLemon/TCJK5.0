<script setup>
import { onLaunch, onShow, onHide } from '@dcloudio/uni-app'
import { installLegacyPathRewrite } from '@/utils/navigator'

onLaunch(() => {
  console.log('=== App Launch ===')
  // 全局 monkey patch uni 跳转 API, 后端下发的老路径自动重写
  installLegacyPathRewrite()
})

onShow(() => {
  console.log('=== App Show ===')
})

onHide(() => {
  console.log('=== App Hide ===')
})
</script>

<style>
@import './styles/animations.css';

/* ============================================
   自定义字体 (静态 @font-face)
   ============================================ */
@font-face {
  font-family: 'NumFont-600';
  src: url('https://tcjk-dev.oss-cn-beijing.aliyuncs.com/wxa4.0/numFont/D-DIN-PRO-600-SemiBold.otf');
  font-weight: 600;
  font-style: normal;
}

@font-face {
  font-family: 'homeFont-95W';
  src: url('https://tcjk-dev.oss-cn-beijing.aliyuncs.com/wxa4.0/homeFont/HYLingXinClassic95W.ttf');
  font-weight: normal;
  font-style: normal;
}

/* ============================================
   UniApp 小程序全局样式规范
   ============================================ */

/* ===== 0. 全局 box-sizing (border-box 基线) =====
   注: 微信小程序不支持 * 通配符, 枚举常用标签 */
page,
view,
text,
image,
button,
scroll-view,
swiper,
swiper-item,
input,
textarea,
form,
icon {
  box-sizing: border-box;
}

/* ===== 1. 设计 Token（CSS 变量）=====
------------------------------------------------ */
page {
  /* 品牌主色 */
  --brand-primary: #241DC2;
  --brand-primary-light: #2E26D1;
  --brand-gold: #FFD01C;
  --brand-accent: #FF581B;
  --brand-member: #172CE5;

  /* 中性色阶梯 */
  --color-bg: #F5F5F5;
  --color-card: #FFFFFF;
  --color-border: #EEEEEE;
  --color-divider: #F5F5F5;
  --color-text-primary: #111111;
  --color-text-regular: #333333;
  --color-text-secondary: #666666;
  --color-text-tertiary: #999999;
  --color-text-inverse: #FFFFFF;

  /* 状态色 */
  --color-success: #52C41A;
  --color-warning: #FAAD14;
  --color-error: #FF4D4F;
  --color-price: #F60000;

  /* 尺寸 */
  --radius-sm: 8rpx;
  --radius-md: 12rpx;
  --radius-lg: 16rpx;
  --radius-xl: 20rpx;

  /* 间距 */
  --spacing-xs: 8rpx;
  --spacing-sm: 16rpx;
  --spacing-md: 24rpx;
  --spacing-lg: 32rpx;
  --spacing-xl: 40rpx;
  --spacing-page: 32rpx;

  /* 字号阶梯 */
  --font-xs: 20rpx;
  --font-sm: 22rpx;
  --font-base: 24rpx;
  --font-md: 26rpx;
  --font-lg: 28rpx;
  --font-xl: 32rpx;
  --font-xxl: 36rpx;
  --font-hero: 40rpx;
}

/* ===== 2. Page 基础 ===== */
page {
  height: 100%;
  background-color: var(--color-bg);
  font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Helvetica,
    'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  font-size: var(--font-lg);
  color: var(--color-text-regular);
  line-height: 1.5;
}

/* ===== 3. 字体 ===== */
.num-font {
  font-family: 'NumFont-600';
}

.home-font {
  font-family: 'homeFont-95W';
}

.yahei-font {
  /* 跨平台黑体 fallback: iOS 苹方 → Android 系统黑体 → Windows 微软雅黑 → 兜底 */
  font-family: -apple-system, "PingFang SC", "Noto Sans SC", "Microsoft YaHei", Arial, sans-serif;
}


/* ===== 4. 全局工具类（Atomic CSS）===== */

/* --------- 页面容器 --------- */
.page-container {
  padding: var(--spacing-page);
  box-sizing: border-box;
}

/* Skyline 滚动页面标准布局: flex-root + page-scroll */
/* 配合 custom-navbar 使用, navbar 自带占位 view 在 flex 流中 */
.flex-root {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.page-scroll {
  flex: 1;
  width: 100%;
  overflow: auto;
}

/* empty-data 空态居中容器 (所有渲染器通用) */
.empty-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 70%;
}

/* --------- 字号 --------- */
.text-xs {
  font-size: var(--font-xs);
}

.text-sm {
  font-size: var(--font-sm);
}

.text-base {
  font-size: var(--font-base);
}

.text-md {
  font-size: var(--font-md);
}

.text-lg {
  font-size: var(--font-lg);
}

.text-xl {
  font-size: var(--font-xl);
}

/* --------- 颜色 --------- */
.text-color-primary {
  color: var(--color-text-primary);
}

.text-color-regular {
  color: var(--color-text-regular);
}

.text-color-secondary {
  color: var(--color-text-secondary);
}

.text-color-tertiary {
  color: var(--color-text-tertiary);
}

.text-color-inverse {
  color: var(--color-text-inverse);
}

.text-color-brand {
  color: var(--brand-primary);
}

.text-color-accent {
  color: var(--brand-accent);
}

/* --------- 字重 --------- */
.font-w500 {
  font-weight: 500;
}

.font-w700 {
  font-weight: 700;
}

.font-w900 {
  font-weight: 900;
}

/* --------- Flex --------- */
.flex-center {
  display: flex;
  align-items: center;
  justify-content: center;
}

.flex-between {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.flex-start {
  display: flex;
  align-items: center;
  justify-content: flex-start;
}

.flex-around {
  display: flex;
  align-items: center;
  justify-content: space-around;
}

.flex-col {
  display: flex;
  flex-direction: column;
}

.flex-col-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.items-start {
  align-items: flex-start;
}

.items-end {
  align-items: flex-end;
}

.items-baseline {
  align-items: baseline;
}

.flex {
  display: flex;
}

.flex-wrap {
  flex-wrap: wrap;
}

.flex-1 {
  flex: 1;
  min-width: 0;
}

.flex-shrink-0 {
  flex-shrink: 0;
}

/* --------- gap --------- */
.gap-md {
  gap: var(--spacing-md);
}

.gap-xs {
  gap: var(--spacing-xs);
}

/* --------- 背景 --------- */
.bg-card {
  background: var(--color-card);
}

.bg-white {
  background: var(--color-text-inverse);
}

.bg-bg {
  background: var(--color-bg);
}

.bg-brand {
  background: var(--brand-primary);
}

/* --------- 边框 --------- */
.border-b {
  border-bottom: 1rpx solid var(--color-border);
}

/* --------- 圆角 --------- */
.radius-sm {
  border-radius: var(--radius-sm);
}

/* 12rpx */
.radius-md {
  border-radius: var(--radius-md);
}

/* 16rpx */
.radius-lg {
  border-radius: var(--radius-lg);
}

/* 20rpx */
.radius-xl {
  border-radius: var(--radius-xl);
}

.radius-pill {
  border-radius: 9999rpx;
}

/* 胶囊 */

/* --------- Padding --------- */
.p-lg {
  padding: var(--spacing-lg);
}

.px-sm {
  padding-left: var(--spacing-sm);
  padding-right: var(--spacing-sm);
}

.px-md {
  padding-left: var(--spacing-md);
  padding-right: var(--spacing-md);
}

.px-lg {
  padding-left: var(--spacing-lg);
  padding-right: var(--spacing-lg);
}

.px-xl {
  padding-left: var(--spacing-xl);
  padding-right: var(--spacing-xl);
}

.py-lg {
  padding-top: var(--spacing-lg);
  padding-bottom: var(--spacing-lg);
}

/* --------- Margin --------- */
.mt-sm {
  margin-top: var(--spacing-sm);
}

.mt-md {
  margin-top: var(--spacing-md);
}

.mt-lg {
  margin-top: var(--spacing-lg);
}

.mt-xs {
  margin-top: var(--spacing-xs);
}

.mb-sm {
  margin-bottom: var(--spacing-sm);
}

.mb-md {
  margin-bottom: var(--spacing-md);
}

.mb-lg {
  margin-bottom: var(--spacing-lg);
}

.mb-xl {
  margin-bottom: var(--spacing-xl);
}


/* --------- 尺寸 --------- */
.w-full {
  width: 100%;
}

.h-full {
  height: 100%;
}

/* --------- Overflow --------- */
.overflow-hidden {
  overflow: hidden;
}

/* --------- 定位 --------- */
.relative {
  position: relative;
}

.absolute {
  position: absolute;
}

.fixed {
  position: fixed;
}

.inset-0 {
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
}

.top-0 {
  top: 0;
}

.left-0 {
  left: 0;
}

.right-0 {
  right: 0;
}

.bottom-0 {
  bottom: 0;
}

/* --------- z-index --------- */
.z-50 {
  z-index: 50;
}

.z-100 {
  z-index: 100;
}

.z-max {
  z-index: 9999;
}

/* --------- 文本截断 --------- */

/* 单行截断: 纯 CSS, Skyline/WebView 都有效 */
.text-ellipsis {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/**
 * 多行截断 (2行 / 3行)
 *   <!-- ✅ Skyline + WebView 双兼容写法 -->
 *   <text class="text-clamp-2" max-lines="2" overflow="ellipsis">...</text>
 */
.text-clamp-2 {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  line-clamp: 2;
  -webkit-line-clamp: 2;
  overflow: hidden;
}

.text-clamp-3 {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  line-clamp: 3;
  -webkit-line-clamp: 3;
  overflow: hidden;
}

.shadow-md {
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
}

.pointer-events-none {
  pointer-events: none;
}

::-webkit-scrollbar {
  width: 0;
  height: 0;
  color: transparent;
}
</style>
