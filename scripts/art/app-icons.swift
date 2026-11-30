// Makes every app icon from the owner's icon picture (30 Nov 2026,
// images/in2min2-event-celebrate-icon-favicon.jpeg: the ticket with the 2 and
// two people celebrating). The picture is already a full square, so it is
// only resized. The "maskable" one (Android may crop it to a circle or
// rounded square) is the picture at 70% on its own background colour.
//   swift scripts/art/app-icons.swift images/in2min2-event-celebrate-icon-favicon.jpeg
// Writes app/icon.png (512, browser tab), app/apple-icon.png (180) and
// public/pwa/ (icon-192, icon-512, icon-maskable-512, apple-touch-180) plus
// public/brand/icon-512.png. If you change a file's name or look, also change
// public/app.webmanifest, app/new/layout.tsx and public/sw.js (icon-192).
import Foundation
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers

let args = CommandLine.arguments
guard args.count >= 2, let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: args[1]) as CFURL, nil),
      let img = CGImageSourceCreateImageAtIndex(src, 0, nil) else { print("usage: icon.jpg"); exit(1) }
let cs = CGColorSpaceCreateDeviceRGB()

// The picture's own background colour, from a patch in the top-left corner.
var corner = [UInt8](repeating: 0, count: 4)
let one = CGContext(data: &corner, width: 1, height: 1, bitsPerComponent: 8, bytesPerRow: 4, space: cs, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
one.interpolationQuality = .high
one.draw(img.cropping(to: CGRect(x: 0, y: 0, width: 40, height: 40))!, in: CGRect(x: 0, y: 0, width: 1, height: 1))
// In the same colour space as the drawing, or the fill comes out lighter.
let bg = CGColor(colorSpace: cs, components: [Double(corner[0]) / 255, Double(corner[1]) / 255, Double(corner[2]) / 255, 1])!

func write(_ size: Int, scale: Double, to path: String) {
  let ctx = CGContext(data: nil, width: size, height: size, bitsPerComponent: 8, bytesPerRow: 0, space: cs, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
  ctx.setFillColor(bg); ctx.fill(CGRect(x: 0, y: 0, width: size, height: size))
  ctx.interpolationQuality = .high
  let s = Double(size) * scale, o = (Double(size) - s) / 2
  ctx.draw(img, in: CGRect(x: o, y: o, width: s, height: s))
  let dest = CGImageDestinationCreateWithURL(URL(fileURLWithPath: path) as CFURL, UTType.png.identifier as CFString, 1, nil)!
  CGImageDestinationAddImage(dest, ctx.makeImage()!, nil)
  CGImageDestinationFinalize(dest)
  print("wrote \(path)")
}
write(512, scale: 1, to: "app/icon.png")
write(180, scale: 1, to: "app/apple-icon.png")
write(512, scale: 1, to: "public/pwa/icon-512.png")
write(192, scale: 1, to: "public/pwa/icon-192.png")
write(180, scale: 1, to: "public/pwa/apple-touch-180.png")
write(512, scale: 0.7, to: "public/pwa/icon-maskable-512.png")
write(512, scale: 1, to: "public/brand/icon-512.png")
