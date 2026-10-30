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

/* ===== 4. 全局工具类（Atomic CSS） =====
   所有 class 不带 !important，按源码顺序覆盖
   scoped 组件模板中直接使用即可（App.vue 是全局非 scoped）
------------------------------------------------ */

/* --------- 页面容器 --------- */
.page-container { padding: var(--spacing-page); box-sizing: border-box; }
.page-card       { background: var(--color-card); border-radius: var(--radius-lg); padding: var(--spacing-lg); margin-bottom: var(--spacing-lg); }

/* --------- 字号 --------- */
.text-xs   { font-size: var(--font-xs); }
.text-sm   { font-size: var(--font-sm); }
.text-base { font-size: var(--font-base); }
.text-md   { font-size: var(--font-md); }
.text-lg   { font-size: var(--font-lg); }
.text-xl   { font-size: var(--font-xl); }
.text-xxl  { font-size: var(--font-xxl); }
.text-hero { font-size: var(--font-hero); }

/* --------- 颜色 --------- */
.text-primary   { color: var(--color-text-primary); }
.text-regular   { color: var(--color-text-regular); }
.text-secondary { color: var(--color-text-secondary); }
.text-tertiary  { color: var(--color-text-tertiary); }
.text-white     { color: var(--color-text-inverse); }
.text-brand     { color: var(--brand-primary); }
.text-brand-light { color: var(--brand-primary-light); }
.text-price     { color: var(--color-price); }
.text-success   { color: var(--color-success); }
.text-warning   { color: var(--color-warning); }
.text-error     { color: var(--color-error); }
.text-accent    { color: var(--brand-accent); }
.text-gold      { color: var(--brand-gold); }

/* --------- 字重 --------- */
.font-normal    { font-weight: 400; }
.font-medium    { font-weight: 500; }
.font-semibold  { font-weight: 600; }
.font-bold      { font-weight: 700; }
.font-extrabold { font-weight: 800; }

/* --------- 字体家族 --------- */
.num-font { font-family: 'NumFont-600'; }
.home-font { font-family: 'homeFont-95W'; }

/* --------- 行高 --------- */
.leading-tight   { line-height: 1.25; }
.leading-normal  { line-height: 1.5; }
.leading-relaxed { line-height: 1.75; }

/* ================================================================
   Flex 布局
   ================================================================ */

/* --- 主轴水平 (默认 row) + align:center --- */
.flex-center { display: flex; align-items: center; justify-content: center; }
.flex-between{ display: flex; align-items: center; justify-content: space-between; }
.flex-start  { display: flex; align-items: center; justify-content: flex-start; }
.flex-end    { display: flex; align-items: center; justify-content: flex-end; }
.flex-around { display: flex; align-items: center; justify-content: space-around; }

/* --- 主轴垂直 (column) --- */
.flex-col         { display: flex; flex-direction: column; }
.flex-col-center  { display: flex; flex-direction: column; align-items: center; justify-content: center; }
.flex-col-between { display: flex; flex-direction: column; justify-content: space-between; }
.flex-col-start   { display: flex; flex-direction: column; align-items: flex-start; }

/* --- align-items 变种（与上面配合，覆盖 align:center 默认）--- */
.items-start    { align-items: flex-start; }
.items-end      { align-items: flex-end; }
.items-baseline { align-items: baseline; }
.items-stretch  { align-items: stretch; }

/* --- 独立 display:flex（不带 align/justify, 可自由组合）--- */
.flex { display: flex; }

/* --- 换行 --- */
.flex-wrap   { flex-wrap: wrap; }
.flex-nowrap { flex-wrap: nowrap; }

/* --- 伸缩 --- */
.flex-1       { flex: 1; min-width: 0; }
.flex-auto    { flex: auto; }
.flex-shrink-0{ flex-shrink: 0; }

/* --- gap (间距值太多, 提供高频几个) --- */
.gap-xs { gap: var(--spacing-xs); }
.gap-sm { gap: var(--spacing-sm); }
.gap-md { gap: var(--spacing-md); }
.gap-lg { gap: var(--spacing-lg); }

/* ================================================================
   背景
   ================================================================ */
.bg-transparent { background: transparent; }
.bg-card        { background: var(--color-card); }
.bg-white       { background: var(--color-text-inverse); }
.bg-bg          { background: var(--color-bg); }
.bg-brand       { background: var(--brand-primary); }
.bg-brand-light { background: var(--brand-primary-light); }
.bg-gold        { background: var(--brand-gold); }
.bg-accent      { background: var(--brand-accent); }
.bg-success     { background: var(--color-success); }
.bg-warning     { background: var(--color-warning); }
.bg-error       { background: var(--color-error); }

/* ================================================================
   边框
   ================================================================ */
.border       { border: 1rpx solid var(--color-border); }
.border-b     { border-bottom: 1rpx solid var(--color-border); }
.border-t     { border-top: 1rpx solid var(--color-border); }
.border-l     { border-left: 1rpx solid var(--color-border); }
.border-r     { border-right: 1rpx solid var(--color-border); }
.border-brand { border-color: var(--brand-primary); }
.border-gold  { border-color: var(--brand-gold); }

/* ================================================================
   圆角
   ================================================================ */
.radius-xs  { border-radius: var(--radius-sm); }   /* 8rpx */
.radius-sm  { border-radius: var(--radius-md); }   /* 12rpx */
.radius-md  { border-radius: var(--radius-lg); }   /* 16rpx */
.radius-lg  { border-radius: var(--radius-xl); }   /* 20rpx */
.radius-xl  { border-radius: 24rpx; }
.radius-pill{ border-radius: 9999rpx; }             /* 胶囊 */
.radius-none{ border-radius: 0; }

/* ================================================================
   间距 (margin / padding) — 基于 spacing token
   x/y 两个方向分别写, 避免 !important
   ================================================================ */
/* --- Padding 四向 --- */
.p-0  { padding: 0; }
.p-xs { padding: var(--spacing-xs); }
.p-sm { padding: var(--spacing-sm); }
.p-md { padding: var(--spacing-md); }
.p-lg { padding: var(--spacing-lg); }
.p-xl { padding: var(--spacing-xl); }

/* --- Padding 横向 --- */
.px-0  { padding-left: 0; padding-right: 0; }
.px-xs { padding-left: var(--spacing-xs); padding-right: var(--spacing-xs); }
.px-sm { padding-left: var(--spacing-sm); padding-right: var(--spacing-sm); }
.px-md { padding-left: var(--spacing-md); padding-right: var(--spacing-md); }
.px-lg { padding-left: var(--spacing-lg); padding-right: var(--spacing-lg); }
.px-xl { padding-left: var(--spacing-xl); padding-right: var(--spacing-xl); }

/* --- Padding 纵向 --- */
.py-0  { padding-top: 0; padding-bottom: 0; }
.py-xs { padding-top: var(--spacing-xs); padding-bottom: var(--spacing-xs); }
.py-sm { padding-top: var(--spacing-sm); padding-bottom: var(--spacing-sm); }
.py-md { padding-top: var(--spacing-md); padding-bottom: var(--spacing-md); }
.py-lg { padding-top: var(--spacing-lg); padding-bottom: var(--spacing-lg); }
.py-xl { padding-top: var(--spacing-xl); padding-bottom: var(--spacing-xl); }

/* --- Padding 单边 (高频方向) --- */
.pt-0  { padding-top: 0; }
.pt-sm { padding-top: var(--spacing-sm); }
.pt-md { padding-top: var(--spacing-md); }
.pt-lg { padding-top: var(--spacing-lg); }
.pb-0  { padding-bottom: 0; }
.pb-sm { padding-bottom: var(--spacing-sm); }
.pb-md { padding-bottom: var(--spacing-md); }
.pb-lg { padding-bottom: var(--spacing-lg); }

/* --- Margin 四向 --- */
.m-0  { margin: 0; }
.m-xs { margin: var(--spacing-xs); }
.m-sm { margin: var(--spacing-sm); }
.m-md { margin: var(--spacing-md); }
.m-lg { margin: var(--spacing-lg); }
.m-xl { margin: var(--spacing-xl); }

/* --- Margin 纵向 --- */
.my-0  { margin-top: 0; margin-bottom: 0; }
.my-xs { margin-top: var(--spacing-xs); margin-bottom: var(--spacing-xs); }
.my-sm { margin-top: var(--spacing-sm); margin-bottom: var(--spacing-sm); }
.my-md { margin-top: var(--spacing-md); margin-bottom: var(--spacing-md); }
.my-lg { margin-top: var(--spacing-lg); margin-bottom: var(--spacing-lg); }

/* --- Margin 单边 (高频) --- */
.mt-0  { margin-top: 0; }
.mt-xs { margin-top: var(--spacing-xs); }
.mt-sm { margin-top: var(--spacing-sm); }
.mt-md { margin-top: var(--spacing-md); }
.mt-lg { margin-top: var(--spacing-lg); }
.mb-0  { margin-bottom: 0; }
.mb-xs { margin-bottom: var(--spacing-xs); }
.mb-sm { margin-bottom: var(--spacing-sm); }
.mb-md { margin-bottom: var(--spacing-md); }
.mb-lg { margin-bottom: var(--spacing-lg); }

/* ================================================================
   尺寸
   ================================================================ */
.w-full    { width: 100%; }
.w-half    { width: 50%; }
.w-3q      { width: 75%; }
.w-auto    { width: auto; }
.h-full    { height: 100%; }
.h-auto    { height: auto; }
.min-h-full{ min-height: 100%; }

/* ================================================================
   Overflow
   ================================================================ */
.overflow-hidden { overflow: hidden; }
.overflow-auto   { overflow: auto; }
.overflow-scroll { overflow: scroll; }

/* ================================================================
   定位
   ================================================================ */
.relative { position: relative; }
.absolute { position: absolute; }
.fixed    { position: fixed; }
.sticky   { position: sticky; }

/* 四向 zero (常配 absolute/fixed 撑满) */
.inset-0 { top: 0; right: 0; bottom: 0; left: 0; }
.top-0   { top: 0; }
.left-0  { left: 0; }
.right-0 { right: 0; }
.bottom-0{ bottom: 0; }

/* z-index 阶梯 */
.z-0   { z-index: 0; }
.z-10  { z-index: 10; }
.z-50  { z-index: 50; }
.z-100 { z-index: 100; }
.z-max { z-index: 9999; }

/* ================================================================
   文本
   ================================================================ */
.text-center { text-align: center; }
.text-left   { text-align: left; }
.text-right  { text-align: right; }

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

/* ================================================================
   其他
   ================================================================ */
.box-border    { box-sizing: border-box; }
.box-content   { box-sizing: content-box; }

.shadow-sm { box-shadow: 0 2rpx 6rpx rgba(0, 0, 0, 0.06); }
.shadow-md { box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1); }
.shadow-lg { box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.15); }

.hide-scrollbar {
  scrollbar-width: none;
}
.hide-scrollbar::-webkit-scrollbar {
  display: none;
  width: 0;
  height: 0;
}

.no-tap-highlight { -webkit-tap-highlight-color: transparent; }
.no-select { user-select: none; }

.pointer-events-none { pointer-events: none; }
.cursor-pointer      { cursor: pointer; }
</style>
