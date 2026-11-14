const ECC_L = 0
const ECC_M = 1
const ECC_Q = 2
const ECC_H = 3

const ECC_FORMAT_BITS = [1, 0, 3, 2]

const ECC_CW_PER_BLOCK = [
	[-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
	[-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
	[-1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
	[-1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30]
]

const ECC_BLOCKS = [
	[-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
	[-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
	[-1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
	[-1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81]
]

export function qrLevelIndex(level) {
	const u = level.toUpperCase()
	if (u == 'L') {
		return ECC_L
	}
	if (u == 'Q') {
		return ECC_Q
	}
	if (u == 'H') {
		return ECC_H
	}
	return ECC_M
}

function toUtf8Bytes(text) {
	const bytes = []
	for (let i = 0; i < text.length; i++) {
		let code = text.charCodeAt(i)
		if (code >= 0xD800 && code <= 0xDBFF && i + 1 < text.length) {
			const low = text.charCodeAt(i + 1)
			if (low >= 0xDC00 && low <= 0xDFFF) {
				code = 0x10000 + ((code - 0xD800) << 10) + (low - 0xDC00)
				i++
			}
		}
		if (code < 0x80) {
			bytes.push(code)
		} else if (code < 0x800) {
			bytes.push(0xC0 | (code >> 6))
			bytes.push(0x80 | (code & 0x3F))
		} else if (code < 0x10000) {
			bytes.push(0xE0 | (code >> 12))
			bytes.push(0x80 | ((code >> 6) & 0x3F))
			bytes.push(0x80 | (code & 0x3F))
		} else {
			bytes.push(0xF0 | (code >> 18))
			bytes.push(0x80 | ((code >> 12) & 0x3F))
			bytes.push(0x80 | ((code >> 6) & 0x3F))
			bytes.push(0x80 | (code & 0x3F))
		}
	}
	return bytes
}

function getNumRawDataModules(ver) {
	let result = (16 * ver + 128) * ver + 64
	if (ver >= 2) {
		const numAlign = Math.floor(ver / 7) + 2
		result -= (25 * numAlign - 10) * numAlign - 55
		if (ver >= 7) {
			result -= 36
		}
	}
	return result
}

function getNumDataCodewords(ver, ecl) {
	return Math.floor(getNumRawDataModules(ver) / 8) - ECC_CW_PER_BLOCK[ecl][ver] * ECC_BLOCKS[ecl][ver]
}

function rsMultiply(x, y) {
	if (x == 0 || y == 0) {
		return 0
	}
	let z = 0
	for (let i = 7; i >= 0; i--) {
		const high = (z >> 7) & 1
		z = (z << 1) ^ (high * 0x11D)
		z ^= ((y >> i) & 1) * x
	}
	return z & 0xFF
}

function rsDivisor(degree) {
	const result = []
	for (let i = 0; i < degree - 1; i++) {
		result.push(0)
	}
	result.push(1)
	let root = 1
	for (let i = 0; i < degree; i++) {
		for (let j = 0; j < result.length; j++) {
			result[j] = rsMultiply(result[j], root)
			if (j + 1 < result.length) {
				result[j] ^= result[j + 1]
			}
		}
		root = rsMultiply(root, 2)
	}
	return result
}

function rsRemainder(data, divisor) {
	const result = []
	for (let i = 0; i < divisor.length; i++) {
		result.push(0)
	}
	for (let i = 0; i < data.length; i++) {
		const first = result.shift()
		const factor = data[i] ^ (first != null ? first : 0)
		result.push(0)
		for (let j = 0; j < result.length; j++) {
			result[j] ^= rsMultiply(divisor[j], factor)
		}
	}
	return result
}

function appendBits(bits, value, len) {
	for (let i = len - 1; i >= 0; i--) {
		bits.push((value >> i) & 1)
	}
}

function getAlignmentPositions(ver) {
	if (ver == 1) {
		return []
	}
	const numAlign = Math.floor(ver / 7) + 2
	const step = Math.floor((ver * 8 + numAlign * 3 + 5) / (numAlign * 4 - 4)) * 2
	const size = ver * 4 + 17
	const result = [6]
	for (let pos = size - 7; result.length < numAlign; pos -= step) {
		result.splice(1, 0, pos)
	}
	return result
}

function setModule(modules, x, y, dark) {
	modules[y][x] = dark ? 1 : 0
}

function getModule(modules, x, y) {
	return modules[y][x] == 1
}

function fillFunction(modules, isFunc, x, y, dark) {
	modules[y][x] = dark ? 1 : 0
	isFunc[y][x] = true
}

function drawFinder(modules, isFunc, x, y) {
	for (let dy = -4; dy <= 4; dy++) {
		for (let dx = -4; dx <= 4; dx++) {
			const xx = x + dx
			const yy = y + dy
			if (xx < 0 || xx >= modules.length || yy < 0 || yy >= modules.length) {
				continue
			}
			const dist = Math.max(Math.abs(dx), Math.abs(dy))
			fillFunction(modules, isFunc, xx, yy, dist != 2 && dist != 4)
		}
	}
}

function drawAlignment(modules, isFunc, x, y) {
	for (let dy = -2; dy <= 2; dy++) {
		for (let dx = -2; dx <= 2; dx++) {
			fillFunction(modules, isFunc, x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) != 1)
		}
	}
}

function drawFunctionPatterns(modules, isFunc, ver) {
	const size = modules.length
	for (let i = 0; i < size; i++) {
		fillFunction(modules, isFunc, 6, i, i % 2 == 0)
		fillFunction(modules, isFunc, i, 6, i % 2 == 0)
	}
	drawFinder(modules, isFunc, 3, 3)
	drawFinder(modules, isFunc, size - 4, 3)
	drawFinder(modules, isFunc, 3, size - 4)
	const align = getAlignmentPositions(ver)
	for (let i = 0; i < align.length; i++) {
		for (let j = 0; j < align.length; j++) {
			if (!((i == 0 && j == 0) || (i == 0 && j == align.length - 1) || (i == align.length - 1 && j == 0))) {
				drawAlignment(modules, isFunc, align[i], align[j])
			}
		}
	}
	drawFormatBits(modules, isFunc, 0, 0)
	if (ver >= 7) {
		drawVersion(modules, isFunc, ver)
	}
}

function drawFormatBits(modules, isFunc, ecl, mask) {
	const size = modules.length
	const data = (ECC_FORMAT_BITS[ecl] << 3) | mask
	let rem = data
	for (let i = 0; i < 10; i++) {
		rem = (rem << 1) ^ ((rem >> 9) * 0x537)
	}
	const bits = ((data << 10) | rem) ^ 0x5412
	for (let i = 0; i <= 5; i++) {
		fillFunction(modules, isFunc, 8, i, ((bits >> i) & 1) != 0)
	}
	fillFunction(modules, isFunc, 8, 7, ((bits >> 6) & 1) != 0)
	fillFunction(modules, isFunc, 8, 8, ((bits >> 7) & 1) != 0)
	fillFunction(modules, isFunc, 7, 8, ((bits >> 8) & 1) != 0)
	for (let i = 9; i < 15; i++) {
		fillFunction(modules, isFunc, 14 - i, 8, ((bits >> i) & 1) != 0)
	}
	for (let i = 0; i < 8; i++) {
		fillFunction(modules, isFunc, size - 1 - i, 8, ((bits >> i) & 1) != 0)
	}
	for (let i = 8; i < 15; i++) {
		fillFunction(modules, isFunc, 8, size - 15 + i, ((bits >> i) & 1) != 0)
	}
	fillFunction(modules, isFunc, 8, size - 8, true)
}

function drawVersion(modules, isFunc, ver) {
	const size = modules.length
	let rem = ver
	for (let i = 0; i < 12; i++) {
		rem = (rem << 1) ^ ((rem >> 11) * 0x1F25)
	}
	const bits = (ver << 12) | rem
	for (let i = 0; i < 18; i++) {
		const bit = ((bits >> i) & 1) != 0
		const a = size - 11 + Math.floor(i / 3)
		const b = i % 3
		fillFunction(modules, isFunc, a, b, bit)
		fillFunction(modules, isFunc, b, a, bit)
	}
}

function applyMask(modules, isFunc, mask) {
	const size = modules.length
	for (let y = 0; y < size; y++) {
		for (let x = 0; x < size; x++) {
			if (isFunc[y][x]) {
				continue
			}
			let invert = false
			if (mask == 0) {
				invert = (x + y) % 2 == 0
			} else if (mask == 1) {
				invert = y % 2 == 0
			} else if (mask == 2) {
				invert = x % 3 == 0
			} else if (mask == 3) {
				invert = (x + y) % 3 == 0
			} else if (mask == 4) {
				invert = (Math.floor(x / 3) + Math.floor(y / 2)) % 2 == 0
			} else if (mask == 5) {
				invert = x * y % 2 + x * y % 3 == 0
			} else if (mask == 6) {
				invert = (x * y % 2 + x * y % 3) % 2 == 0
			} else {
				invert = ((x + y) % 2 + x * y % 3) % 2 == 0
			}
			if (invert) {
				modules[y][x] = modules[y][x] == 1 ? 0 : 1
			}
		}
	}
}

function penaltyScore(modules) {
	const size = modules.length
	let result = 0
	for (let y = 0; y < size; y++) {
		let runColor = false
		let runX = 0
		const runHistory = [0, 0, 0, 0, 0, 0, 0]
		for (let x = 0; x < size; x++) {
			if (getModule(modules, x, y) == runColor) {
				runX++
				if (runX == 5) {
					result += 3
				} else if (runX > 5) {
					result++
				}
			} else {
				addRun(runHistory, runX)
				if (!runColor) {
					if (runHistory[1] == 1 && runHistory[2] == 1 && runHistory[3] == 3 && runHistory[4] == 1 && runHistory[5] == 1) {
						const a = runHistory[0]
						const b = runHistory[6]
						if (a >= 4 || x >= size - 1) {
							if (a >= 4) {
								result += 40
							}
							if (b >= 4 || x == size - 1) {
								result += 40
							}
						}
					}
				}
				runColor = getModule(modules, x, y)
				runX = 1
			}
		}
		addRun(runHistory, runX)
		if (runHistory[1] == 1 && runHistory[2] == 1 && runHistory[3] == 3 && runHistory[4] == 1 && runHistory[5] == 1 && runHistory[0] >= 4) {
			result += 40
		}
	}
	for (let x = 0; x < size; x++) {
		let runColor = false
		let runY = 0
		const runHistory = [0, 0, 0, 0, 0, 0, 0]
		for (let y = 0; y < size; y++) {
			if (getModule(modules, x, y) == runColor) {
				runY++
				if (runY == 5) {
					result += 3
				} else if (runY > 5) {
					result++
				}
			} else {
				addRun(runHistory, runY)
				if (!runColor) {
					if (runHistory[1] == 1 && runHistory[2] == 1 && runHistory[3] == 3 && runHistory[4] == 1 && runHistory[5] == 1) {
						const a = runHistory[0]
						if (a >= 4) {
							result += 40
						}
						if (runHistory[6] >= 4 || y == size - 1) {
							result += 40
						}
					}
				}
				runColor = getModule(modules, x, y)
				runY = 1
			}
		}
		addRun(runHistory, runY)
		if (runHistory[1] == 1 && runHistory[2] == 1 && runHistory[3] == 3 && runHistory[4] == 1 && runHistory[5] == 1 && runHistory[0] >= 4) {
			result += 40
		}
	}
	for (let y = 0; y < size - 1; y++) {
		for (let x = 0; x < size - 1; x++) {
			const color = modules[y][x]
			if (color == modules[y][x + 1] && color == modules[y + 1][x] && color == modules[y + 1][x + 1]) {
				result += 3
			}
		}
	}
	let dark = 0
	for (let y = 0; y < size; y++) {
		for (let x = 0; x < size; x++) {
			if (modules[y][x] == 1) {
				dark++
			}
		}
	}
	const total = size * size
	const k = Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1
	result += k * 10
	return result
}

function addRun(history, run) {
	history[6] = history[5]
	history[5] = history[4]
	history[4] = history[3]
	history[3] = history[2]
	history[2] = history[1]
	history[1] = history[0]
	history[0] = run
}

function drawCodewords(modules, isFunc, data) {
	const size = modules.length
	let i = 0
	for (let right = size - 1; right >= 1; right -= 2) {
		if (right == 6) {
			right = 5
		}
		for (let vert = 0; vert < size; vert++) {
			for (let j = 0; j < 2; j++) {
				const x = right - j
				const upward = ((right + 1) & 2) == 0
				const y = upward ? size - 1 - vert : vert
				if (!isFunc[y][x] && i < data.length * 8) {
					const bit = ((data[Math.floor(i / 8)] >> (7 - (i % 8))) & 1) != 0
					setModule(modules, x, y, bit)
					i++
				}
			}
		}
	}
}

function addEccAndInterleave(ver, ecl, data) {
	const numBlocks = ECC_BLOCKS[ecl][ver]
	const blockEccLen = ECC_CW_PER_BLOCK[ecl][ver]
	const rawCodewords = Math.floor(getNumRawDataModules(ver) / 8)
	const numShortBlocks = numBlocks - rawCodewords % numBlocks
	const shortBlockLen = Math.floor(rawCodewords / numBlocks)
	const blocks = []
	const rs = rsDivisor(blockEccLen)
	let k = 0
	for (let i = 0; i < numBlocks; i++) {
		const dat = data.slice(k, k + shortBlockLen - blockEccLen + (i < numShortBlocks ? 0 : 1))
		k += dat.length
		const ecc = rsRemainder(dat, rs)
		if (i < numShortBlocks) {
			dat.push(0)
		}
		blocks.push(dat.concat(ecc))
	}
	const result = []
	for (let i = 0; i < blocks[0].length; i++) {
		for (let j = 0; j < blocks.length; j++) {
			if (i != shortBlockLen - blockEccLen || j >= numShortBlocks) {
				result.push(blocks[j][i])
			}
		}
	}
	return result
}

function encodeSegments(dataBits, ecl) {
	let version = 1
	let found = false
	for (let v = 1; v <= 40; v++) {
		const cap = getNumDataCodewords(v, ecl) * 8
		const lenBits = v <= 9 ? 8 : 16
		if (4 + lenBits + dataBits.length <= cap) {
			version = v
			found = true
			break
		}
	}
	if (!found) {
		throw new Error('内容过长，超出 QR 容量')
	}
	const bits = []
	appendBits(bits, 0x4, 4)
	appendBits(bits, Math.floor(dataBits.length / 8), version <= 9 ? 8 : 16)
	for (let i = 0; i < dataBits.length; i++) {
		bits.push(dataBits[i])
	}
	const dataCap = getNumDataCodewords(version, ecl) * 8
	appendBits(bits, 0, Math.min(4, dataCap - bits.length))
	appendBits(bits, 0, (8 - bits.length % 8) % 8)
	for (let pad = 0xEC; bits.length < dataCap; pad ^= 0xEC ^ 0x11) {
		appendBits(bits, pad, 8)
	}
	const dataCodewords = []
	for (let i = 0; i < bits.length; i += 8) {
		let b = 0
		for (let j = 0; j < 8; j++) {
			b = (b << 1) | bits[i + j]
		}
		dataCodewords.push(b)
	}
	const allBits = addEccAndInterleave(version, ecl, dataCodewords)
	const size = version * 4 + 17
	const modules = []
	const isFunc = []
	for (let y = 0; y < size; y++) {
		const row = []
		const frow = []
		for (let x = 0; x < size; x++) {
			row.push(0)
			frow.push(false)
		}
		modules.push(row)
		isFunc.push(frow)
	}
	drawFunctionPatterns(modules, isFunc, version)
	drawCodewords(modules, isFunc, allBits)
	let minPenalty = 1 << 30
	let mask = 0
	for (let i = 0; i < 8; i++) {
		applyMask(modules, isFunc, i)
		drawFormatBits(modules, isFunc, ecl, i)
		const penalty = penaltyScore(modules)
		if (penalty < minPenalty) {
			minPenalty = penalty
			mask = i
		}
		applyMask(modules, isFunc, i)
	}
	applyMask(modules, isFunc, mask)
	drawFormatBits(modules, isFunc, ecl, mask)
	return modules
}

export function encodeQrMatrix(content, level) {
	const bytes = toUtf8Bytes(content)
	const dataBits = []
	for (let i = 0; i < bytes.length; i++) {
		appendBits(dataBits, bytes[i], 8)
	}
	return encodeSegments(dataBits, qrLevelIndex(level))
}
