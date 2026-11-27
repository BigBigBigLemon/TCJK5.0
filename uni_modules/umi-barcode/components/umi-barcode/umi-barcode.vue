<template>
	<view class="umi-barcode-wrap" :style="boxStyle">
		<!-- #ifdef MP-WEIXIN || MP-ALIPAY || MP-TOUTIAO -->
		<canvas type="2d" class="umi-barcode" :id="canvasId" :style="mpCanvasStyle" @ready="onCanvasReady"></canvas>
		<canvas type="2d" class="umi-barcode" :id="mixCanvasId" :style="mixCanvasStyle"></canvas>
		<image v-if="imgSrc" class="umi-barcode-view" :src="imgSrc" mode="scaleToFill"></image>
		<view v-if="showMpLogo" class="umi-logo" :style="logoFloatStyle">
			<image class="umi-logo-img" :src="mpLogoSrc" :style="logoInnerStyle" mode="aspectFill"></image>
		</view>
		<!-- #endif -->
		<!-- #ifdef MP-HARMONY || APP-HARMONY || MP-QQ || MP-BAIDU || MP-KUAISHOU || MP-JD || MP-LARK || MP-XHS || QUICKAPP-WEBVIEW || QUICKAPP-WEBVIEW-UNION || QUICKAPP-WEBVIEW-HUAWEI -->
		<image v-if="imgSrc" class="umi-barcode-view" :src="imgSrc" :style="boxStyle" mode="scaleToFill"></image>
		<view v-if="showMpLogo" class="umi-logo" :style="logoFloatStyle">
			<image class="umi-logo-img" :src="mpLogoSrc" :style="logoInnerStyle" mode="aspectFill"></image>
		</view>
		<!-- #endif -->
		<!-- #ifndef MP-WEIXIN || MP-ALIPAY || MP-TOUTIAO || MP-HARMONY || APP-HARMONY || MP-QQ || MP-BAIDU || MP-KUAISHOU || MP-JD || MP-LARK || MP-XHS || QUICKAPP-WEBVIEW || QUICKAPP-WEBVIEW-UNION || QUICKAPP-WEBVIEW-HUAWEI -->
		<canvas class="umi-barcode" :canvas-id="canvasId" :id="canvasId" :style="canvasFillStyle" :width="paintBoxWidth"
			:height="paintBoxHeight" disable-scroll></canvas>
		<canvas :canvas-id="mixCanvasId" :id="mixCanvasId" :style="mixCanvasStyle" :width="paintBoxWidth"
			:height="paintBoxHeight" disable-scroll></canvas>
		<view v-if="showAppLogo" class="umi-logo" :style="logoFloatStyle">
			<image class="umi-logo-img" :src="mpLogoSrc" :style="logoInnerStyle" mode="aspectFill"></image>
		</view>
		<!-- #endif -->
	</view>
</template>

<script>
import { forEachDarkModule, logoBoxLayout, normalizeCodeKind, normalizeFormat, readErrMsg, readPixelRatio, resolveBoxHeight, resolveBoxWidth, resolveLogoRadiusPx, resolvePaintPx } from '../../js_sdk/util'
import { encodeBarcodeModules, encodeQrMatrix, generateCode, generateCodeAlbumPreview, saveCodeToAlbum } from '../../js_sdk/index'

export default {
	name: 'UmiBarcode',
	emits: ['success', 'fail'],
	props: {
		value: {
			type: String,
			default: ''
		},
		type: {
			type: String,
			default: 'qrcode'
		},
		format: {
			type: String,
			default: ''
		},
		width: {
			type: [Number, String],
			default: 0
		},
		height: {
			type: [Number, String],
			default: 0
		},
		size: {
			type: [Number, String],
			default: 200
		},
		margin: {
			type: Number,
			default: 2
		},
		foreground: {
			type: String,
			default: '#000000'
		},
		background: {
			type: String,
			default: 'transparent'
		},
		level: {
			type: String,
			default: 'M'
		},
		logo: {
			type: [String, Object],
			default: ''
		},
		logoSize: {
			type: [Number, String],
			default: 0.22
		},
		logoPadding: {
			type: [Number, String],
			default: 6
		},
		logoBackground: {
			type: String,
			default: 'transparent'
		},
		logoRadius: {
			type: [Number, String],
			default: 8
		}
	},
	data: function () {
		return {
			canvasId: 'umiB' + Date.now() + Math.floor(Math.random() * 100000),
			imgSrc: '',
			drawing: false,
			pending: false,
			ready: false,
			nativeCanvas: null,
			canvas2dHost: null,
			canvas2dReady: false,
			paintWidth: 0,
			paintHeight: 0,
			mixCanvasId: 'umiMix' + Date.now() + Math.floor(Math.random() * 100000),
			logoViewSrc: '',
			logoFilePath: '',
			logoBaked: false,
			drawToken: 0
		}
	},
	computed: {
		isQr: function () {
			return normalizeCodeKind(this.type, this.format) == 'qrcode'
		},
		boxWidth: function () {
			return resolveBoxWidth(this.width, this.size)
		},
		boxHeight: function () {
			return resolveBoxHeight(this.height, this.size, this.isQr, this.boxWidth)
		},
		logoRadiusPx: function () {
			return resolveLogoRadiusPx(this.logoRadius)
		},
		boxStyle: function () {
			return 'width:' + this.boxWidth + 'px;height:' + this.boxHeight + 'px;'
		},
		paintBoxWidth: function () {
			return resolvePaintPx(this.boxWidth)
		},
		paintBoxHeight: function () {
			return resolvePaintPx(this.boxHeight)
		},
		canvasFillStyle: function () {
			return 'width:100%;height:100%;'
		},
		mpCanvasStyle: function () {
			if (this.imgSrc.length > 0) {
				return 'position:fixed;left:-9999px;top:-9999px;width:' + this.boxWidth + 'px;height:' + this.boxHeight + 'px;'
			}
			return 'width:100%;height:100%;'
		},
		mixCanvasStyle: function () {
			return 'position:fixed;left:-9999px;top:-9999px;width:' + this.boxWidth + 'px;height:' + this.boxHeight + 'px;'
		},
		mpLogoSrc: function () {
			if (this.logoViewSrc.length > 0) {
				// #ifdef APP-PLUS || APP-HARMONY || MP-HARMONY || MP-QQ || MP-BAIDU || MP-KUAISHOU || MP-JD || MP-LARK || MP-XHS || QUICKAPP-WEBVIEW || QUICKAPP-WEBVIEW-UNION || QUICKAPP-WEBVIEW-HUAWEI
				return this.logoViewSrc
				// #endif
				if (this.isMpSafeImageSrc(this.logoViewSrc)) {
					return this.logoViewSrc
				}
			}
			const raw = this.readLogoSrc()
			// #ifdef APP-PLUS || APP-HARMONY || MP-HARMONY || MP-QQ || MP-BAIDU || MP-KUAISHOU || MP-JD || MP-LARK || MP-XHS || QUICKAPP-WEBVIEW || QUICKAPP-WEBVIEW-UNION || QUICKAPP-WEBVIEW-HUAWEI
			return raw
			// #endif
			if (this.isMpSafeImageSrc(raw)) {
				return raw
			}
			return ''
		},
		showMpLogo: function () {
			return this.isQr && this.mpLogoSrc.length > 0 && this.imgSrc.length > 0
		},
		showAppLogo: function () {
			return this.isQr && this.mpLogoSrc.length > 0 && this.value.length > 0 && !this.logoBaked
		},
		logoFloatStyle: function () {
			const layout = logoBoxLayout(this.boxWidth, this.boxHeight, this.logoSize, this.logoPadding)
			return 'left:' + layout.left + 'px;top:' + layout.top + 'px;width:' + layout.box + 'px;height:' + layout.box + 'px;background-color:' + this.logoBackground + ';border-radius:' + this.logoRadiusPx + 'px;'
		},
		logoInnerStyle: function () {
			const layout = logoBoxLayout(this.boxWidth, this.boxHeight, this.logoSize, this.logoPadding)
			return 'width:' + layout.size + 'px;height:' + layout.size + 'px;border-radius:' + this.logoRadiusPx + 'px;'
		}
	},
	watch: {
		value: 'requestDraw',
		type: 'requestDraw',
		format: 'requestDraw',
		width: 'requestDraw',
		height: 'requestDraw',
		size: 'requestDraw',
		margin: 'requestDraw',
		foreground: 'requestDraw',
		background: 'requestDraw',
		level: 'requestDraw',
		logo: 'requestDraw',
		logoSize: 'requestDraw',
		logoPadding: 'requestDraw',
		logoBackground: 'requestDraw',
		logoRadius: 'requestDraw'
	},
	mounted: function () {
		const that = this
		this.ready = true
		// #ifdef MP-ALIPAY
		if (this.canvas2dReady) {
			this.draw()
		}
		return
		// #endif
		this.$nextTick(function () {
			setTimeout(function () {
				that.draw()
			}, 50)
		})
	},
	methods: {
		onCanvasReady: function () {
			this.canvas2dReady = true
			if (this.ready) {
				this.draw()
			}
		},
		readLogoSrc: function () {
			const raw = this.logo
			if (raw == null) {
				return ''
			}
			if (typeof raw === 'string') {
				return raw
			}
			if (typeof raw === 'object') {
				if (raw.default != null && String(raw.default).length > 0) {
					return String(raw.default)
				}
				if (raw.path != null && String(raw.path).length > 0) {
					return String(raw.path)
				}
				if (raw.src != null && String(raw.src).length > 0) {
					return String(raw.src)
				}
			}
			const text = String(raw)
			if (text == '[object Object]') {
				return ''
			}
			return text
		},
		isMpSafeImageSrc: function (path) {
			if (path == null || String(path).length == 0) {
				return false
			}
			const src = String(path)
			if (src.indexOf('__pageframe__') >= 0) {
				return false
			}
			if (src.indexOf('data:') == 0) {
				return true
			}
			if (src.indexOf('wxfile://') == 0 || src.indexOf('file://') == 0) {
				return true
			}
			if (src.indexOf('ttfile://') == 0 || src.indexOf('qqfile://') == 0 || src.indexOf('bdfile://') == 0) {
				return true
			}
			if (src.indexOf('ksfile://') == 0 || src.indexOf('internal://') == 0 || src.indexOf('tmp://') == 0) {
				return true
			}
			if (src.indexOf('https://') == 0) {
				return true
			}
			if (src.indexOf('http://') == 0) {
				return true
			}
			return false
		},
		logoCandidates: function () {
			const path = this.readLogoSrc()
			const list = []
			const push = function (item) {
				if (item != null && String(item).length > 0 && list.indexOf(item) < 0) {
					list.push(item)
				}
			}
			if (path.length == 0) {
				return list
			}
			push(path)
			if (path.indexOf('data:') == 0 || path.indexOf('http://') == 0 || path.indexOf('https://') == 0) {
				return list
			}
			// #ifndef MP
			if (path.charAt(0) == '/') {
				push(path.substring(1))
			}
			// #endif
			// #ifdef APP-PLUS
			const www = path.indexOf('_www') == 0 ? path : (path.charAt(0) == '/' ? ('_www' + path) : ('_www/' + path))
			push(www)
			if (typeof plus != 'undefined' && plus.io != null && typeof plus.io.convertLocalFileSystemURL == 'function') {
				try {
					const abs = plus.io.convertLocalFileSystemURL(www)
					push(abs)
					if (abs != null && String(abs).length > 0 && String(abs).indexOf('file://') != 0) {
						push('file://' + abs)
					}
				} catch (e) { }
			}
			// #endif
			// #ifdef MP
			if (path.charAt(0) == '/') {
				const rel = path.substring(1)
				try {
					const pages = getCurrentPages()
					if (pages != null && pages.length > 0) {
						let route = String(pages[pages.length - 1].route || '')
						if (route.charAt(0) == '/') {
							route = route.substring(1)
						}
						if (route.length > 0) {
							const depth = route.split('/').length - 1
							let prefix = ''
							for (let i = 0; i < depth; i++) {
								prefix += '../'
							}
							push(prefix + rel)
						}
					}
				} catch (e) { }
			}
			// #endif
			return list
		},
		loadLogoThen: function (ok, fail) {
			const that = this
			const raw = this.readLogoSrc()
			if (this.isMpSafeImageSrc(raw)) {
				ok(raw)
				return
			}
			const srcs = this.logoCandidates()
			if (srcs.length == 0) {
				fail()
				return
			}
			const tryInfo = function (index) {
				if (index >= srcs.length) {
					fail()
					return
				}
				uni.getImageInfo({
					src: srcs[index],
					success: function (res) {
						const localPath = res.path != null && String(res.path).length > 0 ? res.path : srcs[index]
						if (!that.isMpSafeImageSrc(localPath)) {
							tryInfo(index + 1)
							return
						}
						ok(localPath)
					},
					fail: function () {
						tryInfo(index + 1)
					}
				})
			}
			tryInfo(0)
		},
		logoPaintLayout: function () {
			const cssW = this.boxWidth
			const cssH = this.boxHeight
			const paintW = this.paintWidth > 0 ? this.paintWidth : cssW
			const paintH = this.paintHeight > 0 ? this.paintHeight : cssH
			const layout = logoBoxLayout(cssW, cssH, this.logoSize, this.logoPadding)
			const sx = cssW > 0 ? paintW / cssW : 1
			const sy = cssH > 0 ? paintH / cssH : 1
			const scale = sx < sy ? sx : sy
			return {
				left: layout.left * sx,
				top: layout.top * sy,
				box: layout.box * scale,
				size: layout.size * scale,
				x: layout.x * sx,
				y: layout.y * sy,
				radius: this.logoRadiusPx * scale
			}
		},
		drawLogoImage: function (ctx, img) {
			const layout = this.logoPaintLayout()
			this.fillRoundRect(ctx, layout.left, layout.top, layout.box, layout.box, layout.radius)
			try {
				const useClip = typeof img !== 'string' && layout.radius > 0 && typeof ctx.save == 'function' && typeof ctx.clip == 'function'
				if (useClip) {
					ctx.save()
					this.clipRoundRect(ctx, layout.x, layout.y, layout.size, layout.size, layout.radius)
					ctx.drawImage(img, layout.x, layout.y, layout.size, layout.size)
					ctx.restore()
				} else {
					ctx.drawImage(img, layout.x, layout.y, layout.size, layout.size)
				}
			} catch (e) { }
		},
		userDataPath: function () {
			const pick = function (obj) {
				if (obj != null && obj.USER_DATA_PATH != null && String(obj.USER_DATA_PATH).length > 0) {
					return String(obj.USER_DATA_PATH)
				}
				return ''
			}
			if (typeof uni != 'undefined') {
				const fromUni = pick(uni.env)
				if (fromUni.length > 0) {
					return fromUni
				}
			}
			if (typeof wx != 'undefined') {
				const fromWx = pick(wx.env)
				if (fromWx.length > 0) {
					return fromWx
				}
			}
			return ''
		},
		stripBase64: function (src) {
			const text = String(src)
			const mark = 'base64,'
			const at = text.indexOf(mark)
			if (at >= 0) {
				return text.substring(at + mark.length)
			}
			return text
		},
		writeLogoBytes: function (bytes, ok, fail) {
			const fs = typeof uni.getFileSystemManager == 'function' ? uni.getFileSystemManager() : null
			const dir = this.userDataPath()
			if (fs == null || typeof fs.writeFile != 'function' || dir.length == 0) {
				fail()
				return
			}
			const dest = dir + '/umi_logo_' + Date.now() + '_' + Math.floor(Math.random() * 100000) + '.png'
			fs.writeFile({
				filePath: dest,
				data: bytes,
				encoding: 'base64',
				success: function () {
					ok(dest)
				},
				fail: fail
			})
		},
		prepareLogoFile: function (ok, fail) {
			const that = this
			const raw = this.readLogoSrc()
			if (raw.length == 0) {
				fail()
				return
			}
			if (raw.indexOf('wxfile://') == 0 || raw.indexOf('ttfile://') == 0 || raw.indexOf('qqfile://') == 0 || (raw.indexOf(this.userDataPath()) == 0 && this.userDataPath().length > 0)) {
				ok(raw)
				return
			}
			if (raw.indexOf('data:') == 0) {
				this.writeLogoBytes(this.stripBase64(raw), ok, fail)
				return
			}
			const fs = typeof uni.getFileSystemManager == 'function' ? uni.getFileSystemManager() : null
			const reads = []
			const pushRead = function (item) {
				if (item != null && String(item).length > 0 && reads.indexOf(item) < 0) {
					reads.push(item)
				}
			}
			pushRead(raw)
			if (raw.charAt(0) == '/') {
				// #ifndef MP
				pushRead(raw.substring(1))
				// #endif
			} else {
				pushRead('/' + raw)
			}
			const tryRead = function (index) {
				if (index >= reads.length) {
					fail()
					return
				}
				if (fs == null || typeof fs.readFile != 'function') {
					fail()
					return
				}
				fs.readFile({
					filePath: reads[index],
					encoding: 'base64',
					success: function (res) {
						that.writeLogoBytes(res.data, ok, fail)
					},
					fail: function () {
						tryRead(index + 1)
					}
				})
			}
			tryRead(0)
		},
		makeCanvasImage: function () {
			const hosts = [this.nativeCanvas, this.canvas2dHost]
			let i = 0
			while (i < hosts.length) {
				const host = hosts[i]
				i++
				if (host == null || typeof host.createImage != 'function') {
					continue
				}
				try {
					const picture = host.createImage()
					if (picture != null) {
						return picture
					}
				} catch (e) { }
			}
			return null
		},
		bindLogoSrc: function (picture, src, ok, fail) {
			if (picture == null || src == null || String(src).length == 0) {
				fail()
				return
			}
			picture.onload = ok
			picture.onerror = fail
			try {
				picture.src = src
			} catch (e) {
				fail()
			}
		},
		paintLogoThenExport: function (ctx) {
			const that = this
			const raw = this.readLogoSrc()
			this.logoBaked = false
			// #ifdef APP-PLUS
			this.logoViewSrc = raw
			this.flushAndExport(ctx)
			return
			// #endif
			this.logoViewSrc = this.isMpSafeImageSrc(raw) ? raw : ''
			const afterFail = function () {
				that.flushAndExport(ctx)
			}
			const bakePath = function (filePath) {
				if (filePath == null || String(filePath).length == 0 || !that.isMpSafeImageSrc(filePath)) {
					afterFail()
					return
				}
				that.logoFilePath = filePath
				that.logoViewSrc = filePath
				const picture = that.makeCanvasImage()
				if (picture == null) {
					afterFail()
					return
				}
				that.bindLogoSrc(picture, filePath, function () {
					that.drawLogoImage(ctx, picture)
					that.logoBaked = true
					that.flushAndExport(ctx)
				}, afterFail)
			}
			this.prepareLogoFile(bakePath, function () {
				that.loadLogoThen(bakePath, afterFail)
			})
		},
		setCtxFill: function (ctx, color) {
			if (typeof ctx.setFillStyle == 'function') {
				ctx.setFillStyle(color)
			} else {
				ctx.fillStyle = color
			}
		},
		emitFail: function (message) {
			this.$emit('fail', {
				errMsg: message
			})
		},
		emitSuccess: function () {
			this.$emit('success', {
				path: this.imgSrc,
				width: this.boxWidth,
				height: this.boxHeight
			})
		},
		requestDraw: function () {
			if (!this.ready) {
				return
			}
			// #ifdef MP-ALIPAY
			if (!this.canvas2dReady) {
				return
			}
			// #endif
			this.draw()
		},
		finishDrawing: function () {
			this.drawing = false
			if (this.pending) {
				this.pending = false
				this.draw()
			}
		},
		roundRectPath: function (ctx, x, y, w, h, radius) {
			let r = radius
			if (r > w / 2) {
				r = w / 2
			}
			if (r > h / 2) {
				r = h / 2
			}
			ctx.beginPath()
			ctx.moveTo(x + r, y)
			ctx.lineTo(x + w - r, y)
			ctx.quadraticCurveTo(x + w, y, x + w, y + r)
			ctx.lineTo(x + w, y + h - r)
			ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
			ctx.lineTo(x + r, y + h)
			ctx.quadraticCurveTo(x, y + h, x, y + h - r)
			ctx.lineTo(x, y + r)
			ctx.quadraticCurveTo(x, y, x + r, y)
			ctx.closePath()
		},
		fillRoundRect: function (ctx, x, y, w, h, radius) {
			this.setCtxFill(ctx, this.logoBackground)
			if (radius <= 0) {
				ctx.fillRect(x, y, w, h)
				return
			}
			this.roundRectPath(ctx, x, y, w, h, radius)
			ctx.fill()
		},
		clipRoundRect: function (ctx, x, y, w, h, radius) {
			this.roundRectPath(ctx, x, y, w, h, radius)
			ctx.clip()
		},
		drawMatrix: function (ctx, matrix) {
			const w = this.paintWidth > 0 ? this.paintWidth : this.boxWidth
			const h = this.paintHeight > 0 ? this.paintHeight : this.boxHeight
			this.setCtxFill(ctx, this.background)
			ctx.fillRect(0, 0, w, h)
			this.setCtxFill(ctx, this.foreground)
			forEachDarkModule(matrix, w, h, this.margin, function (left, top, rw, rh) {
				if (rw > 0 && rh > 0) {
					ctx.fillRect(left, top, rw, rh)
				}
			})
		},
		canvasScope: function () {
			if (this.$scope != null) {
				return this.$scope
			}
			return this
		},
		unwrapCanvasNode: function (node) {
			if (node == null) {
				return null
			}
			if (typeof node.getContext == 'function') {
				return node
			}
			if (node.node != null) {
				return this.unwrapCanvasNode(node.node)
			}
			return node
		},
		bindCanvasHost: function (host, done) {
			if (host == null || typeof host.getContext != 'function') {
				this.emitFail('canvas 不可用')
				this.finishDrawing()
				return
			}
			const ctx = host.getContext('2d')
			if (ctx == null) {
				this.emitFail('canvas 不可用')
				this.finishDrawing()
				return
			}
			const dpr = readPixelRatio()
			const wantW = Math.floor(this.boxWidth * dpr)
			const wantH = Math.floor(this.boxHeight * dpr)
			let node = this.unwrapCanvasNode(ctx.canvas)
			if (node == null) {
				node = this.unwrapCanvasNode(host)
			}
			if (node != null) {
				node.width = wantW
				node.height = wantH
				this.paintWidth = node.width > 0 ? node.width : wantW
				this.paintHeight = node.height > 0 ? node.height : wantH
			} else {
				this.paintWidth = wantW
				this.paintHeight = wantH
			}
			if (typeof ctx.setTransform == 'function') {
				ctx.setTransform(1, 0, 0, 1, 0, 0)
			}
			this.canvas2dHost = host
			this.nativeCanvas = node != null ? node : host
			done(ctx, host)
		},
		queryCanvasNode: function (done) {
			const that = this
			let query = uni.createSelectorQuery()
			// #ifdef MP-WEIXIN
			if (typeof wx != 'undefined' && typeof wx.createSelectorQuery == 'function') {
				query = wx.createSelectorQuery()
			}
			// #endif
			query = query.in(this.canvasScope())
			const take = function (ret) {
				const row = ret != null && ret[0] != null ? ret[0] : null
				const node = that.unwrapCanvasNode(row != null ? row.node : null)
				that.bindCanvasHost(node, done)
			}
			// #ifdef MP-ALIPAY
			query.select('#' + this.canvasId).node().exec(take)
			return
			// #endif
			query.select('#' + this.canvasId).fields({
				node: true,
				size: true
			}).exec(take)
		},
		withContext: function (done) {
			const that = this
			// #ifdef MP-WEIXIN || MP-ALIPAY || MP-TOUTIAO
			this.queryCanvasNode(done)
			return
			// #endif
			this.nativeCanvas = null
			this.canvas2dHost = null
			// Legacy CanvasContext uses CSS pixels; the runtime manages its DPR.
			// Only node.getContext('2d') uses the backing-store dimensions above.
			this.paintWidth = this.boxWidth
			this.paintHeight = this.boxHeight
			done(uni.createCanvasContext(this.canvasId, this.canvasScope()), null)
		},
		flushAndExport: function (ctx) {
			const that = this
			if (typeof ctx.draw == 'function') {
				ctx.draw(false, function () {
					that.exportCanvas()
				})
				return
			}
			this.exportCanvas()
		},
		exportCanvas: function () {
			const that = this
			const w = this.boxWidth
			const h = this.boxHeight
			const dpr = readPixelRatio()
			const paintW = this.paintWidth > 0 ? this.paintWidth : Math.floor(w * dpr)
			const paintH = this.paintHeight > 0 ? this.paintHeight : Math.floor(h * dpr)
			const done = function (res) {
				that.imgSrc = res.tempFilePath
				that.emitSuccess()
				that.finishDrawing()
			}
			const fail = function () {
				that.imgSrc = ''
				that.emitSuccess()
				that.finishDrawing()
			}
			// #ifdef MP-WEIXIN || MP-ALIPAY || MP-TOUTIAO
			let query = uni.createSelectorQuery()
			query = query.in(this.canvasScope())
			query.select('#' + this.canvasId).fields({
				node: true,
				size: true
			}).exec(function (ret) {
				const node = ret != null && ret[0] != null ? ret[0].node : that.nativeCanvas
				if (node == null) {
					fail()
					return
				}
				uni.canvasToTempFilePath({
					canvasId: that.canvasId,
					canvas: node,
					destWidth: paintW,
					destHeight: paintH,
					fileType: 'png',
					success: done,
					fail: fail
				}, that.canvasScope())
			})
			return
			// #endif
			uni.canvasToTempFilePath({
				canvasId: that.canvasId,
				x: 0,
				y: 0,
				width: paintW,
				height: paintH,
				destWidth: this.paintBoxWidth,
				destHeight: this.paintBoxHeight,
				fileType: 'png',
				success: done,
				fail: fail
			}, this.canvasScope())
		},
		draw: function () {
			if (this.drawing) {
				this.pending = true
				return
			}
			this.drawing = true
			this.logoBaked = false
			// #ifdef MP-HARMONY || APP-HARMONY || MP-QQ || MP-BAIDU || MP-KUAISHOU || MP-JD || MP-LARK || MP-XHS || QUICKAPP-WEBVIEW || QUICKAPP-WEBVIEW-UNION || QUICKAPP-WEBVIEW-HUAWEI
			this.drawRaster()
			return
			// #endif
			const that = this
			this.withContext(function (ctx) {
				if (that.value.length == 0) {
					that.drawMatrix(ctx, [])
					if (typeof ctx.draw == 'function') {
						ctx.draw(false, function () {
							that.imgSrc = ''
							that.finishDrawing()
						})
					} else {
						that.imgSrc = ''
						that.finishDrawing()
					}
					return
				}
				try {
					const fmt = normalizeFormat(that.type, that.format)
					if (that.isQr) {
						const logoSrc = that.readLogoSrc()
						const qrLevel = logoSrc.length > 0 ? 'H' : that.level
						that.drawMatrix(ctx, encodeQrMatrix(that.value, qrLevel))
						if (logoSrc.length > 0) {
							that.paintLogoThenExport(ctx)
							return
						}
					} else {
						that.drawMatrix(ctx, [encodeBarcodeModules(fmt, that.value)])
					}
					that.flushAndExport(ctx)
				} catch (e) {
					that.emitFail(readErrMsg(e, '绘制失败'))
					that.finishDrawing()
				}
			})
		},
		drawRaster: function () {
			const that = this
			if (this.value.length == 0) {
				this.imgSrc = ''
				this.logoViewSrc = ''
				this.finishDrawing()
				return
			}
			const token = this.drawToken + 1
			this.drawToken = token
			const logoSrc = this.readLogoSrc()
			this.logoViewSrc = logoSrc
			// #ifdef APP-HARMONY
			this.logoViewSrc = ''
			// #endif
			if (logoSrc.length > 0 && typeof uni.getImageInfo == 'function') {
				uni.getImageInfo({
					src: logoSrc,
					success: function (res) {
						if (token != that.drawToken) {
							return
						}
						const localPath = res != null && res.path != null && String(res.path).length > 0 ? String(res.path) : logoSrc
						that.logoFilePath = localPath
						that.logoViewSrc = localPath
					}
				})
			}
			generateCode({
				content: this.value,
				type: this.type,
				format: this.format,
				width: this.boxWidth + 'px',
				height: this.boxHeight + 'px',
				margin: this.margin,
				foreground: this.foreground,
				background: this.background,
				level: logoSrc.length > 0 ? 'H' : this.level,
				logo: logoSrc
			}).then(function (path) {
				if (token != that.drawToken) {
					that.finishDrawing()
					return
				}
				that.imgSrc = path
				that.emitSuccess()
				that.finishDrawing()
			}, function (err) {
				if (token != that.drawToken) {
					that.finishDrawing()
					return
				}
				that.emitFail(readErrMsg(err, '绘制失败'))
				that.finishDrawing()
			})
		},
		mixLogoThen: function (qrPath) {
			const that = this
			return new Promise(function (resolve, reject) {
				const logoPath = that.logoFilePath.length > 0 ? that.logoFilePath : that.mpLogoSrc
				if (logoPath.length == 0) {
					resolve(qrPath)
					return
				}
				const w = that.paintWidth > 0 ? that.paintWidth : that.paintBoxWidth
				const h = that.paintHeight > 0 ? that.paintHeight : that.paintBoxHeight
				const layout = that.logoPaintLayout()
				// #ifdef MP-WEIXIN || MP-ALIPAY || MP-TOUTIAO
				that.mixLogoThen2d(qrPath, logoPath, w, h, layout).then(resolve, function () {
					resolve(qrPath)
				})
				return
				// #endif
				const ctx = uni.createCanvasContext(that.mixCanvasId, that.canvasScope())
				ctx.drawImage(qrPath, 0, 0, w, h)
				if (typeof ctx.setFillStyle == 'function') {
					ctx.setFillStyle(that.logoBackground)
				} else {
					ctx.fillStyle = that.logoBackground
				}
				that.roundRectPath(ctx, layout.left, layout.top, layout.box, layout.box, layout.radius)
				ctx.fill()
				ctx.drawImage(logoPath, layout.x, layout.y, layout.size, layout.size)
				ctx.draw(false, function () {
					uni.canvasToTempFilePath({
						canvasId: that.mixCanvasId,
						x: 0,
						y: 0,
						width: w,
						height: h,
						destWidth: that.paintBoxWidth,
						destHeight: that.paintBoxHeight,
						fileType: 'png',
						success: function (res) {
							resolve(res.tempFilePath)
						},
						fail: function () {
							resolve(qrPath)
						}
					}, that.canvasScope())
				})
			})
		},
		queryMixCanvasNode: function (done) {
			const that = this
			let query = uni.createSelectorQuery()
			query = query.in(this.canvasScope())
			const take = function (ret) {
				const row = ret != null && ret[0] != null ? ret[0] : null
				done(that.unwrapCanvasNode(row != null ? row.node : null))
			}
			// #ifdef MP-ALIPAY
			query.select('#' + this.mixCanvasId).node().exec(take)
			return
			// #endif
			query.select('#' + this.mixCanvasId).fields({
				node: true,
				size: true
			}).exec(take)
		},
		loadMixImage: function (host, src, ok, fail) {
			if (host == null || typeof host.createImage != 'function') {
				fail()
				return
			}
			let picture = null
			try {
				picture = host.createImage()
			} catch (e) {
				fail()
				return
			}
			this.bindLogoSrc(picture, src, function () {
				ok(picture)
			}, fail)
		},
		mixLogoThen2d: function (qrPath, logoPath, w, h, layout) {
			const that = this
			return new Promise(function (resolve, reject) {
				that.queryMixCanvasNode(function (node) {
					if (node == null || typeof node.getContext != 'function') {
						reject()
						return
					}
					node.width = w
					node.height = h
					const ctx = node.getContext('2d')
					if (ctx == null) {
						reject()
						return
					}
					if (typeof ctx.setTransform == 'function') {
						ctx.setTransform(1, 0, 0, 1, 0, 0)
					}
					that.loadMixImage(node, qrPath, function (qrImg) {
						ctx.drawImage(qrImg, 0, 0, w, h)
						that.setCtxFill(ctx, that.logoBackground)
						that.roundRectPath(ctx, layout.left, layout.top, layout.box, layout.box, layout.radius)
						ctx.fill()
						that.loadMixImage(node, logoPath, function (logoImg) {
							ctx.drawImage(logoImg, layout.x, layout.y, layout.size, layout.size)
							uni.canvasToTempFilePath({
								canvasId: that.mixCanvasId,
								canvas: node,
								destWidth: w,
								destHeight: h,
								fileType: 'png',
								success: function (res) {
									resolve(res.tempFilePath)
								},
								fail: function () {
									reject()
								}
							}, that.canvasScope())
						}, reject)
					}, reject)
				})
			})
		},
		download: function () {
			const that = this
			return new Promise(function (resolve, reject) {
				if (that.value.length == 0) {
					reject(new Error('内容不能为空'))
					return
				}
				if (that.imgSrc.length == 0) {
					reject(new Error('码图尚未生成'))
					return
				}
				const savePath = function (filePath) {
					saveCodeToAlbum(filePath).then(resolve, function (err) {
						reject(new Error(readErrMsg(err, '保存到相册失败')))
					})
				}
				// #ifdef MP-WEIXIN || MP-ALIPAY || MP-TOUTIAO || APP-PLUS
				if (that.isQr && that.readLogoSrc().length > 0 && !that.logoBaked) {
					that.mixLogoThen(that.imgSrc).then(savePath, function () {
						savePath(that.imgSrc)
					})
					return
				}
				// #endif
				// #ifdef APP-HARMONY
				generateCodeAlbumPreview({
					content: that.value,
					type: that.type,
					format: that.format,
					width: that.boxWidth + 'px',
					height: that.boxHeight + 'px',
					margin: that.margin,
					foreground: that.foreground,
					background: that.background,
					level: that.readLogoSrc().length > 0 ? 'H' : that.level,
					pixelRatio: 1
				}).then(savePath, function () {
					savePath(that.imgSrc)
				})
				return
				// #endif
				savePath(that.imgSrc)
			})
		}
	}
}
</script>

<style>
.umi-barcode-wrap {
	position: relative;
	overflow: hidden;
	width: 100% !important;
}

.umi-barcode {
	display: flex;
	width: 100%;
	height: 100%;
}

.umi-barcode-view {
	width: 100%;
	height: 100%;
}

.umi-logo {
	position: absolute;
	overflow: hidden;
	z-index: 2;
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-content: center;
}

.umi-logo-img {
	width: 100%;
	height: 100%;
}
</style>
