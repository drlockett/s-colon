import AppKit
import Foundation

enum ResolutionFailure: Error, CustomStringConvertible {
    case invalid(String)
    var description: String {
        switch self { case .invalid(let message): return message }
    }
}

func resolveS(_ input: String) throws -> String {
    guard input.hasPrefix("s:") else { throw ResolutionFailure.invalid("Expected the exact lowercase s: prefix.") }
    guard input.count > 2 else { throw ResolutionFailure.invalid("The s: destination is empty.") }
    guard input.unicodeScalars.allSatisfy({ !$0.properties.isWhitespace && !CharacterSet.controlCharacters.contains($0) }) else {
        throw ResolutionFailure.invalid("Raw whitespace and control characters are not allowed.")
    }
    guard !input.contains("\\") else { throw ResolutionFailure.invalid("Backslashes are not allowed.") }

    let destination = String(input.dropFirst(2))
    guard !destination.hasPrefix("/") else { throw ResolutionFailure.invalid("A host is required before the path.") }
    let authority = String(destination.prefix { !"/?#".contains($0) })
    guard !authority.isEmpty, !authority.hasPrefix("//") else { throw ResolutionFailure.invalid("A host is required.") }
    let nestedScheme = destination.range(
        of: #"^[A-Za-z][A-Za-z0-9+.-]*://"#,
        options: .regularExpression
    ) != nil
    guard !nestedScheme, !authority.hasSuffix(":") else {
        throw ResolutionFailure.invalid("Nested or alternate schemes are not allowed.")
    }
    guard !authority.contains("@"), !authority.contains("%") else {
        throw ResolutionFailure.invalid("Credentials and encoded authority characters are not allowed.")
    }

    var index = input.startIndex
    while index < input.endIndex {
        if input[index] == "%" {
            let first = input.index(after: index)
            guard first < input.endIndex else { throw ResolutionFailure.invalid("Malformed percent escape.") }
            let second = input.index(after: first)
            guard second < input.endIndex,
                  input[first].isHexDigit, input[second].isHexDigit else {
                throw ResolutionFailure.invalid("Malformed percent escape.")
            }
            index = input.index(after: second)
        } else {
            index = input.index(after: index)
        }
    }

    let output = "https://" + destination
    guard let components = URLComponents(string: output),
          components.scheme == "https", components.host != nil,
          components.user == nil, components.password == nil,
          let url = components.url else {
        throw ResolutionFailure.invalid("The destination is not a valid HTTPS URL.")
    }
    guard let canonicalHost = url.host else {
        throw ResolutionFailure.invalid("A host is required.")
    }
    if !canonicalHost.contains(":") {
        let host = canonicalHost.hasSuffix(".") ? String(canonicalHost.dropLast()) : canonicalHost
        guard host.count <= 253 else { throw ResolutionFailure.invalid("The host is too long.") }
        for label in host.split(separator: ".", omittingEmptySubsequences: false) {
            let valid = !label.isEmpty && label.count <= 63 &&
                label.range(of: #"^[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$"#, options: .regularExpression) != nil
            guard valid else { throw ResolutionFailure.invalid("The host contains an invalid label.") }
        }
    }
    return output
}

final class AppDelegate: NSObject, NSApplicationDelegate {
    func applicationWillFinishLaunching(_ notification: Notification) {
        NSAppleEventManager.shared().setEventHandler(
            self,
            andSelector: #selector(handleURL(event:reply:)),
            forEventClass: AEEventClass(kInternetEventClass),
            andEventID: AEEventID(kAEGetURL)
        )
    }

    @objc func handleURL(event: NSAppleEventDescriptor, reply: NSAppleEventDescriptor) {
        guard let input = event.paramDescriptor(forKeyword: keyDirectObject)?.stringValue else {
            showError("No s: URI was supplied.")
            return
        }
        do {
            let resolved = try resolveS(input)
            guard let url = URL(string: resolved) else { throw ResolutionFailure.invalid("Invalid output URL.") }
            NSWorkspace.shared.open(url)
            NSApp.terminate(nil)
        } catch {
            showError(String(describing: error))
        }
    }

    private func showError(_ message: String) {
        let alert = NSAlert()
        alert.messageText = "s: destination rejected"
        alert.informativeText = message
        alert.alertStyle = .warning
        alert.runModal()
        NSApp.terminate(nil)
    }
}

if CommandLine.arguments.count >= 3 && CommandLine.arguments[1] == "--resolve" {
    do {
        print(try resolveS(CommandLine.arguments[2]))
        exit(0)
    } catch {
        fputs("s: \(error)\n", stderr)
        exit(1)
    }
}

let app = NSApplication.shared
let delegate = AppDelegate()
app.delegate = delegate
app.setActivationPolicy(.accessory)
app.run()
