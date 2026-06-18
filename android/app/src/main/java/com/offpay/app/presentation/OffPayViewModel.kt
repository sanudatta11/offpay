package com.offpay.app.presentation

import android.content.Context
import android.content.Intent
import android.net.Uri
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.offpay.app.domain.OffPayRepository
import com.offpay.app.domain.PayeeModel
import com.offpay.app.domain.SecurePin
import com.offpay.app.domain.TransactionModel
import com.offpay.app.domain.UssdSessionManager
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import java.util.UUID
import javax.inject.Inject

@HiltViewModel
class OffPayViewModel @Inject constructor(
    private val repository: OffPayRepository
) : ViewModel() {

    init {
        UssdSessionManager.setReportCallback { type, payload, carrierText ->
            submitUssdReport(type, payload, carrierText)
        }
    }

    val transactions: StateFlow<List<TransactionModel>> = repository.getTransactions()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val payees: StateFlow<List<PayeeModel>> = repository.getPayees()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val sessionState: StateFlow<UssdSessionManager.SessionState> = UssdSessionManager.sessionState

    /**
     * Initiates a payment.
     */
    fun initiatePayment(
        vpa: String,
        amount: Double,
        note: String,
        pin: CharArray,
        context: Context,
        autoMode: Boolean
    ) {
        val securePin = SecurePin(pin)
        
        // Start state machine session
        UssdSessionManager.startSession(vpa, amount, note, securePin.getPinString())

        // prefix dial code selector
        val ussdCode = "*99*1*3#"
        dialCode(ussdCode, context, autoMode)

        // Securely wipe the PIN character array from RAM
        securePin.wipeDeferred(500, viewModelScope)
    }

    /**
     * Initiates a balance check session.
     */
    fun checkBalance(context: Context, autoMode: Boolean) {
        UssdSessionManager.startSession("user@sbi", 0.0, "", "")
        dialCode("*99*3#", context, autoMode)
    }

    private fun dialCode(code: String, context: Context, autoMode: Boolean) {
        try {
            val encoded = Uri.encode(code)
            val intent = if (autoMode) {
                // Direct call (requires CALL_PHONE permission)
                Intent(Intent.ACTION_CALL, Uri.parse("tel:$encoded")).apply {
                    flags = Intent.FLAG_ACTIVITY_NEW_TASK
                }
            } else {
                // Prefill dialer (doesn't require permission)
                Intent(Intent.ACTION_DIAL, Uri.parse("tel:$encoded")).apply {
                    flags = Intent.FLAG_ACTIVITY_NEW_TASK
                }
            }
            context.startActivity(intent)
        } catch (e: Exception) {
            UssdSessionManager.cancelSession()
        }
    }

    fun addTransaction(vpa: String, amount: Double, note: String, carrier: String, status: String) {
        viewModelScope.launch {
            repository.insertTransaction(
                TransactionModel(
                    id = UUID.randomUUID().toString(),
                    amount = amount,
                    vpa = vpa,
                    note = note.takeIf { it.isNotEmpty() },
                    status = status,
                    carrier = carrier,
                    refId = "CF" + UUID.randomUUID().toString().substring(0, 8).uppercase(),
                    createdAt = System.currentTimeMillis()
                )
            )
        }
    }

    fun addPayee(name: String, vpa: String) {
        viewModelScope.launch {
            repository.insertPayee(
                PayeeModel(
                    id = UUID.randomUUID().toString(),
                    name = name,
                    vpa = vpa,
                    createdAt = System.currentTimeMillis()
                )
            )
        }
    }

    fun deletePayee(id: String) {
        viewModelScope.launch {
            repository.deletePayee(id)
        }
    }

    fun clearTransactions() {
        viewModelScope.launch {
            repository.clearTransactions()
        }
    }

    fun cancelSession() {
        UssdSessionManager.cancelSession()
    }

    private fun submitUssdReport(type: String, payload: String?, carrierText: String?) {
        viewModelScope.launch {
            repository.submitUssdReport(
                deviceId = android.os.Build.DISPLAY + "-" + android.os.Build.ID,
                type = type,
                payload = payload,
                anonymizedCarrierText = carrierText
            )
        }
    }

    fun submitCrashReport(errorMessage: String?) {
        viewModelScope.launch {
            repository.submitCrashReport(
                deviceId = android.os.Build.DISPLAY + "-" + android.os.Build.ID,
                type = "crash_report",
                payload = errorMessage
            )
        }
    }
}
