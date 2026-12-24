// A second pair of ears: Apple's own classifier of 300 everyday sounds says what it hears, on this Mac, offline.
//   swiftc -O tools/listen.swift -o work/listen      once
//   work/listen a.wav ... ["-want=crowd,babble"]     prints how sure it is of each thing, in per cent, averaged over the file
import Foundation
import SoundAnalysis
class Ob: NSObject, SNResultsObserving {
  var sum: [String: Double] = [:]; var n = 0.0
  func request(_ r: SNRequest, didProduce res: SNResult) { guard let c = res as? SNClassificationResult else { return }; n += 1; for k in c.classifications { sum[k.identifier, default: 0] += k.confidence } }
  func request(_ r: SNRequest, didFailWithError e: Error) { print("failed", e) }
  func requestDidComplete(_ r: SNRequest) {}
}
let args = CommandLine.arguments.dropFirst(), want = (args.first { $0.hasPrefix("-want=") } ?? "").replacingOccurrences(of: "-want=", with: "").split(separator: ",").map(String.init)
for f in args where !f.hasPrefix("-") {
  do {
    let a = try SNAudioFileAnalyzer(url: URL(fileURLWithPath: f)), q = try SNClassifySoundRequest(classifierIdentifier: .version1), o = Ob(); q.overlapFactor = 0.5; try a.add(q, withObserver: o); a.analyze()
    let pct = { (k: String) in Int((o.sum[k] ?? 0) / max(1, o.n) * 100) }, top = o.sum.sorted { $0.value > $1.value }.prefix(want.isEmpty ? 9 : 6).map { "\($0.key) \(pct($0.key))" }.joined(separator: ", ")
    print((f as NSString).lastPathComponent.replacingOccurrences(of: ".wav", with: ""), want.isEmpty ? "" : "[" + want.map { "\($0) \(pct($0))" }.joined(separator: ", ") + "]", top)
  } catch { print(f, error) }
}
