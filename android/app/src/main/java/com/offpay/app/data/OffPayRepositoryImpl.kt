package com.offpay.app.data

import app.cash.sqldelight.coroutines.asFlow
import app.cash.sqldelight.coroutines.mapToList
import com.offpay.app.domain.OffPayRepository
import com.offpay.app.domain.PayeeModel
import com.offpay.app.domain.TransactionModel
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.withContext

class OffPayRepositoryImpl(
    private val database: OffPayDatabase,
    private val apiClient: OffPayApiClient
) : OffPayRepository {
    
    private val queries = database.offPayDatabaseQueries
    
    override fun getTransactions(): Flow<List<TransactionModel>> {
        return queries.getAllTransactions()
            .asFlow()
            .mapToList(Dispatchers.IO)
            .map { list ->
                list.map { entity ->
                    TransactionModel(
                        id = entity.id,
                        amount = entity.amount,
                        vpa = entity.vpa,
                        note = entity.note,
                        status = entity.status,
                        carrier = entity.carrier,
                        refId = entity.refId,
                        createdAt = entity.createdAt
                    )
                }
            }
    }
    
    override suspend fun insertTransaction(transaction: TransactionModel) {
        withContext(Dispatchers.IO) {
            queries.insertTransaction(
                id = transaction.id,
                amount = transaction.amount,
                vpa = transaction.vpa,
                note = transaction.note,
                status = transaction.status,
                carrier = transaction.carrier,
                refId = transaction.refId,
                createdAt = transaction.createdAt
            )
            // Limit transactions local storage to 200 items max
            queries.deleteOldestTransactions()
        }
    }
    
    override suspend fun clearTransactions() {
        withContext(Dispatchers.IO) {
            queries.clearAllTransactions()
        }
    }
    
    override fun getPayees(): Flow<List<PayeeModel>> {
        return queries.getAllPayees()
            .asFlow()
            .mapToList(Dispatchers.IO)
            .map { list ->
                list.map { entity ->
                    PayeeModel(
                        id = entity.id,
                        name = entity.name,
                        vpa = entity.vpa,
                        createdAt = entity.createdAt
                    )
                }
            }
    }
    
    override suspend fun insertPayee(payee: PayeeModel) {
        withContext(Dispatchers.IO) {
            queries.insertPayee(
                id = payee.id,
                name = payee.name,
                vpa = payee.vpa,
                createdAt = payee.createdAt
            )
        }
    }
    
    override suspend fun deletePayee(id: String) {
        withContext(Dispatchers.IO) {
            queries.deletePayee(id)
        }
    }

    override suspend fun submitUssdReport(
        deviceId: String,
        type: String,
        payload: String?,
        anonymizedCarrierText: String?
    ): Result<String> {
        val result = apiClient.submitUssdReport(
            UssdReportRequest(
                deviceId = deviceId,
                type = type,
                payload = payload,
                anonymizedCarrierText = anonymizedCarrierText
            )
        )
        return result.map { it.id ?: "unknown" }
    }

    override suspend fun submitCrashReport(
        deviceId: String,
        type: String,
        payload: String?
    ): Result<String> {
        val result = apiClient.submitCrashReport(
            CrashReportRequest(
                deviceId = deviceId,
                type = type,
                payload = payload
            )
        )
        return result.map { it.id ?: "unknown" }
    }
}
