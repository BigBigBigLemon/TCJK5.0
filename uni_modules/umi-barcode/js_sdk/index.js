import { encodeQrMatrix } from './qrcode'
import { encodeBarcodeModules } from './barcode'
import { encodePngBase64 } from './png'
import {
	clampSize,
	normalizeCodeKind,
	normalizeFormat,
	padRgbaForAlbumThumb,
	parseRgba,
	rasterizeMatrix,
	readErrMsg,
	resolvePaintPx,
	rpxToPx,
	toPx
} from './util'

function encodeMatrix(content, type, format, level) {
	const kind = normalizeCodeKind(type, format)
	const fmt = normalizeFormat(type, format)
	if (kind == 'qrcode' || fmt == 'qrcode' || fmt == 'qr') {
		return encodeQrMatrix(content, level || 'M')
	}
	return [encodeBarcodeModules(fmt, content)]
}

function rawBase64(base64) {
	const mark = 'base64,'
	const at = base64.indexOf(mark)
	if (at >= 0) {
		return base64.substring(at + mark.length)
	}
	return base64
}

function joinDir(dir, name) {
	if (dir == null || String(dir).length == 0) {
		return name
	}
	const d = String(dir)
	const last = d.charAt(d.length - 1)
	if (last == '/' || last == '\\') {
		return d + name
	}
	return d + '/' + name
}

function pngFileName() {
	return 'umi_barcode_' + Date.now() + '_' + Math.floor(Math.random() * 100000) + '.png'
}

function envDirs() {
	const dirs = []
	const push = function (item) {
		if (item == null) {
			return
		}
		const text = String(item)
		if (text.length == 0 || dirs.indexOf(text) >= 0) {
			return
		}
		dirs.push(text)
	}
	// #ifdef APP-HARMONY
	if (typeof uni != 'undefined' && uni.env != null) {
		push(uni.env.USER_DATA_PATH)
		push(uni.env.CACHE_PATH)
	}
	push('internal://files')
	push('internal://cache')
	push('/data/storage/el2/base/haps/entry/files')
	push('/data/storage/el2/base/files')
	push('/data/storage/el2/base/cache')
	return dirs
	// #endif
	if (typeof uni != 'undefined' && uni.env != null) {
		push(uni.env.CACHE_PATH)
		push(uni.env.USER_DATA_PATH)
	}
	// #ifdef MP-HARMONY
	push('internal://cache')
	push('internal://files')
	// #endif
	return dirs
}

function base64ToArrayBuffer(b64) {
	if (typeof uni != 'undefined' && typeof uni.base64ToArrayBuffer == 'function') {
		return uni.base64ToArrayBuffer(b64)
	}
	const table = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
	const str = String(b64).replace(/[^A-Za-z0-9+/=]/g, '')
	const out = []
	let i = 0
	while (i < str.length) {
		const a = table.indexOf(str.charAt(i))
		const b = table.indexOf(str.charAt(i + 1))
		const cch = str.charAt(i + 2)
		const dch = str.charAt(i + 3)
		const c = cch == '=' ? -1 : table.indexOf(cch)
		const d = dch == '=' ? -1 : table.indexOf(dch)
		i += 4
		if (a < 0 || b < 0) {
			continue
		}
		out.push((a << 2) | (b >> 4))
		if (c >= 0) {
			out.push(((b & 15) << 4) | (c >> 2))
		}
		if (d >= 0) {
			out.push(((c & 3) << 6) | d)
		}
	}
	const bytes = new Uint8Array(out.length)
	for (let n = 0; n < out.length; n++) {
		bytes[n] = out[n]
	}
	return bytes.buffer
}

function writeRawPng(raw, onOk, onFail) {
	if (typeof uni.getFileSystemManager != 'function') {
		onFail(new Error('写入码图失败'))
		return
	}
	const fs = uni.getFileSystemManager()
	const dirs = envDirs()
	if (dirs.length == 0) {
		onFail(new Error('写入码图失败'))
		return
	}
	const name = pngFileName()
	let payload = raw
	try {
		payload = base64ToArrayBuffer(raw)
	} catch (e) {
		payload = raw
	}
	let lastErr = null
	const tryWrite = function (index, useBase64) {
		if (index >= dirs.length) {
			if (!useBase64) {
				tryWrite(0, true)
				return
			}
			onFail(new Error(readErrMsg(lastErr, '写入码图失败')))
			return
		}
		const path = joinDir(dirs[index], name)
		const opts = {
			filePath: path,
			data: useBase64 ? raw : payload,
			success: function () {
				onOk(path)
			},
			fail: function (err) {
				lastErr = err
				tryWrite(index + 1, useBase64)
			}
		}
		if (useBase64) {
			opts.encoding = 'base64'
		}
		try {
			fs.writeFile(opts)
		} catch (e) {
			lastErr = e
			tryWrite(index + 1, useBase64)
		}
	}
	// #ifdef APP-HARMONY
	tryWrite(0, true)
	return
	// #endif
	tryWrite(0, false)
}

function isPlusRelPath(src) {
	return src.indexOf('_www') == 0 || src.indexOf('_doc') == 0 || src.indexOf('_documents') == 0 || src.indexOf('_downloads') == 0
}

function toHarmonyFileSrc(path) {
	if (path == null) {
		return ''
	}
	const src = String(path)
	if (src.length == 0 || src.indexOf('data:') == 0 || src.indexOf('file://') == 0 || src.indexOf('internal://') == 0) {
		return src
	}
	if (src.charAt(0) == '/') {
		return 'file://' + src
	}
	return src
}

function toAppImageSrc(path) {
	if (path == null) {
		return ''
	}
	let src = String(path)
	if (src.length == 0 || src.indexOf('data:') == 0) {
		return src
	}
	if (typeof plus != 'undefined' && plus.io != null && typeof plus.io.convertLocalFileSystemURL == 'function') {
		if (isPlusRelPath(src)) {
			try {
				src = plus.io.convertLocalFileSystemURL(src)
			} catch (e) {}
		}
	}
	if (src.indexOf('file://') == 0) {
		return src
	}
	if (src.charAt(0) == '/') {
		return 'file://' + src
	}
	return src
}

function writePngViaBitmap(dataUrl, raw, onOk, onFail) {
	if (typeof plus == 'undefined' || plus.nativeObj == null || plus.nativeObj.Bitmap == null) {
		onFail(new Error('写入码图失败'))
		return
	}
	const name = 'umi_barcode_' + Date.now() + '_' + Math.floor(Math.random() * 100000)
	let bitmap = null
	try {
		bitmap = new plus.nativeObj.Bitmap(name)
	} catch (e) {
		onFail(e)
		return
	}
	const saveToFile = function () {
		const dst = '_doc/' + name + '.png'
		bitmap.save(dst, {
			overwrite: true,
			format: 'png'
		}, function (e) {
			bitmap.clear()
			const saved = e != null && e.target != null && String(e.target).length > 0 ? String(e.target) : dst
			onOk(toAppImageSrc(saved))
		}, function (err) {
			bitmap.clear()
			onFail(err)
		})
	}
	bitmap.loadBase64Data(dataUrl, saveToFile, function () {
		bitmap.loadBase64Data(raw, saveToFile, function (err) {
			bitmap.clear()
			onFail(err)
		})
	})
}

function writePngOnApp(dataUrl, raw, resolve, reject) {
	const failWrite = function (err) {
		reject(new Error(readErrMsg(err, '写入码图失败')))
	}
	const afterFile = function (path) {
		resolve(toAppImageSrc(path))
	}
	writePngViaBitmap(dataUrl, raw, resolve, function () {
		writeRawPng(raw, afterFile, failWrite)
	})
}

function writePngFile(base64) {
	const dataUrl = base64.indexOf('data:') == 0 ? base64 : ('data:image/png;base64,' + base64)
	const raw = rawBase64(dataUrl)
	return new Promise(function (resolve, reject) {
		// #ifdef APP-HARMONY
		writeRawPng(raw, function (path) {
			resolve(toHarmonyFileSrc(path))
		}, function (err) {
			reject(new Error(readErrMsg(err, '写入码图失败')))
		})
		return
		// #endif
		// #ifdef MP
		writeRawPng(raw, resolve, function () {
			resolve(dataUrl)
		})
		return
		// #endif
		// #ifdef QUICKAPP-WEBVIEW || QUICKAPP-WEBVIEW-UNION || QUICKAPP-WEBVIEW-HUAWEI
		writeRawPng(raw, resolve, function () {
			resolve(dataUrl)
		})
		return
		// #endif
		const runAppWrite = function () {
			writePngOnApp(dataUrl, raw, resolve, reject)
		}
		if (typeof plus != 'undefined') {
			runAppWrite()
			return
		}
		// #ifdef APP-PLUS
		let n = 0
		const timer = setInterval(function () {
			n++
			if (typeof plus != 'undefined' || n > 50) {
				clearInterval(timer)
				if (typeof plus != 'undefined') {
					runAppWrite()
					return
				}
				reject(new Error('写入码图失败'))
			}
		}, 20)
		return
		// #endif
		resolve(dataUrl)
	})
}

function readHarmonyBundle() {
	try {
		if (typeof uni.getAppBaseInfo == 'function') {
			const info = uni.getAppBaseInfo()
			if (info != null) {
				if (info.bundleName != null && String(info.bundleName).length > 0) {
					return String(info.bundleName)
				}
				if (info.appId != null && String(info.appId).length > 0) {
					return String(info.appId)
				}
			}
		}
	} catch (e) {}
	return ''
}

function envAbsDir(kind) {
	if (typeof uni == 'undefined' || uni.env == null) {
		return ''
	}
	const raw = kind == 'files' ? uni.env.USER_DATA_PATH : uni.env.CACHE_PATH
	if (raw == null) {
		return ''
	}
	let text = String(raw)
	if (text.indexOf('file://') == 0) {
		text = text.substring(7)
	}
	if (text.length == 0 || text.indexOf('internal://') == 0) {
		return ''
	}
	return text
}

function harmonyInternalAbsPaths(path) {
	const text = String(path)
	let kind = ''
	let prefix = ''
	if (text.indexOf('internal://cache') == 0) {
		kind = 'cache'
		prefix = 'internal://cache'
	} else if (text.indexOf('internal://files') == 0) {
		kind = 'files'
		prefix = 'internal://files'
	} else {
		return []
	}
	let rest = text.substring(prefix.length)
	if (rest.charAt(0) == '/' || rest.charAt(0) == '\\') {
		rest = rest.substring(1)
	}
	const roots = []
	const envDir = envAbsDir(kind)
	if (envDir.length > 0) {
		roots.push(envDir)
	}
	if (kind == 'cache') {
		roots.push('/data/storage/el2/base/cache')
		roots.push('/data/storage/el2/base/haps/entry/cache')
	} else {
		roots.push('/data/storage/el2/base/files')
		roots.push('/data/storage/el2/base/haps/entry/files')
	}
	const out = []
	let i = 0
	while (i < roots.length) {
		const abs = joinDir(roots[i], rest)
		if (out.indexOf(abs) < 0) {
			out.push(abs)
		}
		i++
	}
	return out
}

function albumPathCandidates(path) {
	const list = []
	const push = function (item) {
		if (item == null) {
			return
		}
		const text = String(item)
		if (text.length == 0 || text.indexOf('data:') == 0 || list.indexOf(text) >= 0) {
			return
		}
		list.push(text)
	}
	let abs = String(path)
	if (abs.indexOf('file://') == 0) {
		abs = abs.substring(7)
	}
	const mapped = harmonyInternalAbsPaths(abs)
	let m = 0
	while (m < mapped.length) {
		push('file://' + mapped[m])
		push(mapped[m])
		m++
	}
	push(path)
	if (abs != path) {
		push(abs)
	}
	const dataAt = abs.indexOf('/data/')
	const absData = dataAt >= 0 ? abs.substring(dataAt) : (abs.charAt(0) == '/' ? abs : '')
	if (absData.length > 0) {
		push(absData)
		push('file://' + absData)
		const bundle = readHarmonyBundle()
		if (bundle.length > 0) {
			push('file://' + bundle + absData)
		}
	} else if (path.indexOf('data:') != 0 && path.indexOf('internal://') != 0) {
		push('file://' + path)
	}
	return list
}

function ensureAlbumFile(filePath) {
	const src = String(filePath)
	if (src.indexOf('data:') == 0) {
		const raw = rawBase64(src)
		return new Promise(function (resolve, reject) {
			writeRawPng(raw, resolve, function (err) {
				reject(new Error(readErrMsg(err, '写入码图失败')))
			})
		})
	}
	return Promise.resolve(src)
}

function downloadCodeInBrowser(filePath) {
	return new Promise(function (resolve, reject) {
		try {
			if (typeof document == 'undefined' || document.createElement == null) {
				reject(new Error('当前浏览器不支持下载'))
				return
			}
			const link = document.createElement('a')
			link.href = String(filePath)
			link.download = pngFileName()
			link.style.display = 'none'
			const host = document.body || document.documentElement
			if (host != null) {
				host.appendChild(link)
			}
			link.click()
			if (link.parentNode != null) {
				link.parentNode.removeChild(link)
			}
			resolve(String(filePath))
		} catch (err) {
			reject(new Error(readErrMsg(err, '下载码图失败')))
		}
	})
}

function rasterizeOptions(options) {
	const isQr = normalizeCodeKind(options.type, options.format) == 'qrcode'
	const sizePx = toPx(options.size, 0)
	let width = toPx(options.width, 0)
	if (width <= 0) {
		width = sizePx > 0 ? sizePx : rpxToPx(isQr ? 200 : 280)
	}
	let height = toPx(options.height, 0)
	if (height <= 0) {
		if (sizePx > 0) {
			height = isQr ? sizePx : Math.floor(sizePx * 0.4)
		} else {
			height = isQr ? width : rpxToPx(88)
		}
	}
	width = clampSize(width, 1, width)
	height = clampSize(height, 1, height)
	width = resolvePaintPx(width, options.pixelRatio)
	height = resolvePaintPx(height, options.pixelRatio)
	const margin = options.margin != null ? options.margin : 2
	const fg = parseRgba(options.foreground, {
		a: 255,
		r: 0,
		g: 0,
		b: 0
	})
	const bg = parseRgba(options.background, {
		a: 255,
		r: 255,
		g: 255,
		b: 255
	})
	const level = options.logo != null && String(options.logo).length > 0 ? 'H' : (options.level || 'M')
	const matrix = encodeMatrix(String(options.content), options.type, options.format, level)
	const rgba = rasterizeMatrix(matrix, width, height, margin, fg, bg)
	return {
		rgba: rgba,
		width: width,
		height: height
	}
}

export function generateCode(options) {
	return new Promise(function (resolve, reject) {
		try {
			if (options == null || options.content == null || String(options.content).length == 0) {
				reject(new Error('内容不能为空'))
				return
			}
			const painted = rasterizeOptions(options)
			const base64 = encodePngBase64(painted.width, painted.height, painted.rgba)
			writePngFile(base64).then(resolve, reject)
		} catch (e) {
			reject(new Error(readErrMsg(e, '绘制失败')))
		}
	})
}

export function generateCodeAlbumPreview(options) {
	return new Promise(function (resolve, reject) {
		try {
			if (options == null || options.content == null || String(options.content).length == 0) {
				reject(new Error('内容不能为空'))
				return
			}
			const albumOptions = {
				content: options.content,
				type: options.type,
				format: options.format,
				width: options.width,
				height: options.height,
				size: options.size,
				margin: options.margin,
				foreground: options.foreground,
				background: options.background,
				level: options.level,
				logo: options.logo,
				pixelRatio: options.pixelRatio != null ? options.pixelRatio : 1
			}
			const painted = rasterizeOptions(albumOptions)
			const padded = padRgbaForAlbumThumb(painted.rgba, painted.width, painted.height)
			const base64 = encodePngBase64(padded.width, padded.height, padded.rgba)
			writePngFile(base64).then(resolve, reject)
		} catch (e) {
			reject(new Error(readErrMsg(e, '绘制失败')))
		}
	})
}

function collectAlbumSeeds(localPath, done) {
	const seeds = [String(localPath)]
	let settled = false
	const finish = function () {
		if (settled) {
			return
		}
		settled = true
		done(seeds)
	}
	setTimeout(finish, 400)
	if (typeof uni.getImageInfo != 'function') {
		finish()
		return
	}
	uni.getImageInfo({
		src: localPath,
		success: function (info) {
			if (info != null && info.path != null && String(info.path).length > 0) {
				const nativePath = String(info.path)
				if (nativePath != localPath && seeds.indexOf(nativePath) < 0) {
					seeds.push(nativePath)
				}
			}
			finish()
		},
		fail: function () {
			finish()
		}
	})
}

function firstAccessibleAlbumPath(paths, done) {
	if (paths.length == 0) {
		done('')
		return
	}
	if (typeof uni.getFileSystemManager != 'function') {
		done('')
		return
	}
	const fs = uni.getFileSystemManager()
	if (typeof fs.access != 'function') {
		done('')
		return
	}
	const next = function (index) {
		if (index >= paths.length) {
			done('')
			return
		}
		let settled = false
		const timer = setTimeout(function () {
			if (settled) {
				return
			}
			settled = true
			next(index + 1)
		}, 200)
		fs.access({
			path: paths[index],
			success: function () {
				if (settled) {
					return
				}
				settled = true
				clearTimeout(timer)
				done(paths[index])
			},
			fail: function () {
				if (settled) {
					return
				}
				settled = true
				clearTimeout(timer)
				next(index + 1)
			}
		})
	}
	next(0)
}

export function saveCodeToAlbum(filePath) {
	return new Promise(function (resolve, reject) {
		if (filePath == null || String(filePath).length == 0) {
			reject(new Error('码图尚未生成'))
			return
		}
		// #ifdef H5
		downloadCodeInBrowser(filePath).then(resolve, reject)
		return
		// #endif
		const saveOne = function (path) {
			uni.saveImageToPhotosAlbum({
				filePath: path,
				success: function (res) {
					if (res != null && res.path != null && String(res.path).length > 0) {
						resolve(res.path)
						return
					}
					resolve(path)
				},
				fail: function (err) {
					reject(new Error(readErrMsg(err, '保存到相册失败')))
				}
			})
		}
		ensureAlbumFile(filePath).then(function (localPath) {
			// #ifdef APP-HARMONY
			collectAlbumSeeds(localPath, function (seeds) {
				const list = [String(localPath)]
				let s = 0
				while (s < seeds.length) {
					const rows = albumPathCandidates(seeds[s])
					let r = 0
					while (r < rows.length) {
						if (list.indexOf(rows[r]) < 0) {
							list.push(rows[r])
						}
						r++
					}
					s++
				}
				firstAccessibleAlbumPath(list, function (found) {
					saveOne(found.length > 0 ? found : localPath)
				})
			})
			return
			// #endif
			// #ifdef MP-HARMONY
			const seeds = [localPath]
			const run = function () {
				const list = []
				let s = 0
				while (s < seeds.length) {
					const rows = albumPathCandidates(seeds[s])
					let r = 0
					while (r < rows.length) {
						if (list.indexOf(rows[r]) < 0) {
							list.push(rows[r])
						}
						r++
					}
					s++
				}
				if (list.length == 0) {
					reject(new Error('码图文件路径无效'))
					return
				}
				let lastErr = null
				const tryAt = function (index) {
					if (index >= list.length) {
						reject(new Error(readErrMsg(lastErr, '保存到相册失败')))
						return
					}
					uni.saveImageToPhotosAlbum({
						filePath: list[index],
						success: function (res) {
							if (res != null && res.path != null && String(res.path).length > 0) {
								resolve(res.path)
								return
							}
							resolve(list[index])
						},
						fail: function (err) {
							lastErr = err
							tryAt(index + 1)
						}
					})
				}
				tryAt(0)
			}
			if (typeof uni.getImageInfo == 'function') {
				uni.getImageInfo({
					src: localPath,
					success: function (info) {
						if (info != null && info.path != null && String(info.path).length > 0) {
							const nativePath = String(info.path)
							if (nativePath != localPath) {
								seeds.push(nativePath)
							}
						}
						run()
					},
					fail: function () {
						run()
					}
				})
				return
			}
			run()
			return
			// #endif
			saveOne(localPath)
		}, function (err) {
			reject(new Error(readErrMsg(err, '保存到相册失败')))
		})
	})
}

export {
	albumPreviewLayout,
	clampSize,
	layoutDarkBlocks,
	logoBoxLayout,
	logoDrawSize,
	normalizeCodeKind,
	normalizeFormat,
	readErrMsg,
	resolveBoxHeight,
	resolveBoxWidth,
	resolveLogoRadiusPx,
	rpxToPx,
	toPx
} from './util'
export { encodeQrMatrix } from './qrcode'
export { encodeBarcodeModules } from './barcode'
export { encodeCode128Modules } from './code128'
export { encodeEan13Modules } from './ean13'
export { encodeEan8Modules } from './ean8'
export { encodeCode39Modules } from './code39'
export { encodeCode93Modules } from './code93'
