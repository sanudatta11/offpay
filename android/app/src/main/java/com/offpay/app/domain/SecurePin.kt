package com.offpay.app.domain

import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

class SecurePin(pin: CharArray) {
    private var pinData: CharArray? = pin.clone()

    /**
     * Get the raw pin contents. Returns empty if already wiped.
     */
    fun getPinString(): String {
        val data = pinData ?: return ""
        return String(data)
    }

    /**
     * Wipes the PIN character array in memory by filling it with zero characters.
     */
    fun wipe() {
        pinData?.let {
            for (i in it.indices) {
                it[i] = '\u0000'
            }
        }
        pinData = null
    }

    /**
     * Schedules a deferred wipe after a short delay (default 500ms).
     */
    fun wipeDeferred(delayMs: Long = 500, scope: CoroutineScope = CoroutineScope(Dispatchers.Default)) {
        scope.launch {
            delay(delayMs)
            wipe()
        }
    }
}
