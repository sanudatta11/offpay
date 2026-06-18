package com.offpay.app.domain

import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

object UssdSessionManager {
    private var activeEngine: UssdEngine? = null
    private var reportCallback: (suspend (String, String, String?) -> Unit)? = null
    private var currentCarrier: String = "Airtel"
    private var currentDeviceId: String = "android-unknown"
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)

    private val _sessionState = MutableStateFlow<SessionState>(SessionState.Idle)
    val sessionState: StateFlow<SessionState> = _sessionState

    sealed class SessionState {
        object Idle : SessionState()
        data class Running(val stepDescription: String) : SessionState()
        object Success : SessionState()
        data class Error(val errorMsg: String) : SessionState()
    }

    fun setReportCallback(callback: suspend (String, String, String?) -> Unit) {
        reportCallback = callback
    }

    fun setDeviceInfo(deviceId: String, carrier: String) {
        currentDeviceId = deviceId
        currentCarrier = carrier
    }

    fun startSession(vpa: String, amount: Double, note: String, pin: String) {
        activeEngine = UssdEngine(vpa, amount, note, pin)
        _sessionState.value = SessionState.Running("Dialing *99# operator channel...")
    }

    fun processScreenText(screenText: String): UssdAction {
        val engine = activeEngine ?: return UssdAction.Wait
        val action = engine.getNextAction(screenText)

        when (action) {
            is UssdAction.CloseSession -> {
                _sessionState.value = SessionState.Success
                activeEngine = null
            }
            is UssdAction.Error -> {
                _sessionState.value = SessionState.Error(action.message)
                activeEngine = null
                scope.launch {
                    reportCallback?.invoke(
                        "ussd_error",
                        "carrier_text:$currentCarrier",
                        screenText.take(500)
                    )
                }
            }
            is UssdAction.SendResponse -> {
                _sessionState.value = SessionState.Running("Responding with input...")
            }
            is UssdAction.Wait -> {
                _sessionState.value = SessionState.Running("Waiting for operator prompt...")
            }
        }
        return action
    }

    fun cancelSession() {
        activeEngine = null
        _sessionState.value = SessionState.Idle
    }
}
