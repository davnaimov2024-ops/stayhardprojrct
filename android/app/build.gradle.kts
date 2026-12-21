import org.jetbrains.kotlin.gradle.dsl.JvmTarget

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

// Every build must be signed with the same key, otherwise Android refuses to
// install a new APK over the old one. A private keystore can be supplied via
// STAYHARD_KEYSTORE_PATH; otherwise the fixed debug key in this folder is used.
val keystorePath: String? = System.getenv("STAYHARD_KEYSTORE_PATH")
val buildNumber: Int = (System.getenv("GITHUB_RUN_NUMBER") ?: "1").toInt()

android {
    namespace = "com.stayhard.app"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.stayhard.app"
        minSdk = 26
        targetSdk = 35
        versionCode = buildNumber
        versionName = "1.0.$buildNumber"
    }

    signingConfigs {
        create("fixedDebug") {
            storeFile = file("stayhard-debug.jks")
            storePassword = "android"
            keyAlias = "stayhard"
            keyPassword = "android"
        }
        create("stayhard") {
            if (keystorePath != null) {
                storeFile = file(keystorePath)
                storePassword = System.getenv("STAYHARD_KEYSTORE_PASSWORD")
                keyAlias = "stayhard"
                keyPassword = System.getenv("STAYHARD_KEYSTORE_PASSWORD")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = if (keystorePath != null) {
                signingConfigs.getByName("stayhard")
            } else {
                signingConfigs.getByName("fixedDebug")
            }
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

kotlin {
    compilerOptions {
        jvmTarget.set(JvmTarget.JVM_17)
    }
}
