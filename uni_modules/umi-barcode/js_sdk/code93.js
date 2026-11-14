const ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-. $/+%'

const ENCODINGS = [
	0x114, 0x148, 0x144, 0x142, 0x128, 0x124, 0x122, 0x150, 0x112, 0x10A,
	0x1A8, 0x1A4, 0x1A2, 0x194, 0x192, 0x18A, 0x168, 0x164, 0x162, 0x134,
	0x11A, 0x158, 0x14C, 0x146, 0x12C, 0x116, 0x1B4, 0x1B2, 0x1AC, 0x1A6,
	0x196, 0x19A, 0x16C, 0x166, 0x136, 0x13A, 0x12E, 0x1D4, 0x1D2, 0x1CA,
	0x16E, 0x176, 0x1AE, 0x126, 0x1DA, 0x1D6, 0x132
]

const START_STOP = 0x15E

function appendChar(modules, encoding) {
	for (let i = 0; i < 9; i++) {
		modules.push((encoding & (1 << (8 - i))) != 0 ? 1 : 0)
	}
}

function checksumIndex(values, maxWeight) {
	let weight = 1
	let total = 0
	for (let i = values.length - 1; i >= 0; i--) {
		total += values[i] * weight
		weight++
		if (weight > maxWeight) {
			weight = 1
		}
	}
	return total % 47
}

function normalizeValues(content) {
	const values = []
	for (let i = 0; i < content.length; i++) {
		let c = content.charAt(i)
		const code = c.charCodeAt(0)
		if (code >= 97 && code <= 122) {
			c = String.fromCharCode(code - 32)
		}
		const idx = ALPHABET.indexOf(c)
		if (idx < 0) {
			throw new Error('Code 93 仅支持 0-9 A-Z 及 - . 空格 $ / + %')
		}
		values.push(idx)
	}
	if (values.length == 0) {
		throw new Error('条码内容不能为空')
	}
	if (values.length > 80) {
		throw new Error('Code 93 内容过长')
	}
	return values
}

export function encodeCode93Modules(content) {
	const values = normalizeValues(content)
	values.push(checksumIndex(values, 20))
	values.push(checksumIndex(values, 15))
	const modules = []
	appendChar(modules, START_STOP)
	for (let i = 0; i < values.length; i++) {
		appendChar(modules, ENCODINGS[values[i]])
	}
	appendChar(modules, START_STOP)
	modules.push(1)
	return modules
}
