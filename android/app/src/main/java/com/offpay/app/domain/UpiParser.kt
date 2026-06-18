package com.offpay.app.domain

import java.net.URLDecoder

data class UpiPaymentDetails(
    val vpa: String,
    val name: String? = null,
    val amount: String? = null,
    val note: String? = null,
    val refId: String? = null
)

object UpiParser {
    
    fun parse(rawString: String): UpiPaymentDetails? {
        val trimmed = rawString.trim()
        if (!trimmed.startsWith("upi://pay?", ignoreCase = true)) {
            // Check if it's a raw VPA string
            return if (InputValidator.validateVpa(trimmed)) {
                UpiPaymentDetails(vpa = trimmed)
            } else {
                null
            }
        }
        
        return try {
            val queryPart = trimmed.substringAfter("upi://pay?", "")
            if (queryPart.isEmpty()) return null
            
            val params = queryPart.split("&").associate { 
                val parts = it.split("=", limit = 2)
                val key = parts.getOrNull(0) ?: ""
                val value = parts.getOrNull(1) ?: ""
                key to urlDecode(value)
            }
            
            val vpa = params["pa"] ?: return null
            if (!InputValidator.validateVpa(vpa)) return null
            
            UpiPaymentDetails(
                vpa = vpa,
                name = params["pn"]?.takeIf { it.isNotEmpty() },
                amount = params["am"]?.takeIf { it.isNotEmpty() },
                note = params["tn"]?.takeIf { it.isNotEmpty() },
                refId = params["tr"]?.takeIf { it.isNotEmpty() }
            )
        } catch (e: Exception) {
            null
        }
    }
    
    private fun urlDecode(value: String): String {
        return try {
            URLDecoder.decode(value, "UTF-8")
        } catch (e: Exception) {
            value
        }
    }
}
