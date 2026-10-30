<script>
export default {
  onLaunch: function () {
    console.log('App Launch')
  },
  onShow: function () {
    console.log('App Show')
  },
  onHide: function () {
    console.log('App Hide')
  }
}
</script>

<style>
/* ============================================
   UniApp 小程序全局样式规范
   ============================================ */

/* ===== 1. 设计 Token（CSS 变量，基础库 2.11+ 支持）=====
   小程序内联样式和非 scoped 样式可直接用 var()
   scoped 组件内建议直接使用下方对应工具类或硬编码值
------------------------------------------------ */
page {
  /* 品牌主色 */
  --brand-primary: #241DC2;
  --brand-primary-light: #2E26D1;
  --brand-gold: #FFD01C;
  --brand-accent: #FF581B;
  --brand-member: #172CE5;

  /* 中性色阶梯（5 级） */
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
  background-color: var(--color-bg);
  font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Helvetica,
    'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  font-size: var(--font-lg);
  color: var(--color-text-regular);
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}

/* ===== 3. 字体 ===== */
.nf600 {
  font-family: 'NumFont-600';
}

@font-face {
  font-family: 'NumFont-600';
  src: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/numFont/D-DIN-PRO-600-SemiBold.otf");
  font-display: swap;
}

@font-face {
  font-family: 'homeFont-95W';
  src: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/homeFont/HYLingXinClassic95W.ttf");
  font-display: swap;
}

/* ===== 4. 全局工具类 ===== */

/* --- 页面容器 --- */
.page-container {
  padding: var(--spacing-page);
  box-sizing: border-box;
}

.page-card {
  background: var(--color-card);
  border-radius: var(--radius-lg);
  padding: var(--spacing-lg);
  margin-bottom: var(--spacing-lg);
}

/* --- 字号 --- */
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

/* --- 颜色 --- */
.text-primary {
  color: var(--color-text-primary);
}

.text-regular {
  color: var(--color-text-regular);
}

.text-secondary {
  color: var(--color-text-secondary);
}

.text-tertiary {
  color: var(--color-text-tertiary);
}

.text-white {
  color: var(--color-text-inverse);
}

.text-brand {
  color: var(--brand-primary);
}

.text-price {
  color: var(--color-price);
}

.text-success {
  color: var(--color-success);
}

.text-accent {
  color: var(--brand-accent);
}

/* --- 字重 --- */
.font-normal {
  font-weight: 400;
}

.font-medium {
  font-weight: 500;
}

.font-semibold {
  font-weight: 600;
}

.font-bold {
  font-weight: 700;
}

/* --- Flex --- */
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

.flex-end {
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

.flex-col {
  display: flex;
  flex-direction: column;
}

.flex-1 {
  flex: 1;
  min-width: 0;
}

/* --- 间距 --- */
.mt-xs {
  margin-top: var(--spacing-xs);
}

.mt-sm {
  margin-top: var(--spacing-sm);
}

.mt-md {
  margin-top: var(--spacing-md);
}

.mt-lg {
  margin-top: var(--spacing-lg);
}

.mb-xs {
  margin-bottom: var(--spacing-xs);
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

.pt-lg {
  padding-top: var(--spacing-lg);
}

/* --- 文本省略（小程序需同时写多行写法）--- */
.text-ellipsis {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.text-clamp-2 {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  overflow: hidden;
}

.text-clamp-3 {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  overflow: hidden;
}

/* --- 圆角 --- */
.radius-sm {
  border-radius: var(--radius-sm);
}

.radius-md {
  border-radius: var(--radius-md);
}

.radius-lg {
  border-radius: var(--radius-lg);
}

/* --- 滚动条隐藏（小程序 scroll-view 用 show-scrollbar="false"）--- */
.hide-scrollbar {
  scrollbar-width: none;
}

.hide-scrollbar::-webkit-scrollbar {
  display: none;
  width: 0;
  height: 0;
}

/* --- 禁止点击 --- */
.no-tap-highlight {
  -webkit-tap-highlight-color: transparent;
}
</style>
