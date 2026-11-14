const ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-. $/+%'

const ENCODINGS = [
	0x034, 0x121, 0x061, 0x160, 0x031, 0x130, 0x070, 0x025, 0x124, 0x064,
	0x109, 0x049, 0x148, 0x019, 0x118, 0x058, 0x00D, 0x10C, 0x04C, 0x01C,
	0x103, 0x043, 0x142, 0x013, 0x112, 0x052, 0x007, 0x106, 0x046, 0x016,
	0x181, 0x0C1, 0x1C0, 0x091, 0x190, 0x0D0, 0x085, 0x184, 0x0C4, 0x0A8,
	0x0A2, 0x08A, 0x02A
]

const START_STOP = 0x094

function appendChar(modules, encoding) {
	for (let i = 0; i < 9; i++) {
		const wide = (encoding & (1 << (8 - i))) != 0
		const w = wide ? 2 : 1
		const color = i % 2 == 0 ? 1 : 0
		for (let k = 0; k < w; k++) {
			modules.push(color)
		}
	}
}

function appendGap(modules) {
	modules.push(0)
}

function normalizeBody(content) {
	let body = ''
	for (let i = 0; i < content.length; i++) {
		let c = content.charAt(i)
		const code = c.charCodeAt(0)
		if (code >= 97 && code <= 122) {
			c = String.fromCharCode(code - 32)
		}
		if (c == '*') {
			continue
		}
		if (ALPHABET.indexOf(c) < 0) {
			throw new Error('Code 39 仅支持 0-9 A-Z 及 - . 空格 $ / + %')
		}
		body += c
	}
	if (body.length == 0) {
		throw new Error('条码内容不能为空')
	}
	if (body.length > 80) {
		throw new Error('Code 39 内容过长')
	}
	return body
}

export function encodeCode39Modules(content) {
	const body = normalizeBody(content)
	const modules = []
	appendChar(modules, START_STOP)
	appendGap(modules)
	for (let i = 0; i < body.length; i++) {
		appendChar(modules, ENCODINGS[ALPHABET.indexOf(body.charAt(i))])
		appendGap(modules)
	}
	appendChar(modules, START_STOP)
	return modules
}
