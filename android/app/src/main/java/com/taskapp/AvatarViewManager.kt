package com.taskapp

import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.view.Gravity
import android.widget.TextView
import com.facebook.react.uimanager.SimpleViewManager
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.uimanager.annotations.ReactProp

class AvatarViewManager : SimpleViewManager<TextView>() {
    override fun getName() = "AvatarView"

    override fun createViewInstance(reactContext: ThemedReactContext): TextView {
        val textView = TextView(reactContext)
        textView.gravity = Gravity.CENTER
        textView.setTextColor(Color.WHITE)
        textView.textSize = 16f
        return textView
    }

    @ReactProp(name = "name")
    fun setName(view: TextView, name: String?) {
        if (name == null || name.isEmpty()) {
            view.text = "?"
            view.background = createCircleDrawable(Color.GRAY)
            return
        }

        val initials = name.split(" ")
            .mapNotNull { it.firstOrNull()?.toString() }
            .take(2)
            .joinToString("")
            .uppercase()
            
        view.text = initials

        // Generate hash color
        val hash = name.hashCode()
        val color = Color.rgb((hash and 0xFF0000) shr 16, (hash and 0x00FF00) shr 8, hash and 0x0000FF)
        
        view.background = createCircleDrawable(color)
    }

    private fun createCircleDrawable(color: Int): GradientDrawable {
        val shape = GradientDrawable()
        shape.shape = GradientDrawable.OVAL
        shape.setColor(color)
        return shape
    }
}
