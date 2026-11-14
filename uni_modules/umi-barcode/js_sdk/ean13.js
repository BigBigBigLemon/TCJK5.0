const L_PATTERNS = [
	'0001101', '0011001', '0010011', '0111101', '0100011',
	'0110001', '0101111', '0111011', '0110111', '0001011'
]

const G_PATTERNS = [
	'0100111', '0110011', '0011011', '0100001', '0011101',
	'0111001', '0000101', '0010001', '0001001', '0010111'
]

const R_PATTERNS = [
	'1110010', '1100110', '1101100', '1000010', '1011100',
	'1001110', '1010000', '1000100', '1001000', '1110100'
]

const LEFT_PARITY = [
	'LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG',
	'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'
]

function appendPattern(modules, pattern) {
	for (let i = 0; i < pattern.length; i++) {
		modules.push(pattern.charAt(i) == '1' ? 1 : 0)
	}
}

function digitAt(text, index) {
	return text.charCodeAt(index) - 48
}

function onlyDigits(text) {
	let out = ''
	for (let i = 0; i < text.length; i++) {
		const c = text.charAt(i)
		if (c >= '0' && c <= '9') {
			out += c
		} else if (c == ' ' || c == '-') {
			continue
		} else {
			throw new Error('EAN-13 仅支持数字')
		}
	}
	return out
}

function ean13CheckDigit(d12) {
	let sum = 0
	for (let i = 0; i < 12; i++) {
		const n = digitAt(d12, i)
		sum += n * (i % 2 == 0 ? 1 : 3)
	}
	return (10 - (sum % 10)) % 10
}

export function encodeEan13Modules(content) {
	const digits = onlyDigits(content)
	let body = digits
	if (digits.length == 12) {
		body = digits + String(ean13CheckDigit(digits))
	} else if (digits.length == 13) {
		const expect = ean13CheckDigit(digits.substring(0, 12))
		if (digitAt(digits, 12) != expect) {
			throw new Error('EAN-13 校验位不正确')
		}
	} else {
		throw new Error('EAN-13 需要 12 或 13 位数字')
	}
	const first = digitAt(body, 0)
	const parity = LEFT_PARITY[first]
	const modules = []
	appendPattern(modules, '101')
	for (let i = 0; i < 6; i++) {
		const d = digitAt(body, i + 1)
		if (parity.charAt(i) == 'G') {
			appendPattern(modules, G_PATTERNS[d])
		} else {
			appendPattern(modules, L_PATTERNS[d])
		}
	}
	appendPattern(modules, '01010')
	for (let i = 7; i < 13; i++) {
		appendPattern(modules, R_PATTERNS[digitAt(body, i)])
	}
	appendPattern(modules, '101')
	return modules
}
