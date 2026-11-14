export function normalizeCodeKind(type, format) {
	const fmt = format != null ? String(format).toLowerCase() : ''
	if (fmt == 'qrcode' || fmt == 'qr') {
		return 'qrcode'
	}
	if (type != null && String(type).toLowerCase() == 'qrcode') {
		return 'qrcode'
	}
	if (fmt.length > 0) {
		return 'barcode'
	}
	if (type != null && String(type).toLowerCase() == 'barcode') {
		return 'barcode'
	}
	return 'qrcode'
}

export function normalizeFormat(type, format) {
	const raw = format != null ? String(format).toLowerCase().replace('-', '_') : ''
	if (raw.length > 0) {
		if (raw == 'qr' || raw == 'qrcode') {
			return 'qrcode'
		}
		if (raw == 'ean13' || raw == 'ean_13') {
			return 'ean13'
		}
		if (raw == 'ean8' || raw == 'ean_8') {
			return 'ean8'
		}
		if (raw == 'code39' || raw == 'code_39') {
			return 'code39'
		}
		if (raw == 'code93' || raw == 'code_93') {
			return 'code93'
		}
		if (raw == 'code_128') {
			return 'code128'
		}
		return raw
	}
	if (type != null && String(type).toLowerCase() == 'barcode') {
		return 'code128'
	}
	return 'qrcode'
}

export function clampSize(value, minValue, fallback) {
	if (value <= 0) {
		return fallback
	}
	if (value < minValue) {
		return minValue
	}
	return Math.floor(value)
}

function readWindowInfo() {
	if (typeof uni != 'undefined' && typeof uni.getWindowInfo == 'function') {
		try {
			const win = uni.getWindowInfo()
			if (win != null) {
				return win
			}
		} catch (e) {}
	}
	if (typeof uni != 'undefined' && typeof uni.getSystemInfoSync == 'function') {
		return uni.getSystemInfoSync()
	}
	return null
}

export function readPixelRatio() {
	const info = readWindowInfo()
	if (info != null && info.pixelRatio != null && info.pixelRatio > 1) {
		return info.pixelRatio
	}
	return 1
}

export function resolvePaintPx(cssPx, pixelRatio) {
	let dpr = pixelRatio
	if (dpr == null || dpr <= 0) {
		dpr = readPixelRatio()
	}
	if (dpr < 1) {
		dpr = 1
	}
	let n = Math.round(cssPx * dpr)
	if (n < 1) {
		n = 1
	}
	if (n > 4096) {
		n = 4096
	}
	return n
}

export function readWindowWidth() {
	const info = readWindowInfo()
	if (info != null) {
		if (info.windowWidth != null && info.windowWidth > 0) {
			return info.windowWidth
		}
		if (info.screenWidth != null && info.screenWidth > 0) {
			return info.screenWidth
		}
	}
	return 375
}

export function readSafeBottom() {
	const info = readWindowInfo()
	if (info == null) {
		return 0
	}
	if (info.safeAreaInsets != null && info.safeAreaInsets.bottom != null) {
		return info.safeAreaInsets.bottom
	}
	if (info.safeArea != null && info.safeArea.bottom != null && info.screenHeight != null) {
		const gap = info.screenHeight - info.safeArea.bottom
		if (gap > 0) {
			return gap
		}
	}
	return 0
}

function runningInMp() {
	if (typeof uni != 'undefined' && typeof uni.getDeviceInfo == 'function') {
		try {
			const d = uni.getDeviceInfo()
			if (d != null && d.uniPlatform != null && String(d.uniPlatform).indexOf('mp-') == 0) {
				return true
			}
		} catch (e) {}
	}
	if (typeof uni != 'undefined' && typeof uni.getAppBaseInfo == 'function') {
		try {
			const a = uni.getAppBaseInfo()
			if (a != null && a.uniPlatform != null && String(a.uniPlatform).indexOf('mp-') == 0) {
				return true
			}
		} catch (e) {}
	}
	if (typeof wx != 'undefined' && wx != null && typeof wx.getImageInfo == 'function') {
		return true
	}
	if (typeof globalThis != 'undefined' && globalThis.wx != null && typeof globalThis.wx.getImageInfo == 'function') {
		return true
	}
	return false
}

function pageRelativeLocalSrc(absPath) {
	const rel = absPath.charAt(0) == '/' ? absPath.substring(1) : absPath
	let depth = 2
	try {
		const pages = getCurrentPages()
		if (pages != null && pages.length > 0) {
			const cur = pages[pages.length - 1]
			let route = ''
			if (cur != null && cur.route != null) {
				route = String(cur.route)
			}
			if (route.charAt(0) == '/') {
				route = route.substring(1)
			}
			if (route.length > 0) {
				depth = route.split('/').length - 1
			}
		}
	} catch (e) {}
	if (depth < 1) {
		depth = 1
	}
	let prefix = ''
	for (let i = 0; i < depth; i++) {
		prefix += '../'
	}
	return prefix + rel
}

export function resolveLocalSrc(src) {
	if (src == null) {
		return ''
	}
	const path = String(src)
	if (path.length == 0) {
		return ''
	}
	if (path.indexOf('http://') == 0 || path.indexOf('https://') == 0 || path.indexOf('data:') == 0) {
		return path
	}
	if (path.indexOf('wxfile://') == 0 || path.indexOf('file://') == 0 || path.indexOf('blob:') == 0) {
		return path
	}
	if (runningInMp() && path.charAt(0) == '/') {
		return pageRelativeLocalSrc(path)
	}
	return path
}

export function rpxToPx(rpx) {
	let px = rpx
	if (typeof uni != 'undefined' && typeof uni.upx2px == 'function') {
		px = uni.upx2px(rpx)
	} else {
		px = rpx * readWindowWidth() / 750
	}
	const n = Number(px)
	if (isNaN(n)) {
		return 0
	}
	return Math.round(n)
}

export function toPx(value, fallback) {
	if (value == null || value === '') {
		return fallback
	}
	if (typeof value == 'number') {
		if (isNaN(value) || value < 0) {
			return fallback
		}
		if (value == 0) {
			return 0
		}
		return rpxToPx(value)
	}
	const text = String(value).trim().toLowerCase()
	if (text.length == 0) {
		return fallback
	}
	let unit = 'rpx'
	let numText = text
	if (text.length >= 3 && text.substring(text.length - 3) == 'rpx') {
		unit = 'rpx'
		numText = text.substring(0, text.length - 3)
	} else if (text.length >= 3 && text.substring(text.length - 3) == 'upx') {
		unit = 'rpx'
		numText = text.substring(0, text.length - 3)
	} else if (text.length >= 2 && text.substring(text.length - 2) == 'px') {
		unit = 'px'
		numText = text.substring(0, text.length - 2)
	}
	const n = parseFloat(numText)
	if (isNaN(n) || n < 0) {
		return fallback
	}
	if (n == 0) {
		return 0
	}
	if (unit == 'px') {
		return Math.round(n)
	}
	return rpxToPx(n)
}

export function resolveBoxWidth(width, size) {
	const w = toPx(width, 0)
	if (w > 0) {
		return w
	}
	const s = toPx(size, 0)
	if (s > 0) {
		return s
	}
	return rpxToPx(200)
}

export function resolveBoxHeight(height, size, isQr, widthPx) {
	const h = toPx(height, 0)
	if (h > 0) {
		return h
	}
	const s = toPx(size, 0)
	if (s > 0) {
		return isQr ? s : Math.floor(s * 0.4)
	}
	if (isQr) {
		return widthPx
	}
	return rpxToPx(88)
}

export function resolveLogoSizePx(logoSize, qrMin) {
	if (logoSize == null || logoSize === '') {
		return logoDrawSize(qrMin, 0.22)
	}
	if (typeof logoSize == 'number') {
		if (logoSize > 0 && logoSize <= 1) {
			return logoDrawSize(qrMin, logoSize)
		}
		if (logoSize > 1) {
			return logoDrawSize(qrMin, rpxToPx(logoSize))
		}
		return logoDrawSize(qrMin, 0.22)
	}
	const text = String(logoSize).trim().toLowerCase()
	if (text.endsWith('px') || text.endsWith('rpx') || text.endsWith('upx')) {
		const px = toPx(logoSize, 0)
		if (px <= 0) {
			return logoDrawSize(qrMin, 0.22)
		}
		return logoDrawSize(qrMin, px)
	}
	const n = parseFloat(text)
	if (isNaN(n) || n <= 0) {
		return logoDrawSize(qrMin, 0.22)
	}
	if (n <= 1) {
		return logoDrawSize(qrMin, n)
	}
	return logoDrawSize(qrMin, rpxToPx(n))
}

export function resolveLogoPaddingPx(logoPadding) {
	if (logoPadding == null || logoPadding === '') {
		return rpxToPx(6)
	}
	return toPx(logoPadding, rpxToPx(6))
}

export function resolveLogoRadiusPx(logoRadius) {
	if (logoRadius == null || logoRadius === '') {
		return rpxToPx(8)
	}
	return toPx(logoRadius, rpxToPx(8))
}

export function parseRgba(color, fallback) {
	let hex = color != null ? String(color).trim() : ''
	if (hex.length == 0) {
		return fallback
	}
	if (hex.charAt(0) == '#') {
		hex = hex.substring(1)
	}
	if (hex.length == 3) {
		hex = hex.charAt(0) + hex.charAt(0) + hex.charAt(1) + hex.charAt(1) + hex.charAt(2) + hex.charAt(2)
	}
	if (hex.length == 6) {
		hex = 'FF' + hex
	}
	if (hex.length != 8) {
		return fallback
	}
	const n = parseInt(hex, 16)
	if (isNaN(n)) {
		return fallback
	}
	return {
		a: (n >>> 24) & 255,
		r: (n >>> 16) & 255,
		g: (n >>> 8) & 255,
		b: n & 255
	}
}

export function logoDrawSize(qrMin, logoSize) {
	let px = qrMin * 0.22
	if (logoSize > 0 && logoSize <= 1) {
		px = qrMin * logoSize
	} else if (logoSize > 1) {
		px = logoSize
	}
	const maxPx = qrMin * 0.32
	if (px > maxPx) {
		px = maxPx
	}
	if (px < 8) {
		px = 8
	}
	return Math.floor(px)
}

export function logoBoxLayout(qrWidth, qrHeight, logoSize, logoPadding) {
	const qrMin = Math.min(qrWidth, qrHeight)
	const size = resolveLogoSizePx(logoSize, qrMin)
	const pad = resolveLogoPaddingPx(logoPadding)
	const box = size + pad * 2
	const left = Math.floor((qrWidth - box) / 2)
	const top = Math.floor((qrHeight - box) / 2)
	return {
		size: size,
		pad: pad,
		box: box,
		left: left,
		top: top,
		x: left + pad,
		y: top + pad
	}
}

export function readErrMsg(err, fallback) {
	if (err == null) {
		return fallback
	}
	if (typeof err === 'string' && err.length > 0) {
		return err
	}
	if (err.errMsg != null && String(err.errMsg).length > 0) {
		return String(err.errMsg)
	}
	if (err.message != null && String(err.message).length > 0) {
		return String(err.message)
	}
	return fallback
}

export function contentInset(width, height) {
	const m = Math.min(width, height)
	const pad = Math.floor(m * 0.12)
	if (pad < 16) {
		return 16
	}
	return pad
}

export function albumPreviewLayout(srcW, srcH) {
	const maxH = 720
	const maxW = 1280
	let canvasH = srcH
	if (srcW > canvasH) {
		canvasH = srcW
	}
	if (canvasH > maxH) {
		canvasH = maxH
	}
	let canvasW = Math.floor(canvasH * 16 / 9)
	if (canvasW > maxW) {
		canvasW = maxW
		canvasH = Math.floor(canvasW * 9 / 16)
	}
	if (canvasW < 1) {
		canvasW = 1
	}
	if (canvasH < 1) {
		canvasH = 1
	}
	const innerW = canvasW * 0.84
	const innerH = canvasH * 0.84
	const scale = Math.min(innerW / srcW, innerH / srcH)
	const drawW = Math.max(1, Math.floor(srcW * scale))
	const drawH = Math.max(1, Math.floor(srcH * scale))
	return {
		canvasW: canvasW,
		canvasH: canvasH,
		drawW: drawW,
		drawH: drawH,
		left: Math.floor((canvasW - drawW) / 2),
		top: Math.floor((canvasH - drawH) / 2)
	}
}

function allocRgba(length) {
	try {
		if (typeof Uint8Array != 'undefined') {
			return new Uint8Array(length)
		}
	} catch (e) {}
	const out = []
	for (let i = 0; i < length; i++) {
		out.push(0)
	}
	return out
}

export function layoutDarkBlocks(matrix, width, height, margin, color) {
	const blocks = []
	forEachDarkModule(matrix, width, height, margin, function (left, top, w, h) {
		if (w < 1 || h < 1) {
			return
		}
		blocks.push({
			id: 'b' + blocks.length,
			style: 'position:absolute;left:' + left + 'px;top:' + top + 'px;width:' + w + 'px;height:' + h + 'px;background-color:' + color + ';'
		})
	})
	return blocks
}

export function padRgbaForAlbumThumb(src, srcW, srcH) {
	const layout = albumPreviewLayout(srcW, srcH)
	const out = allocRgba(layout.canvasW * layout.canvasH * 4)
	for (let i = 0; i < layout.canvasW * layout.canvasH; i++) {
		const o = i * 4
		out[o] = 255
		out[o + 1] = 255
		out[o + 2] = 255
		out[o + 3] = 255
	}
	for (let y = 0; y < layout.drawH; y++) {
		const srcY = Math.min(srcH - 1, Math.floor(y * srcH / layout.drawH))
		for (let x = 0; x < layout.drawW; x++) {
			const srcX = Math.min(srcW - 1, Math.floor(x * srcW / layout.drawW))
			const so = (srcY * srcW + srcX) * 4
			const dx = layout.left + x
			const dy = layout.top + y
			if (dx < 0 || dy < 0 || dx >= layout.canvasW || dy >= layout.canvasH) {
				continue
			}
			const oo = (dy * layout.canvasW + dx) * 4
			out[oo] = src[so]
			out[oo + 1] = src[so + 1]
			out[oo + 2] = src[so + 2]
			out[oo + 3] = src[so + 3]
		}
	}
	return {
		rgba: out,
		width: layout.canvasW,
		height: layout.canvasH
	}
}

export function forEachDarkModule(matrix, width, height, margin, visit) {
	if (matrix == null || matrix.length == 0 || matrix[0].length == 0) {
		return
	}
	const rows = matrix.length
	const cols = matrix[0].length
	if (rows == 1) {
		let quiet = margin >= 0 ? margin : 0
		if (quiet < 10) {
			quiet = 10
		}
		let units = cols + quiet * 2
		if (units > width) {
			quiet = Math.max(0, Math.floor((width - cols) / 2))
			units = cols + quiet * 2
			if (units < 1) {
				units = cols
			}
		}
		let moduleW = Math.floor(width / units)
		if (moduleW < 1) {
			moduleW = 1
		}
		const originX = Math.floor((width - units * moduleW) / 2)
		let x = 0
		while (x < cols) {
			if (matrix[0][x] != 1) {
				x++
				continue
			}
			let x2 = x + 1
			while (x2 < cols && matrix[0][x2] == 1) {
				x2++
			}
			visit(originX + (x + quiet) * moduleW, 0, (x2 - x) * moduleW, height)
			x = x2
		}
		return
	}
	const quiet = margin >= 0 ? margin : 0
	const inset = contentInset(width, height)
	const drawW = width - inset * 2
	const drawH = height - inset * 2
	const unitsX = cols + quiet * 2
	const unitsY = rows + quiet * 2
	let moduleW = Math.floor(drawW / unitsX)
	let moduleH = Math.floor(drawH / unitsY)
	if (moduleW < 1) {
		moduleW = 1
	}
	if (moduleH < 1) {
		moduleH = 1
	}
	if (rows > 1 && cols > 1) {
		const cell = moduleW < moduleH ? moduleW : moduleH
		moduleW = cell
		moduleH = cell
	}
	const originX = inset + Math.floor((drawW - moduleW * unitsX) / 2)
	const originY = inset + Math.floor((drawH - moduleH * unitsY) / 2)
	for (let y = 0; y < rows; y++) {
		let x = 0
		while (x < cols) {
			if (matrix[y][x] != 1) {
				x++
				continue
			}
			let x2 = x + 1
			while (x2 < cols && matrix[y][x2] == 1) {
				x2++
			}
			visit(originX + (x + quiet) * moduleW, originY + (y + quiet) * moduleH, (x2 - x) * moduleW, moduleH)
			x = x2
		}
	}
}

export function rasterizeMatrix(matrix, width, height, margin, fg, bg) {
	const rgba = allocRgba(width * height * 4)
	for (let i = 0; i < width * height; i++) {
		const o = i * 4
		rgba[o] = bg.r
		rgba[o + 1] = bg.g
		rgba[o + 2] = bg.b
		rgba[o + 3] = bg.a
	}
	forEachDarkModule(matrix, width, height, margin, function (left, top, w, h) {
		const x1 = Math.max(0, left)
		const y1 = Math.max(0, top)
		const x2 = Math.min(width, left + w)
		const y2 = Math.min(height, top + h)
		for (let py = y1; py < y2; py++) {
			for (let px = x1; px < x2; px++) {
				const o = (py * width + px) * 4
				rgba[o] = fg.r
				rgba[o + 1] = fg.g
				rgba[o + 2] = fg.b
				rgba[o + 3] = fg.a
			}
		}
	})
	return rgba
}
