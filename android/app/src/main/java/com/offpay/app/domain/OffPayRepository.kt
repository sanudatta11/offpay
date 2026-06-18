package com.offpay.app.domain

import kotlinx.coroutines.flow.Flow

data class TransactionModel(
    val id: String,
    val amount: Double,
    val vpa: String,
    val note: String?,
    val status: String,
    val carrier: String,
    val refId: String?,
    val createdAt: Long
)

data class PayeeModel(
    val id: String,
    val name: String,
    val vpa: String,
    val createdAt: Long
)

interface OffPayRepository {
    fun getTransactions(): Flow<List<TransactionModel>>
    suspend fun insertTransaction(transaction: TransactionModel)
    suspend fun clearTransactions()

    fun getPayees(): Flow<List<PayeeModel>>
    suspend fun insertPayee(payee: PayeeModel)
    suspend fun deletePayee(id: String)

    suspend fun submitUssdReport(
        deviceId: String,
        type: String,
        payload: String?,
        anonymizedCarrierText: String?
    ): Result<String>

    suspend fun submitCrashReport(
        deviceId: String,
        type: String,
        payload: String?
    ): Result<String>
}
