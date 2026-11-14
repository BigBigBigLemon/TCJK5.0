const L_PATTERNS = [
	'0001101', '0011001', '0010011', '0111101', '0100011',
	'0110001', '0101111', '0111011', '0110111', '0001011'
]

const R_PATTERNS = [
	'1110010', '1100110', '1101100', '1000010', '1011100',
	'1001110', '1010000', '1000100', '1001000', '1110100'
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
			throw new Error('EAN-8 仅支持数字')
		}
	}
	return out
}

function ean8CheckDigit(d7) {
	let sum = 0
	for (let i = 0; i < 7; i++) {
		sum += digitAt(d7, i) * (i % 2 == 0 ? 3 : 1)
	}
	return (10 - (sum % 10)) % 10
}

export function encodeEan8Modules(content) {
	const digits = onlyDigits(content)
	let body = digits
	if (digits.length == 7) {
		body = digits + String(ean8CheckDigit(digits))
	} else if (digits.length == 8) {
		const expect = ean8CheckDigit(digits.substring(0, 7))
		if (digitAt(digits, 7) != expect) {
			throw new Error('EAN-8 校验位不正确')
		}
	} else {
		throw new Error('EAN-8 需要 7 或 8 位数字')
	}
	const modules = []
	appendPattern(modules, '101')
	for (let i = 0; i < 4; i++) {
		appendPattern(modules, L_PATTERNS[digitAt(body, i)])
	}
	appendPattern(modules, '01010')
	for (let i = 4; i < 8; i++) {
		appendPattern(modules, R_PATTERNS[digitAt(body, i)])
	}
	appendPattern(modules, '101')
	return modules
}
