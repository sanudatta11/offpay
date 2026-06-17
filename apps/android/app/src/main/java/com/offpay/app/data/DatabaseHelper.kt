package com.offpay.app.data

import android.content.Context
import app.cash.sqldelight.db.SqlDriver
import app.cash.sqldelight.driver.android.AndroidSqliteDriver
import net.sqlcipher.database.SQLiteDatabase
import net.sqlcipher.database.SupportFactory

object DatabaseHelper {
    
    /**
     * Initializes the SQLCipher native library and returns a SqlDriver for SQLDelight
     * encrypted with the provided passphrase.
     */
    fun createDriver(context: Context, passphrase: ByteArray): SqlDriver {
        // SQLCipher requires loading its native library files
        SQLiteDatabase.loadLibs(context)
        
        // Passphrase factory configuration
        val factory = SupportFactory(passphrase)
        
        return AndroidSqliteDriver(
            schema = OffPayDatabase.Schema,
            context = context,
            name = "offpay.db",
            factory = factory
        )
    }
}
