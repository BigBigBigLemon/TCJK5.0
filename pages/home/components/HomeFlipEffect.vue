<template>
  <!-- FlipEffect: 每天认识一款酒, 按 templateType 渲染不同装饰动画, 共用 3D 翻转卡片 -->
  <view class="flip-module">
    <view class="flip-title">{{ data.name }}</view>
    <view class="flip-wrap" :class="wrapClass">
      <!-- ====== 装饰层, 按 templateType 切换 ====== -->

      <!-- flipCard 类 (01 红酒 / 04 白酒 / 05 洋酒) -->
      <template v-if="variant === 'flipCard'">
        <image v-if="config.bg" class="flip-bg" lazy-load :lazy-load-margin="1"
          :src="imgPrefix + 'wxa4.0/animation/' + config.dir + '/' + config.bg" mode="widthFix" />
        <view class="flip-ae-box" :class="{ 'flip-ae-over': isBack }">
          <image class="flip-ae-item flip-ae-left" lazy-load :lazy-load-margin="1"
            :style="{ animationName: config.keyframeLeft }"
            :src="imgPrefix + 'wxa4.0/animation/' + config.dir + '/aeLeft.png'" mode="widthFix" />
          <image class="flip-ae-item flip-ae-right" lazy-load :lazy-load-margin="1"
            :style="{ animationName: config.keyframeRight }"
            :src="imgPrefix + 'wxa4.0/animation/' + config.dir + '/aeRight.png'" mode="widthFix" />
        </view>
      </template>

      <!-- beer 类 (02) -->
      <template v-else-if="variant === 'beer'">
        <view class="flip-beer-box" :class="{ 'flip-beer-over': isBack }">
          <view class="flip-beer-left">
            <image v-for="item in beerLeftImgs" :key="item.anim" class="beer-img" :class="'w' + item.size" lazy-load
              :lazy-load-margin="1" :style="{ animation: item.anim }" :src="item.src" mode="widthFix" />
          </view>
          <view class="flip-beer-right">
            <image v-for="item in beerRightImgs" :key="item.anim" class="beer-img" :class="'w' + item.size" lazy-load
              :lazy-load-margin="1" :style="{ animation: item.anim }" :src="item.src" mode="widthFix" />
          </view>
        </view>
      </template>

      <!-- fruitWine 类 (03) -->
      <template v-else-if="variant === 'fruitWine'">
        <view class="flip-wave-box">
          <image class="flip-wave flip-wave-1" lazy-load :lazy-load-margin="1" :src="waveImg" mode="widthFix" />
          <image class="flip-wave flip-wave-2" lazy-load :lazy-load-margin="1" :src="waveImg" mode="widthFix" />
        </view>
      </template>

      <!-- ====== 翻转卡片层 (WebView 3D 翻转) ====== -->
      <view class="flip-card-overturn" @click="handleCardClick">
        <view class="flip-card-inner" :style="{ transform: isFront ? 'rotateY(0deg)' : 'rotateY(180deg)' }">
          <view class="flip-card-face flip-card-front">
            <image v-if="data.mainPic" class="flip-card-img" lazy-load :lazy-load-margin="1" :src="data.mainPic"
              mode="aspectFill" />
            <view class="flip-hint flip-hint--front" @click.stop="flip" />
          </view>
          <view class="flip-card-face flip-card-back">
            <image v-if="data.secPic" class="flip-card-img" lazy-load :lazy-load-margin="1" :src="data.secPic"
              mode="aspectFill" />
            <view class="flip-hint flip-hint--back" @click.stop="flip" />
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps({ data: { type: Object, default: () => ({}) } })

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const beerCircleSrc = imgPrefix + 'wxa4.0/animation/beer/circle3.png'
const beerMinSrc = imgPrefix + 'wxa4.0/animation/beer/min.png'
const waveImg = imgPrefix + 'wxa4.0/other/wave.png'

// ====== templateType → 变体类型 ======
const variantMap = {
  '01': 'flipCard', '02': 'beer', '03': 'fruitWine', '04': 'flipCard', '05': 'flipCard',
}
const variant = computed(() => variantMap[props.data?.templateType] || 'flipCard')

// 条件背景色
const wrapClass = computed(() => {
  if (variant.value === 'beer') return 'flip-wrap--beer'
  if (variant.value === 'fruitWine') return 'flip-wrap--fruit'
  return ''
})

// flipCard 三种配置, 决定背景图目录和 keyframes 名
// 注: 01(红酒) 和 05(洋酒) 动画完全相同, 统一用 fe-sway-left/right
//     04(白酒) 幅度更大 (±2°), 用 fe-li-left/right
const TYPE_CONFIG = {
  '01': { dir: 'redWine', bg: 'red.png', keyframeLeft: 'fe-sway-left', keyframeRight: 'fe-sway-right' },
  '04': { dir: 'liquor', bg: 'blue.png', keyframeLeft: 'fe-li-left', keyframeRight: 'fe-li-right' },
  '05': { dir: 'foreignWine', bg: 'bg.png', keyframeLeft: 'fe-sway-left', keyframeRight: 'fe-sway-right' },
}
const config = computed(() => TYPE_CONFIG[props.data?.templateType] || TYPE_CONFIG['01'])

// beer 装饰层数据驱动 (消除 8 个硬编码 <image>)
const beerLeftImgs = [
  { size: 20, src: beerMinSrc, anim: 'fe-sway1 4.2s infinite ease-in-out' },
  { size: 60, src: beerCircleSrc, anim: 'fe-sway2 5.7s infinite ease-in-out' },
  { size: 80, src: beerCircleSrc, anim: 'fe-sway3 6.1s infinite ease-in-out' },
  { size: 160, src: beerCircleSrc, anim: 'fe-sway4 3.8s infinite ease-in-out' },
  { size: 370, src: beerCircleSrc, anim: 'fe-sway5 5.3s infinite ease-in-out' },
]
const beerRightImgs = [
  { size: 80, src: beerCircleSrc, anim: 'fe-sway6 4.9s infinite ease-in-out' },
  { size: 160, src: beerCircleSrc, anim: 'fe-sway7 6.4s infinite ease-in-out' },
  { size: 370, src: beerCircleSrc, anim: 'fe-sway8 5.8s infinite ease-in-out' },
]

// ====== 3D 翻转状态 ======
const isFront = ref(true)
const isBack = computed(() => !isFront.value)

const flip = () => { isFront.value = !isFront.value }

const handleCardClick = () => {
  const code = props.data?.productId
  if (!code) return
  uni.navigateTo({ url: `/pages-sub/product/detail?productCode=${code}` })
}
</script>

<style scoped>
/* ====== 模块外层 ====== */
.flip-module {
  margin: 0 24rpx;
}

.flip-title {
  color: #111;
  font-size: 32rpx;
  font-weight: 700;
  line-height: 48rpx;
  margin: 16rpx 0;
}

/* ====== 外层容器 (825rpx, 对齐旧 .dayLiquorCont) ====== */
.flip-wrap {
  width: 100%;
  height: 825rpx;
  position: relative;
  overflow: hidden;
  border-radius: 12rpx;
}

/* ====== 翻转卡片容器 (80%宽 × 685rpx高, 居中) ====== */
.flip-card-overturn {
  position: absolute;
  width: 80%;
  height: 685rpx;
  left: 10%;
  top: 70rpx;
  z-index: 11;
  perspective: 1000px;
}

/* ====== 3D 翻转内层: rotateY 动画核心 ====== */
.flip-card-inner {
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}

/* ====== 前后两层 (绝对定位叠加, backface-visibility 隐藏背面) ====== */
.flip-card-face {
  position: absolute;
  width: 100%;
  height: 100%;
  box-shadow: 0 12rpx 35rpx rgba(0, 0, 0, 0.15);
  overflow: hidden;
  border-radius: 18rpx;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}

.flip-card-front {
  transform: rotateY(0deg);
}

.flip-card-back {
  transform: rotateY(180deg);
}

.flip-card-img {
  width: 100%;
  height: 100%;
  display: block;
}

/* ====== 翻转小角标 (50rpx × 50rpx) ====== */
.flip-hint {
  position: absolute;
  width: 80rpx;
  height: 80rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.flip-hint--front {
  right: 0;
  bottom: 0;
}

.flip-hint--back {
  left: 0;
  bottom: 0;
}

/* ====== flipCard 装饰层 ====== */
.flip-bg {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
  z-index: 9;
}

.flip-ae-box {
  position: absolute;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
  z-index: 10;
}

.flip-ae-item {
  width: 260rpx;
  position: absolute;
  z-index: 10;
  transition: left 0.6s ease-in-out, bottom 0.6s ease-in-out, right 0.6s ease-in-out, top 0.6s ease-in-out;
  animation-duration: 3s;
  animation-iteration-count: infinite;
  animation-timing-function: ease-in-out;
}

.flip-ae-left {
  left: -30rpx;
  bottom: -30rpx;
}

.flip-ae-right {
  right: -30rpx;
  top: -30rpx;
  animation-delay: 0.5s;
}

.flip-ae-over .flip-ae-left {
  left: -100rpx;
  bottom: -50rpx;
}

.flip-ae-over .flip-ae-right {
  right: -100rpx;
  top: -50rpx;
}

/* ====== beer 装饰层 ====== */
.flip-wrap--beer {
  background: #f59337;
}

.flip-beer-box {
  position: absolute;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
  z-index: 10;
}

.flip-beer-left {
  position: absolute;
  left: 0;
  top: 200rpx;
  z-index: 9;
  transition: left 1s;
}

.flip-beer-right {
  position: absolute;
  right: 0;
  top: 60rpx;
  z-index: 9;
  transition: right 1s;
}

.flip-beer-over .flip-beer-left {
  left: -20rpx;
}

.flip-beer-over .flip-beer-right {
  right: -20rpx;
}

.beer-img {
  position: absolute;
}

.beer-img.w20 {
  width: 40rpx;
  left: 20rpx;
  top: 0;
}

.beer-img.w60 {
  width: 60rpx;
  left: -20rpx;
  top: 60rpx;
}

.beer-img.w80 {
  width: 80rpx;
  left: 15rpx;
  top: 140rpx;
}

.beer-img.w160 {
  width: 160rpx;
  left: -60rpx;
  top: 250rpx;
}

.beer-img.w370 {
  width: 370rpx;
  left: -60rpx;
  top: 330rpx;
}

.flip-beer-right .beer-img.w80 {
  right: 15rpx;
  left: auto;
  top: 40rpx;
}

.flip-beer-right .beer-img.w160 {
  right: -20rpx;
  left: auto;
  top: 80rpx;
}

.flip-beer-right .beer-img.w370 {
  right: -60rpx;
  left: auto;
  top: 300rpx;
}

/* ====== fruitWine 装饰层 ====== */
.flip-wrap--fruit {
  background: #4cbf7e;
}

.flip-wave-box {
  position: absolute;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
  display: flex;
  justify-content: flex-start;
  align-items: center;
  transform: rotate(-22deg);
  z-index: 10;
}

.flip-wave {
  width: 1800rpx;
  height: 480rpx;
  position: absolute;
  left: 0;
  animation: fe-wave-move 16s linear infinite;
  z-index: 20;
  opacity: 0.8;
}

.flip-wave-1 {
  animation-delay: 0s;
}

.flip-wave-2 {
  animation-delay: -8s;
}
</style>

<style>
/* ========== flipCard keyframes (全局, 小程序 scoped 不支持局部 keyframes) ========== */

/* 通用红酒/洋酒 (01/05): ±1.5° 幅度 */
@keyframes fe-sway-left {

  0%,
  100% {
    transform: rotate(0deg);
  }

  25% {
    transform: rotate(1.5deg);
  }

  50% {
    transform: rotate(-1deg);
  }

  75% {
    transform: rotate(0.8deg);
  }
}

@keyframes fe-sway-right {

  0%,
  100% {
    transform: rotate(0deg);
  }

  25% {
    transform: rotate(-1.8deg);
  }

  50% {
    transform: rotate(1.2deg);
  }

  75% {
    transform: rotate(-0.7deg);
  }
}

/* 白酒 (04): ±2° 更大幅度 */
@keyframes fe-li-left {

  0%,
  100% {
    transform: rotate(0deg);
  }

  25% {
    transform: rotate(-2deg);
  }

  75% {
    transform: rotate(2deg);
  }
}

@keyframes fe-li-right {

  0%,
  100% {
    transform: rotate(0deg);
  }

  25% {
    transform: rotate(2deg);
  }

  75% {
    transform: rotate(-2deg);
  }
}

/* ========== beer 8 个漂浮 keyframes ========== */
@keyframes fe-sway1 {

  0%,
  100% {
    transform: translate(0, 0) rotate(0deg);
  }

  25% {
    transform: translate(-8rpx, 10rpx) rotate(-1.5deg);
  }

  50% {
    transform: translate(6rpx, -8rpx) rotate(1deg);
  }

  75% {
    transform: translate(8rpx, 6rpx) rotate(0.8deg);
  }
}

@keyframes fe-sway2 {

  0%,
  100% {
    transform: translate(0, 0) rotate(0deg);
  }

  30% {
    transform: translate(10rpx, -6rpx) rotate(2deg);
  }

  60% {
    transform: translate(-12rpx, 8rpx) rotate(-1.5deg);
  }
}

@keyframes fe-sway3 {

  0%,
  100% {
    transform: translate(0, 0) rotate(0deg);
  }

  20% {
    transform: translate(5rpx, 12rpx) rotate(1.2deg);
  }

  40% {
    transform: translate(-10rpx, -5rpx) rotate(-1.8deg);
  }

  80% {
    transform: translate(8rpx, 6rpx) rotate(0.9deg);
  }
}

@keyframes fe-sway4 {

  0%,
  100% {
    transform: translate(0, 0) rotate(0deg);
  }

  35% {
    transform: translate(-14rpx, 6rpx) rotate(-2.2deg);
  }

  70% {
    transform: translate(10rpx, -8rpx) rotate(1.5deg);
  }
}

@keyframes fe-sway5 {

  0%,
  100% {
    transform: translate(0, 0) rotate(0deg);
  }

  15% {
    transform: translate(12rpx, 5rpx) rotate(1.2deg);
  }

  45% {
    transform: translate(-8rpx, 10rpx) rotate(-1.5deg);
  }

  75% {
    transform: translate(8rpx, -6rpx) rotate(1.8deg);
  }
}

@keyframes fe-sway6 {

  0%,
  100% {
    transform: translate(0, 0) rotate(0deg);
  }

  25% {
    transform: translate(10rpx, 8rpx) rotate(2.1deg);
  }

  50% {
    transform: translate(-12rpx, -6rpx) rotate(-1.3deg);
  }

  75% {
    transform: translate(6rpx, 10rpx) rotate(1.6deg);
  }
}

@keyframes fe-sway7 {

  0%,
  100% {
    transform: translate(0, 0) rotate(0deg);
  }

  20% {
    transform: translate(-8rpx, 14rpx) rotate(-2deg);
  }

  40% {
    transform: translate(12rpx, -5rpx) rotate(1.5deg);
  }

  80% {
    transform: translate(-6rpx, 8rpx) rotate(-1.2deg);
  }
}

@keyframes fe-sway8 {

  0%,
  100% {
    transform: translate(0, 0) rotate(0deg);
  }

  30% {
    transform: translate(14rpx, -10rpx) rotate(2.4deg);
  }

  60% {
    transform: translate(-8rpx, 12rpx) rotate(-1.8deg);
  }
}

/* ========== fruitWine 波浪 ========== */
@keyframes fe-wave-move {
  0% {
    transform: translateX(-100%);
  }

  100% {
    transform: translateX(100%);
  }
}
</style>
