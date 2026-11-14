const CRC_TABLE = []
;(function () {
	for (let n = 0; n < 256; n++) {
		let c = n
		for (let k = 0; k < 8; k++) {
			if ((c & 1) != 0) {
				c = 0xedb88320 ^ (c >>> 1)
			} else {
				c = c >>> 1
			}
		}
		CRC_TABLE.push(c >>> 0)
	}
})()

function byteAt(bytes, index) {
	const n = bytes[index]
	if (n == null) {
		return 0
	}
	return n & 0xff
}

function crc32(bytes, start, end) {
	let c = 0xffffffff
	for (let i = start; i < end; i++) {
		c = CRC_TABLE[(c ^ byteAt(bytes, i)) & 0xff] ^ (c >>> 8)
	}
	return (c ^ 0xffffffff) >>> 0
}

function adler32(data) {
	let a = 1
	let b = 0
	for (let i = 0; i < data.length; i++) {
		a += byteAt(data, i)
		b += a
		if ((i & 0xfff) == 0xfff) {
			a %= 65521
			b %= 65521
		}
	}
	a %= 65521
	b %= 65521
	return ((b << 16) | a) >>> 0
}

function allocBytes(length) {
	const out = []
	for (let i = 0; i < length; i++) {
		out.push(0)
	}
	return out
}

function writeUint32(target, offset, value) {
	target[offset] = (value >>> 24) & 0xff
	target[offset + 1] = (value >>> 16) & 0xff
	target[offset + 2] = (value >>> 8) & 0xff
	target[offset + 3] = value & 0xff
}

function copyRange(src, start, end, dst, dstOffset) {
	let o = dstOffset
	for (let i = start; i < end; i++) {
		dst[o] = byteAt(src, i)
		o++
	}
}

function zlibStore(raw) {
	const blocks = Math.ceil(raw.length / 65535) || 1
	const out = allocBytes(2 + blocks * 5 + raw.length + 4)
	out[0] = 0x78
	out[1] = 0x01
	let o = 2
	let offset = 0
	while (offset < raw.length || offset == 0 && raw.length == 0) {
		const remaining = raw.length - offset
		const len = remaining > 65535 ? 65535 : remaining
		const final = offset + len >= raw.length ? 1 : 0
		out[o] = final
		out[o + 1] = len & 0xff
		out[o + 2] = (len >> 8) & 0xff
		const nlen = (~len) & 0xffff
		out[o + 3] = nlen & 0xff
		out[o + 4] = (nlen >> 8) & 0xff
		o += 5
		if (len > 0) {
			copyRange(raw, offset, offset + len, out, o)
			o += len
		}
		offset += len
		if (raw.length == 0) {
			break
		}
	}
	writeUint32(out, o, adler32(raw))
	const sliced = []
	for (let i = 0; i < o + 4; i++) {
		sliced.push(out[i])
	}
	return sliced
}

function writeChunk(chunks, type, data) {
	const chunk = allocBytes(8 + data.length + 4)
	writeUint32(chunk, 0, data.length)
	chunk[4] = type.charCodeAt(0)
	chunk[5] = type.charCodeAt(1)
	chunk[6] = type.charCodeAt(2)
	chunk[7] = type.charCodeAt(3)
	copyRange(data, 0, data.length, chunk, 8)
	writeUint32(chunk, 8 + data.length, crc32(chunk, 4, 8 + data.length))
	chunks.push(chunk)
}

function bytesToBase64Js(bytes) {
	const table = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
	let out = ''
	const len = bytes.length
	for (let i = 0; i < len; i += 3) {
		const a = byteAt(bytes, i)
		const b = i + 1 < len ? byteAt(bytes, i + 1) : 0
		const c = i + 2 < len ? byteAt(bytes, i + 2) : 0
		out += table[a >> 2]
		out += table[((a & 3) << 4) | (b >> 4)]
		out += i + 1 < len ? table[((b & 15) << 2) | (c >> 6)] : '='
		out += i + 2 < len ? table[c & 63] : '='
	}
	return out
}

export function encodePngBase64(width, height, rgba) {
	const raw = allocBytes((width * 4 + 1) * height)
	for (let y = 0; y < height; y++) {
		const rowStart = y * (width * 4 + 1)
		raw[rowStart] = 0
		const srcStart = y * width * 4
		copyRange(rgba, srcStart, srcStart + width * 4, raw, rowStart + 1)
	}
	const ihdr = allocBytes(13)
	writeUint32(ihdr, 0, width)
	writeUint32(ihdr, 4, height)
	ihdr[8] = 8
	ihdr[9] = 6
	ihdr[10] = 0
	ihdr[11] = 0
	ihdr[12] = 0
	const chunks = []
	chunks.push([137, 80, 78, 71, 13, 10, 26, 10])
	writeChunk(chunks, 'IHDR', ihdr)
	writeChunk(chunks, 'IDAT', zlibStore(raw))
	writeChunk(chunks, 'IEND', [])
	const png = []
	for (let i = 0; i < chunks.length; i++) {
		const part = chunks[i]
		for (let n = 0; n < part.length; n++) {
			png.push(byteAt(part, n))
		}
	}
	return bytesToBase64Js(png)
}
