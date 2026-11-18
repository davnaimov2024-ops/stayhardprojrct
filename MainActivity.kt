package com.stayhard.app

import android.os.Bundle
import com.getcapacitor.BridgeActivity

class MainActivity : BridgeActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        registerPlugin(BlockerPlugin::class.java)
        super.onCreate(savedInstanceState)
    }
}
