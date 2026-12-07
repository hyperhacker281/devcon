import Foundation

/// Portfolio placeholder: safe defaults only.
///
/// No original configuration or credentials are included. For a private build,
/// implement these methods with your own Keychain service and error handling,
/// or keep this safe placeholder (saved-password/biometric login is disabled).
enum Secrets {
    static func biometry() -> String { "unavailable" }

    /// Always false: no saved connection password is available by default.
    static func has(_ peerId: String) -> Bool { false }

    /// Safe no-op: there is no saved connection password to delete.
    static func delete(_ peerId: String) {}

    /// Deliberately unavailable in the public template.
    static func save(_ password: String, for peerId: String) throws {
        throw ShellError("Secure storage is not configured", "Create a private Keychain implementation before saving a connection password.")
    }

    /// Deliberately unavailable in the public template.
    static func read(_ peerId: String, reason: String) async throws -> String {
        throw ShellError("Secure storage is not configured", "Create a private Keychain implementation before reading a connection password.")
    }
}
