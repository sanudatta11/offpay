package com.offpay.app.domain

sealed class UssdAction {
    data class SendResponse(val response: String) : UssdAction()
    object CloseSession : UssdAction()
    data class Error(val message: String) : UssdAction()
    object Wait : UssdAction()
}

class UssdEngine(
    private val vpa: String,
    private val amount: Double,
    private val note: String,
    private val pin: String
) {
    
    fun getNextAction(screenText: String): UssdAction {
        val cleanText = screenText.lowercase().replace("\n", " ").trim()
        
        return when {
            // Check for transaction success markers
            cleanText.contains("successful") || 
            cleanText.contains("sent successfully") || 
            cleanText.contains("completed") || 
            cleanText.contains("ref id:") ||
            cleanText.contains("reference no") -> {
                UssdAction.CloseSession
            }
            
            // Check for transaction failure / error markers
            cleanText.contains("invalid upi pin") || 
            cleanText.contains("incorrect pin") || 
            cleanText.contains("wrong pin") -> {
                UssdAction.Error("Incorrect UPI PIN entered.")
            }
            
            cleanText.contains("invalid") || 
            cleanText.contains("failed") || 
            cleanText.contains("declined") || 
            cleanText.contains("error") || 
            cleanText.contains("timed out") ||
            cleanText.contains("declined by customer") -> {
                UssdAction.Error("Transaction failed: $screenText")
            }
            
            // Step 1: Base Menu Welcome Prompt
            cleanText.contains("welcome") && cleanText.contains("send money") -> {
                UssdAction.SendResponse("1") // Select "1. Send Money"
            }
            
            // Step 2: Send Money options menu
            cleanText.contains("send money") && cleanText.contains("upi id") -> {
                UssdAction.SendResponse("3") // Select "3. UPI ID"
            }

            // Step 3: Enter UPI ID prompt
            cleanText.contains("enter upi id") || 
            cleanText.contains("enter vpa") || 
            cleanText.contains("payee address") -> {
                UssdAction.SendResponse(vpa)
            }

            // Step 4: Enter Amount prompt
            cleanText.contains("enter amount") || 
            cleanText.contains("enter amt") -> {
                UssdAction.SendResponse(amount.toInt().toString())
            }

            // Step 5: Enter Note/Remark prompt
            cleanText.contains("enter remark") || 
            cleanText.contains("enter note") ||
            cleanText.contains("enter reference") -> {
                val cleanNote = note.trim().replace(Regex("[^a-zA-Z0-9 ]"), "")
                UssdAction.SendResponse(cleanNote.takeIf { it.isNotEmpty() } ?: "1") // Send "1" or "skip" if empty
            }

            // Step 6: Enter UPI PIN prompt
            cleanText.contains("enter upi pin") || 
            cleanText.contains("enter pin") -> {
                UssdAction.SendResponse(pin)
            }

            else -> {
                UssdAction.Wait
            }
        }
    }
}
