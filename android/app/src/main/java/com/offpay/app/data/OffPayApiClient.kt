package com.offpay.app.data

import com.google.gson.Gson
import com.offpay.app.BuildConfig
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import java.util.concurrent.TimeUnit
import javax.inject.Inject
import javax.inject.Singleton

data class UssdReportRequest(
    val deviceId: String,
    val type: String,
    val payload: String?,
    val anonymizedCarrierText: String?
)

data class CrashReportRequest(
    val deviceId: String,
    val type: String,
    val payload: String?
)

data class ReportResponse(
    val message: String?,
    val id: String?,
    val error: String?
)

@Singleton
class OffPayApiClient @Inject constructor() {

    private val client = OkHttpClient.Builder()
        .connectTimeout(15, TimeUnit.SECONDS)
        .writeTimeout(15, TimeUnit.SECONDS)
        .readTimeout(15, TimeUnit.SECONDS)
        .build()

    private val gson = Gson()
    private val jsonMediaType = "application/json".toMediaType()
    private val baseUrl = BuildConfig.API_URL

    suspend fun submitUssdReport(request: UssdReportRequest): Result<ReportResponse> =
        withContext(Dispatchers.IO) {
            try {
                val json = gson.toJson(request)
                val body = json.toRequestBody(jsonMediaType)
                val req = Request.Builder()
                    .url("$baseUrl/reports/ussd")
                    .post(body)
                    .build()
                val response = client.newCall(req).execute()
                val responseBody = response.body?.string() ?: "{}"
                val parsed = gson.fromJson(responseBody, ReportResponse::class.java)
                if (response.isSuccessful) {
                    Result.success(parsed)
                } else {
                    Result.failure(Exception(parsed.error ?: "Unknown error"))
                }
            } catch (e: Exception) {
                Result.failure(e)
            }
        }

    suspend fun submitCrashReport(request: CrashReportRequest): Result<ReportResponse> =
        withContext(Dispatchers.IO) {
            try {
                val json = gson.toJson(request)
                val body = json.toRequestBody(jsonMediaType)
                val req = Request.Builder()
                    .url("$baseUrl/reports/crash")
                    .post(body)
                    .build()
                val response = client.newCall(req).execute()
                val responseBody = response.body?.string() ?: "{}"
                val parsed = gson.fromJson(responseBody, ReportResponse::class.java)
                if (response.isSuccessful) {
                    Result.success(parsed)
                } else {
                    Result.failure(Exception(parsed.error ?: "Unknown error"))
                }
            } catch (e: Exception) {
                Result.failure(e)
            }
        }
}
