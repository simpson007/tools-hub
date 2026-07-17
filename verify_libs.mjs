import { Md5 } from 'ts-md5'
import { Converter } from 'opencc-js'
import QRCode from 'qrcode'
import jsQR from 'jsqr'

const out = {}
out.md5 = Md5.hashStr('hello')            // 5d41402abc4b2a76b9719d911017c592
const s2t = Converter({ from: 'cn', to: 'tw' })
out.s2t = s2t('汉字简体与繁体')            // 漢字簡體與繁體
out.qr = (await QRCode.toDataURL('https://example.com')).slice(0, 30)
out.jsqr_type = typeof jsQR
out.subtle = typeof globalThis.crypto?.subtle?.digest
console.log(JSON.stringify(out, null, 2))
