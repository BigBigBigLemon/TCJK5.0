import { encodeCode128Modules } from './code128'
import { encodeEan13Modules } from './ean13'
import { encodeEan8Modules } from './ean8'
import { encodeCode39Modules } from './code39'
import { encodeCode93Modules } from './code93'

export function encodeBarcodeModules(fmt, content) {
	if (fmt == 'ean13') {
		return encodeEan13Modules(content)
	}
	if (fmt == 'ean8') {
		return encodeEan8Modules(content)
	}
	if (fmt == 'code39') {
		return encodeCode39Modules(content)
	}
	if (fmt == 'code93') {
		return encodeCode93Modules(content)
	}
	if (fmt == 'code128') {
		return encodeCode128Modules(content)
	}
	throw new Error('条形码仅支持 code128 / ean13 / ean8 / code39 / code93')
}
