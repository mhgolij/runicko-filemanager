export async function makeZip(entries) {
  const encoder = new TextEncoder()
  const local = []
  const central = []
  let offset = 0
  let centralSize = 0

  for (const [path, blob] of entries) {
    const name = encoder.encode(path)
    const bytes = blob ? new Uint8Array(await blob.arrayBuffer()) : new Uint8Array()
    let crc = 0xffffffff
    for (const byte of bytes) {
      crc ^= byte
      for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1))
    }
    crc ^= 0xffffffff

    const header = new DataView(new ArrayBuffer(30))
    header.setUint32(0, 0x04034b50, true)
    header.setUint16(4, 20, true)
    header.setUint16(6, 0x0800, true)
    header.setUint16(12, 0x0021, true)
    header.setUint32(14, crc, true)
    header.setUint32(18, bytes.length, true)
    header.setUint32(22, bytes.length, true)
    header.setUint16(26, name.length, true)
    local.push(header.buffer, name, bytes)

    const record = new DataView(new ArrayBuffer(46))
    record.setUint32(0, 0x02014b50, true)
    record.setUint16(4, 20, true)
    new Uint8Array(record.buffer, 6, 24).set(new Uint8Array(header.buffer, 4, 24))
    record.setUint32(38, blob ? 0 : 0x10, true)
    record.setUint32(42, offset, true)
    central.push(record.buffer, name)
    offset += 30 + name.length + bytes.length
    centralSize += 46 + name.length
  }

  const end = new DataView(new ArrayBuffer(22))
  end.setUint32(0, 0x06054b50, true)
  end.setUint16(8, entries.length, true)
  end.setUint16(10, entries.length, true)
  end.setUint32(12, centralSize, true)
  end.setUint32(16, offset, true)
  return new Blob([...local, ...central, end.buffer], { type: 'application/zip' })
}
