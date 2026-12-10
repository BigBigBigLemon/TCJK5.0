<template>
	<view class="custom-nav" :style="{height: `${navBarHeight + 14}px`, backgroundColor: `rgba(2, 20, 45,${opacity})`}">
		<view class="nav-content" :style="{paddingTop: `${menuButtonInfo.top}px`}">
			<view class="back-btn" @click="goBack" :style="{height: `${menuButtonInfo.height}px`, width: `${menuButtonInfo.height}px`}">
				<image class="back-icon" src="/static/image/other/arrow-left.png" mode="aspectFit"></image>
			</view>
			
			<view class="search" @click="jumpToSearch" :style="{height: `${menuButtonInfo.height}px`}">
				商品搜索
			</view>
			
			<view class="capsule-placeholder" :style="{width: `${menuButtonInfo.width}px`}"></view>
		</view>
	</view>
</template>

<script>
import { mapState } from "vuex";
import { safeNavigateBack } from '../../../utils/navigate.js'

export default {
	props: {
		scrollTop: {
			type: Number,
			default: 0
		},
		cardType: {
			type: String,
			default: ''
		}
	},
	
	data() {
		return {
			menuButtonInfo: {},
			opacity: 0,
			navBarHeight: 0
		}
	},

	computed: {
		...mapState(['hasLogin', 'userInfo'])
	},

	watch: {
		scrollTop(val) {
			this.opacity = Math.min(val * 0.01, 1);
		}
	},

	created() {
		this.menuButtonInfo = this.$menuButtonInfo
		this.navBarHeight = this.menuButtonInfo.height + this.menuButtonInfo.top;
		this.$emit('customNavHeight', this.navBarHeight);
	},

	methods: {
		goBack() {
			safeNavigateBack(1);
		},
		
		jumpToSearch() {
			this.$navigate.to(`/pages-sub/pickupCard/search/search?cardType=${this.cardType}`);
		}
	}
}
</script>

<style scoped>
.custom-nav {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	z-index: 99;
	width: 100%;
	box-sizing: border-box;
}

.nav-content {
	display: flex;
	align-items: center;
	width: 100%;
	padding: 20rpx;
	box-sizing: border-box;
}

.back-btn {
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 50%;
	background-color: rgba(255,255,255,0.3);
	margin-right: auto;
}

.back-icon {
	width: 40rpx;
	height: 40rpx;
}

.search {
	flex: 1;
	max-width: 200rpx;
	display: flex;
	align-items: center;
	padding-left: 68rpx;
	font-size: 24rpx;
	font-weight: 300;
	color: #fff;
	border-radius: 32rpx;
	background-color: rgba(255, 255, 255, 0.3);
	backdrop-filter: blur(10rpx);
	-webkit-backdrop-filter: blur(10rpx);
	position: relative;
	box-sizing: border-box;
}

.search::before {
	content: '';
	position: absolute;
	left: 24rpx;
	top: 50%;
	transform: translateY(-50%);
	width: 24rpx;
	height: 24rpx;
	background-image: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/search.png");
	background-size: contain;
	background-repeat: no-repeat;
	filter: brightness(0) invert(1);
	
}

.capsule-placeholder {
	height: 32px;
	margin-left: 10rpx;
}
</style>