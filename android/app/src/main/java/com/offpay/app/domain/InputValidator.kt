package com.offpay.app.domain

import java.util.regex.Pattern

object InputValidator {
    
    // Standard UPI VPA regex: user@bank
    private val VPA_PATTERN = Pattern.compile("^[a-zA-Z0-9.\\-_]{2,256}@[a-zA-Z0-9.\\-_]{2,256}$")
    
    fun validateVpa(vpa: String): Boolean {
        val trimmed = vpa.trim()
        return VPA_PATTERN.matcher(trimmed).matches()
    }
    
    fun validateAmount(amount: String): Boolean {
        val parsed = amount.toDoubleOrNull() ?: return false
        // Offline USSD transaction limit is typically capped at ₹5,000 by NPCI
        return parsed > 0.0 && parsed <= 5000.0
    }
    
    fun validatePin(pin: String): Boolean {
        // UPI PINs in India are either 4-digit or 6-digit numeric values
        return (pin.length == 4 || pin.length == 6) && pin.all { it.isDigit() }
    }
}
