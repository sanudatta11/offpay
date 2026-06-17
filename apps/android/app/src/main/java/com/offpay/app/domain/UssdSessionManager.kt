package com.offpay.app.domain

import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow

object UssdSessionManager {
    private var activeEngine: UssdEngine? = null
    
    private val _sessionState = MutableStateFlow<SessionState>(SessionState.Idle)
    val sessionState: StateFlow<SessionState> = _sessionState

    sealed class SessionState {
        object Idle : SessionState()
        data class Running(val stepDescription: String) : SessionState()
        object Success : SessionState()
        data class Error(val errorMsg: String) : SessionState()
    }

    /**
     * Initializes a new payment session.
     */
    fun startSession(vpa: String, amount: Double, note: String, pin: String) {
        activeEngine = UssdEngine(vpa, amount, note, pin)
        _sessionState.value = SessionState.Running("Dialing *99# operator channel...")
    }

    /**
     * Feeds the text of a visible USSD modal to the state machine, updates the session
     * state, and returns the appropriate automation action.
     */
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

    /**
     * Cancels the active session and resets back to idle state.
     */
    fun cancelSession() {
        activeEngine = null
        _sessionState.value = SessionState.Idle
    }
}
