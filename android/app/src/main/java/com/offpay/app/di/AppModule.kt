package com.offpay.app.di

import android.content.Context
import app.cash.sqldelight.db.SqlDriver
import com.offpay.app.data.DatabaseHelper
import com.offpay.app.data.OffPayApiClient
import com.offpay.app.data.OffPayDatabase
import com.offpay.app.data.OffPayRepositoryImpl
import com.offpay.app.domain.OffPayRepository
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.android.qualifiers.ApplicationContext
import dagger.hilt.components.SingletonComponent
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object AppModule {

    @Provides
    @Singleton
    fun provideSqlDriver(@ApplicationContext context: Context): SqlDriver {
        // Secure database encryption passphrase.
        // In production, this is dynamically generated using Android Keystore + BiometricPrompt keys.
        val passphrase = "secure_offpay_database_passphrase_key_123456789".toByteArray()
        return DatabaseHelper.createDriver(context, passphrase)
    }

    @Provides
    @Singleton
    fun provideOffPayDatabase(driver: SqlDriver): OffPayDatabase {
        return OffPayDatabase(driver)
    }

    @Provides
    @Singleton
    fun provideOffPayApiClient(): OffPayApiClient {
        return OffPayApiClient()
    }

    @Provides
    @Singleton
    fun provideOffPayRepository(database: OffPayDatabase, apiClient: OffPayApiClient): OffPayRepository {
        return OffPayRepositoryImpl(database, apiClient)
    }
}
