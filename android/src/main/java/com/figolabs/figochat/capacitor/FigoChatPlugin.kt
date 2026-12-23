package com.figolabs.figochat.capacitor

import com.figolabs.figochat.FigoChat
import com.figolabs.figochat.FigoChatException
import com.figolabs.figochat.FigoChatListener
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin

/** Bridges the FigoChat Android SDK to JavaScript as `FigoChat`. */
@CapacitorPlugin(name = "FigoChat")
class FigoChatPlugin : Plugin() {

    private val listener = object : FigoChatListener {
        override fun onMessageSent(text: String) {
            notifyListeners("messageSent", JSObject().put("text", text))
        }

        override fun onMessageReceived(text: String) {
            notifyListeners("messageReceived", JSObject().put("text", text))
        }
    }

    override fun load() {
        FigoChat.addListener(listener)
    }

    override fun handleOnDestroy() {
        FigoChat.removeListener(listener)
    }

    @PluginMethod
    fun initialize(call: PluginCall) {
        try {
            FigoChat.initialize(
                apiKey = call.getString("apiKey") ?: "",
                fullName = call.getString("fullName") ?: "",
                emailAddress = call.getString("emailAddress") ?: "",
                mobilePhone = call.getString("mobilePhone") ?: "",
                assistantId = call.getString("assistantId") ?: "",
                primaryColor = call.getString("primaryColor") ?: "",
                baseUrl = call.getString("baseUrl") ?: "https://api.figolabs.ai",
                firstCustomerMessage = call.getString("firstCustomerMessage"),
                threadId = call.getString("threadId"),
                maxFiles = call.getInt("maxFiles") ?: 5,
                maxFileSizeMB = call.getInt("maxFileSizeMB") ?: 10,
                autoSendVoice = call.getBoolean("autoSendVoice") ?: true,
                timeoutMillis = call.getDouble("timeout")?.toLong() ?: 120_000L,
                askForDetails = call.getBoolean("askForDetails") ?: true,
                defaultCountry = call.getString("defaultCountry"),
            )
            call.resolve()
        } catch (e: FigoChatException) {
            call.reject(e.message, e.code)
        } catch (e: Exception) {
            call.reject(e.message, "UNKNOWN")
        }
    }

    @PluginMethod
    fun open(call: PluginCall) {
        if (!FigoChat.isInitialized) {
            call.reject("FigoChat is not initialized. Call FigoChat.initialize(...) first.", "NOT_INITIALIZED")
            return
        }
        val activity = activity
        if (activity == null) {
            call.reject("No activity to open the chat from.", "UNAVAILABLE")
            return
        }
        activity.runOnUiThread {
            try {
                FigoChat.open(activity)
                call.resolve()
            } catch (e: FigoChatException) {
                call.reject(e.message, e.code)
            }
        }
    }

    @PluginMethod
    fun getThreadId(call: PluginCall) {
        val result = JSObject()
        result.put("threadId", FigoChat.threadId ?: org.json.JSONObject.NULL)
        call.resolve(result)
    }

    @PluginMethod
    fun setCustomerDetails(call: PluginCall) {
        if (!FigoChat.isInitialized) {
            call.reject("FigoChat is not initialized. Call FigoChat.initialize(...) first.", "NOT_INITIALIZED")
            return
        }
        FigoChat.setCustomerDetails(
            fullName = call.getString("fullName"),
            emailAddress = call.getString("emailAddress"),
            mobilePhone = call.getString("mobilePhone"),
        )
        call.resolve()
    }

    @PluginMethod
    fun getCustomerDetails(call: PluginCall) {
        val d = FigoChat.customerDetails
        call.resolve(
            JSObject().put("fullName", d.fullName).put("emailAddress", d.emailAddress).put("mobilePhone", d.mobilePhone),
        )
    }

    @PluginMethod
    fun resetConversation(call: PluginCall) {
        FigoChat.resetConversation()
        call.resolve()
    }

    @PluginMethod
    fun logout(call: PluginCall) {
        FigoChat.logout()
        call.resolve()
    }
}
