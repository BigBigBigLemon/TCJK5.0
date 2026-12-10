<template>
	<view class="navigationBox">
		<view class="navigation" :style="{paddingTop:statusBarHeight+'px', backgroundColor:bgColor}">
			<view class="cont" style="width: 100%;">
				<view class="title">
					{{navigationTitle}}
				</view>
				<view class="toNext" @click="toUrls(update)">
					<image v-if="returns" src="https://tcjk-dev.oss-cn-beijing.aliyuncs.com/wxa4.0/other/break.png" mode="widthFix">
					</image>
				</view>
				<!-- slot区域放在右侧 -->
				<view class="slot-area">
					<slot></slot>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		props: {
			navigationTitle: {
				type: String,
				default: ''
			},
			returns: {
				type: Boolean,
				default: true
			},
			update: {
				type: Number,
				default: undefined
			},
			gotoUrl: {
				type: String,
				default: ''
			},
			bgColor: {
				type: String,
				default: '#fff0'
			},
		},



		data() {
			return {statusBarHeight:0}
		},



		created() {
			const { statusBarHeight } = this.$systemInfo
			this.statusBarHeight = statusBarHeight
		},



		methods: {
			toUrls(update) {
				if(this.gotoUrl && this.gotoUrl!=''){
					uni.switchTab({
						url: '/pages/home'
					});
					return
				}
				if (update === 1) {
					uni.switchTab({
						url: '/pages/home'
					})
					return
				}
				if (update) {
					uni.$emit('refresh', {
						refresh: true
					})
				}
				// 页面栈深度不足或当前页是 tabBar 页时，safeNavigateBack 会兜底 switchTab 回首页
				this.$navigate.back()
			}
		}

	}
</script>

<style scoped>
	.root {
		padding-top: 20rpx;
	}

	.navigation {
		width: 100%;
		height: 174rpx;
		box-sizing: border-box;
		position: fixed;
		padding-top: var(--status-bar-height);
		left: 0;
		top: 0;
		z-index: 9;
	}

	.navigation .title {
		color: var(--Gray-1, #333);
		text-align: center;
		font-size: 28rpx;
		font-weight: 700;
		line-height: 88rpx;
		height: 88rpx;
		position: relative;
	}
	.navigation .cont{
		position: relative;
	}
	.toNext {
		height: 64rpx;
		width: 64rpx;
		position: absolute;
		left: 16rpx;
		bottom: 4rpx;
	}

	.navigation image {
		width: 64rpx;
		position: absolute;
		left: 0;
		top: 38%;
		transform: translateY(-50%);
		border-radius: 50%;
		background: #fff9;
	}

	.slot-area {
		position: absolute;
		left: 50%;
		top: 50%;
		transform: translateX(-50%) translateY(-50%);
		z-index: 10;
	}
</style>
