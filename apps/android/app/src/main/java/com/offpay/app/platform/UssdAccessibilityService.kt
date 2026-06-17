package com.offpay.app.platform

import android.accessibilityservice.AccessibilityService
import android.os.Bundle
import android.util.Log
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityNodeInfo
import com.offpay.app.domain.UssdAction
import com.offpay.app.domain.UssdSessionManager

class UssdAccessibilityService : AccessibilityService() {

    companion object {
        private const val TAG = "UssdAccessService"
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent) {
        if (event.eventType != AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) return

        val rootNode = rootInActiveWindow ?: return
        val screenText = getDialogText(rootNode) ?: return

        if (screenText.isEmpty()) return
        Log.d(TAG, "Detected USSD prompt text: $screenText")

        // Process the text in the domain session state machine
        val action = UssdSessionManager.processScreenText(screenText)

        when (action) {
            is UssdAction.SendResponse -> {
                Log.d(TAG, "Automating USSD response input: ${action.response}")
                val inputField = findInputField(rootNode)
                if (inputField != null) {
                    val arguments = Bundle()
                    arguments.putCharSequence(
                        AccessibilityNodeInfo.ACTION_ARGUMENT_SET_TEXT_CHARSEQUENCE,
                        action.response
                    )
                    inputField.performAction(AccessibilityNodeInfo.ACTION_SET_TEXT, arguments)
                    
                    // Click send button
                    val sendButton = findSendButton(rootNode)
                    sendButton?.performAction(AccessibilityNodeInfo.ACTION_CLICK)
                } else {
                    Log.w(TAG, "USSD response expected but input field not found.")
                }
            }
            is UssdAction.CloseSession -> {
                Log.d(TAG, "Closing active USSD session dialog.")
                clickDismissButton(rootNode)
            }
            is UssdAction.Error -> {
                Log.e(TAG, "USSD error encountered: ${action.message}")
                clickDismissButton(rootNode)
            }
            is UssdAction.Wait -> {
                Log.d(TAG, "USSD state is waiting...")
            }
        }
    }

    private fun getDialogText(rootNode: AccessibilityNodeInfo): String? {
        // Standard Android dialog message views
        val messageNodes = rootNode.findAccessibilityNodeInfosByViewId("android:id/message")
        if (messageNodes.isNotEmpty()) {
            return messageNodes[0].text?.toString()
        }
        
        // Recursive fallback: capture all text in node hierarchy
        val builder = StringBuilder()
        collectNodeText(rootNode, builder)
        val allText = builder.toString().trim()
        
        if (allText.lowercase().contains("welcome") || 
            allText.lowercase().contains("pay") || 
            allText.lowercase().contains("vpa") || 
            allText.lowercase().contains("upi") || 
            allText.lowercase().contains("nuup") || 
            allText.lowercase().contains("balance")
        ) {
            return allText
        }
        return null
    }

    private fun collectNodeText(node: AccessibilityNodeInfo?, builder: StringBuilder) {
        if (node == null) return
        if (node.text != null && node.text.toString().trim().isNotEmpty()) {
            builder.append(node.text).append("\n")
        }
        for (i in 0 until node.childCount) {
            collectNodeText(node.getChild(i), builder)
        }
    }

    private fun findInputField(rootNode: AccessibilityNodeInfo): AccessibilityNodeInfo? {
        val inputNodes = rootNode.findAccessibilityNodeInfosByViewId("android:id/input_field")
        if (inputNodes.isNotEmpty()) {
            return inputNodes[0]
        }
        return findNodeByClass(rootNode, "android.widget.EditText")
    }

    private fun findNodeByClass(node: AccessibilityNodeInfo?, className: String): AccessibilityNodeInfo? {
        if (node == null) return null
        if (node.className?.toString() == className) {
            return node
        }
        for (i in 0 until node.childCount) {
            val found = findNodeByClass(node.getChild(i), className)
            if (found != null) return found
        }
        return null
    }

    private fun findSendButton(rootNode: AccessibilityNodeInfo): AccessibilityNodeInfo? {
        val buttonNodes = rootNode.findAccessibilityNodeInfosByViewId("android:id/button1")
        if (buttonNodes.isNotEmpty()) {
            return buttonNodes[0]
        }
        return null
    }

    private fun clickDismissButton(rootNode: AccessibilityNodeInfo) {
        val buttons = rootNode.findAccessibilityNodeInfosByViewId("android:id/button1")
        if (buttons.isNotEmpty()) {
            buttons[0].performAction(AccessibilityNodeInfo.ACTION_CLICK)
        } else {
            val altButtons = rootNode.findAccessibilityNodeInfosByViewId("android:id/button2")
            if (altButtons.isNotEmpty()) {
                altButtons[0].performAction(AccessibilityNodeInfo.ACTION_CLICK)
            }
        }
    }

    override fun onInterrupt() {
        Log.d(TAG, "Service interrupted")
    }
}
