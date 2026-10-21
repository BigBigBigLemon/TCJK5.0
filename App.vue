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
page {
	background-color: #f5f5f5;
	font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Helvetica, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
	font-size: 28rpx;
	color: #333;
	line-height: 1.5;
}

.page-container {
	padding: 30rpx;
	box-sizing: border-box;
}

/* ===== 字号 ===== */
.text-xs {
	font-size: 20rpx;
}

.text-sm {
	font-size: 22rpx;
}

.text-base {
	font-size: 24rpx;
}

.text-md {
	font-size: 26rpx;
}

.text-lg {
	font-size: 28rpx;
}

.text-xl {
	font-size: 32rpx;
}

/* ===== 颜色 ===== */
.text-primary {
	color: #111;
}

.text-regular {
	color: #333;
}

.text-secondary {
	color: #666;
}

.text-tertiary {
	color: #999;
}

.text-white {
	color: #fff;
}

.text-price {
	color: #f60;
}

/* ===== 字重 ===== */
.font-medium {
	font-weight: 500;
}

.font-semibold {
	font-weight: 600;
}

.font-bold {
	font-weight: 700;
}

.homef95 {
	font-family: 'homeFont-95W';
}

@font-face {
	font-family: 'homeFont-95W';
	src: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/homeFont/HYLingXinClassic95W.ttf");
	font-display: swap;
}

/* ===== 文本单行省略 (page 基础样式已定义, 再写一次便于覆盖 scoped ===== */
.text-ellipsis {
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

/* ===== 工具类 ===== */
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
</style>
