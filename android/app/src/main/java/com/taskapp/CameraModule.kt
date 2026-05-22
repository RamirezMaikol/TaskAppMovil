package com.taskapp

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.os.Environment
import android.provider.MediaStore
import androidx.core.content.FileProvider
import com.facebook.react.bridge.*
import com.facebook.react.modules.core.PermissionAwareActivity
import com.facebook.react.modules.core.PermissionListener
import java.io.File
import java.io.IOException
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class CameraModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext), ActivityEventListener {
    
    private var photoPromise: Promise? = null
    private var currentPhotoPath: String? = null
    private val REQUEST_IMAGE_CAPTURE = 1
    private val CAMERA_PERMISSION_REQUEST = 100

    init {
        reactContext.addActivityEventListener(this)
    }

    override fun getName() = "CameraModule"

    @ReactMethod
    fun takePhoto(promise: Promise) {
        val activity = getCurrentActivity()
        if (activity == null) {
            promise.reject("E_ACTIVITY_DOES_NOT_EXIST", "Activity doesn't exist")
            return
        }

        photoPromise = promise

        // Request runtime permission
        if (androidx.core.content.ContextCompat.checkSelfPermission(reactApplicationContext, android.Manifest.permission.CAMERA) != android.content.pm.PackageManager.PERMISSION_GRANTED) {
            if (activity is PermissionAwareActivity) {
                activity.requestPermissions(arrayOf(android.Manifest.permission.CAMERA), CAMERA_PERMISSION_REQUEST, PermissionListener { requestCode, permissions, grantResults -> 
                    if (requestCode == CAMERA_PERMISSION_REQUEST && grantResults.isNotEmpty() && grantResults[0] == android.content.pm.PackageManager.PERMISSION_GRANTED) {
                        launchCamera(activity)
                        true
                    } else {
                        photoPromise?.reject("E_PERMISSION_DENIED", "Permiso de cámara denegado por el usuario")
                        photoPromise = null
                        true
                    }
                })
            } else {
                photoPromise?.reject("E_PERMISSION_UNSUPPORTED", "La Actividad no soporta solicitud de permisos")
            }
            return
        }

        launchCamera(activity)
    }

    private fun launchCamera(activity: Activity) {
        val takePictureIntent = Intent(MediaStore.ACTION_IMAGE_CAPTURE)
        try {
            val photoFile: File? = try {
                createImageFile()
            } catch (ex: IOException) {
                photoPromise?.reject("E_FILE_CREATION_ERROR", "Could not create image file")
                null
            }

            photoFile?.let {
                val photoURI: Uri = FileProvider.getUriForFile(
                    reactApplicationContext,
                    "${reactApplicationContext.packageName}.provider",
                    it
                )
                takePictureIntent.putExtra(MediaStore.EXTRA_OUTPUT, photoURI)
                activity.startActivityForResult(takePictureIntent, REQUEST_IMAGE_CAPTURE)
            }
        } catch (e: Exception) {
            photoPromise?.reject("E_CAMERA_INTENT_ERROR", e.message)
        }
    }

    @Throws(IOException::class)
    private fun createImageFile(): File {
        val timeStamp: String = SimpleDateFormat("yyyyMMdd_HHmmss", Locale.US).format(Date())
        val storageDir: File? = reactApplicationContext.getExternalFilesDir(Environment.DIRECTORY_PICTURES)
        return File.createTempFile(
            "JPEG_${timeStamp}_",
            ".jpg",
            storageDir
        ).apply {
            currentPhotoPath = absolutePath
        }
    }

    override fun onActivityResult(activity: Activity, requestCode: Int, resultCode: Int, data: Intent?) {
        if (requestCode == REQUEST_IMAGE_CAPTURE) {
            if (resultCode == Activity.RESULT_OK) {
                currentPhotoPath?.let { path ->
                    val map = Arguments.createMap()
                    map.putString("uri", "file://$path")
                    photoPromise?.resolve(map)
                } ?: run {
                    photoPromise?.reject("E_NO_IMAGE_DATA", "Image path is empty")
                }
            } else {
                photoPromise?.reject("E_CAMERA_CANCELLED", "Camera was cancelled by user")
            }
            photoPromise = null
            currentPhotoPath = null
        }
    }

    override fun onNewIntent(intent: Intent) {}
}
