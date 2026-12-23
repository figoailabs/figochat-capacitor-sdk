import Capacitor
import FigoChat
import Foundation

/// Bridges the FigoChat iOS SDK to JavaScript as `FigoChat`.
@objc(FigoChatPlugin)
public class FigoChatPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "FigoChatPlugin"
    public let jsName = "FigoChat"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "initialize", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "open", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getThreadId", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setCustomerDetails", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getCustomerDetails", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "resetConversation", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "logout", returnType: CAPPluginReturnPromise),
    ]

    private var listenerToken: FigoChatListenerToken?

    override public func load() {
        listenerToken = FigoChat.addListener(
            onMessageSent: { [weak self] text in self?.notifyListeners("messageSent", data: ["text": text]) },
            onMessageReceived: { [weak self] text in self?.notifyListeners("messageReceived", data: ["text": text]) }
        )
    }

    deinit {
        if let token = listenerToken { FigoChat.removeListener(token) }
    }

    @objc func initialize(_ call: CAPPluginCall) {
        let baseURL = call.getString("baseUrl").flatMap(URL.init(string:)) ?? FigoChatConfig.defaultBaseURL
        do {
            try FigoChat.initialize(
                apiKey: call.getString("apiKey") ?? "",
                fullName: call.getString("fullName") ?? "",
                emailAddress: call.getString("emailAddress") ?? "",
                mobilePhone: call.getString("mobilePhone") ?? "",
                assistantId: call.getString("assistantId") ?? "",
                primaryColor: call.getString("primaryColor") ?? "",
                baseURL: baseURL,
                firstCustomerMessage: call.getString("firstCustomerMessage"),
                threadId: call.getString("threadId"),
                maxFiles: call.getInt("maxFiles") ?? 5,
                maxFileSizeMB: call.getInt("maxFileSizeMB") ?? 10,
                autoSendVoice: call.getBool("autoSendVoice") ?? true,
                timeout: (call.getDouble("timeout") ?? 120_000) / 1000,
                askForDetails: call.getBool("askForDetails") ?? true,
                defaultCountry: call.getString("defaultCountry")
            )
            call.resolve()
        } catch let error as FigoChatError {
            call.reject(error.message, error.code)
        } catch {
            call.reject(error.localizedDescription, "UNKNOWN")
        }
    }

    @objc func open(_ call: CAPPluginCall) {
        guard FigoChat.isInitialized else {
            call.reject("FigoChat is not initialized. Call FigoChat.initialize(...) first.", "NOT_INITIALIZED")
            return
        }
        Task { @MainActor [weak self] in
            guard let presenter = self?.bridge?.viewController else {
                call.reject("No view controller to present the chat from.", "UNAVAILABLE")
                return
            }
            FigoChat.present(from: presenter)
            call.resolve()
        }
    }

    @objc func getThreadId(_ call: CAPPluginCall) {
        if let threadId = FigoChat.threadId {
            call.resolve(["threadId": threadId])
        } else {
            call.resolve(["threadId": NSNull()])
        }
    }

    @objc func setCustomerDetails(_ call: CAPPluginCall) {
        guard FigoChat.isInitialized else {
            call.reject("FigoChat is not initialized. Call FigoChat.initialize(...) first.", "NOT_INITIALIZED")
            return
        }
        FigoChat.setCustomerDetails(
            fullName: call.getString("fullName"),
            emailAddress: call.getString("emailAddress"),
            mobilePhone: call.getString("mobilePhone")
        )
        call.resolve()
    }

    @objc func getCustomerDetails(_ call: CAPPluginCall) {
        let d = FigoChat.customerDetails
        call.resolve(["fullName": d.fullName, "emailAddress": d.emailAddress, "mobilePhone": d.mobilePhone])
    }

    @objc func resetConversation(_ call: CAPPluginCall) {
        FigoChat.resetConversation()
        call.resolve()
    }

    @objc func logout(_ call: CAPPluginCall) {
        FigoChat.logout()
        call.resolve()
    }
}
