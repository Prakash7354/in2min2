// Takes the see-through off a logo whose "transparent" grey-and-white
// checkerboard was baked into a JPEG (owner's new logo, 30 Nov 2026), so it
// sits on any colour. The checkerboard is grey (no colour); the logo is navy,
// teal, orange and gold (colour). So how solid a pixel is follows how
// colourful it is compared with the most colourful pixel next to it; edges
// then take that neighbour's colour, so there is no grey halo.
//   swift scripts/art/checker-to-alpha.swift images/in2min2-events-landscape-logo.jpeg public/brand/logo.png 960
// Then, for the navy top bar:
//   swift scripts/art/dark-to-light.swift public/brand/logo.png public/brand/logo-light.png
import Foundation
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers

let args = CommandLine.arguments
guard args.count >= 4, let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: args[1]) as CFURL, nil),
      let img = CGImageSourceCreateImageAtIndex(src, 0, nil), let outW = Int(args[3]) else { print("usage: in.jpg out.png width"); exit(1) }
let w = img.width, h = img.height, R = 3
var px = [UInt8](repeating: 0, count: w * h * 4)
let cs = CGColorSpaceCreateDeviceRGB()
let ctx = CGContext(data: &px, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w * 4, space: cs, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
ctx.draw(img, in: CGRect(x: 0, y: 0, width: w, height: h))

var sat = [Int](repeating: 0, count: w * h)
for p in 0..<(w * h) { let i = p * 4; sat[p] = Int(max(px[i], px[i + 1], px[i + 2])) - Int(min(px[i], px[i + 1], px[i + 2])) }

// The most colourful pixel within R, across then down.
var bestH = [Int](repeating: 0, count: w * h)
for y in 0..<h { for x in 0..<w {
  var b = y * w + x
  for dx in max(0, x - R)...min(w - 1, x + R) { let q = y * w + dx; if sat[q] > sat[b] { b = q } }
  bestH[y * w + x] = b
}}
var best = [Int](repeating: 0, count: w * h)
for y in 0..<h { for x in 0..<w {
  var b = bestH[y * w + x]
  for dy in max(0, y - R)...min(h - 1, y + R) { let q = bestH[dy * w + x]; if sat[q] > sat[b] { b = q } }
  best[y * w + x] = b
}}

var out = [UInt8](repeating: 0, count: w * h * 4)
var minX = w, minY = h, maxX = 0, maxY = 0
for p in 0..<(w * h) {
  let s = Double(sat[p]), sm = max(Double(sat[best[p]]), 45)
  var a = (s - 9) / (sm - 9)
  a = a < 0.06 ? 0 : min(1, a > 0.92 ? 1 : a)
  if a == 0 { continue }
  let from = (a >= 1 ? p : best[p]) * 4, o = p * 4
  out[o] = UInt8(Double(px[from]) * a); out[o + 1] = UInt8(Double(px[from + 1]) * a); out[o + 2] = UInt8(Double(px[from + 2]) * a); out[o + 3] = UInt8(a * 255)
  if a > 0.3 { let x = p % w, y = p / w; minX = min(minX, x); maxX = max(maxX, x); minY = min(minY, y); maxY = max(maxY, y) }
}
let full = CGContext(data: &out, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w * 4, space: cs, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!.makeImage()!
let pad = 6
let crop = full.cropping(to: CGRect(x: max(0, minX - pad), y: max(0, minY - pad), width: min(w, maxX + pad) - max(0, minX - pad) + 1, height: min(h, maxY + pad) - max(0, minY - pad) + 1))!
let outH = Int((Double(outW) * Double(crop.height) / Double(crop.width)).rounded())
let dst = CGContext(data: nil, width: outW, height: outH, bitsPerComponent: 8, bytesPerRow: 0, space: cs, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
dst.interpolationQuality = .high
dst.draw(crop, in: CGRect(x: 0, y: 0, width: outW, height: outH))
let dest = CGImageDestinationCreateWithURL(URL(fileURLWithPath: args[2]) as CFURL, UTType.png.identifier as CFString, 1, nil)!
CGImageDestinationAddImage(dest, dst.makeImage()!, nil)
CGImageDestinationFinalize(dest)
print("wrote \(args[2]) \(outW)x\(outH)")
