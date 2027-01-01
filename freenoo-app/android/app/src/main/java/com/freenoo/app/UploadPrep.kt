package com.freenoo.app

import android.graphics.*
import android.graphics.pdf.PdfDocument
import android.graphics.pdf.PdfRenderer
import android.net.Uri
import android.os.ParcelFileDescriptor
import androidx.exifinterface.media.ExifInterface
import com.facebook.react.ReactPackage
import com.facebook.react.bridge.*
import com.facebook.react.uimanager.ViewManager
import java.io.ByteArrayOutputStream
import java.io.File
import java.util.concurrent.Executors
import kotlin.math.*

class UploadPrepPackage : ReactPackage {
  override fun createNativeModules(context: ReactApplicationContext) = listOf<NativeModule>(UploadPrep(context))
  override fun createViewManagers(context: ReactApplicationContext) = emptyList<ViewManager<*, *>>()
}

class UploadPrep(private val ctx: ReactApplicationContext) : ReactContextBaseJavaModule(ctx) {
  private val worker = Executors.newSingleThreadExecutor()
  override fun getName() = "UploadPrep"
  override fun invalidate() {
    worker.shutdown()
    super.invalidate()
  }

  @ReactMethod
  fun prepare(uri: String, pdf: Boolean, width: Int, height: Int, crop: Boolean, kb: Int, promise: Promise) {
    worker.execute {
      var output: File? = null
      try {
        val input = File(requireNotNull(Uri.parse(uri).path)).canonicalFile
        require(input.path.startsWith(ctx.cacheDir.canonicalPath + File.separator) && input.isFile)
        require(kb in 1..10000)
        val file = File.createTempFile("upload-", if (pdf) ".pdf" else ".jpg", ctx.cacheDir)
        output = file
        val limit = kb * 1000
        if (pdf) shrinkPdf(input, file, limit) else resize(input, file, width, height, crop, limit)
        check(file.length() in 1L..limit.toLong()) { "Try a larger file limit." }
        promise.resolve(Uri.fromFile(file).toString())
      } catch (e: Exception) {
        output?.delete()
        promise.reject("PREP", if (e is IllegalStateException) e.message else "Check that the file is readable and unlocked.", e)
      }
    }
  }

  private fun resize(input: File, file: File, w: Int, h: Int, crop: Boolean, limit: Int) {
    require(w in 1..3000 && h in 1..3000 && w*h <= 6000000)
    val opts = BitmapFactory.Options().apply { inJustDecodeBounds = true }
    BitmapFactory.decodeFile(input.path, opts)
    require(opts.outWidth > 0 && opts.outHeight > 0)
    opts.inSampleSize = 1
    while (opts.outWidth.toLong()*opts.outHeight/opts.inSampleSize/opts.inSampleSize > 8000000)
      opts.inSampleSize *= 2
    opts.inJustDecodeBounds = false
    val source = requireNotNull(BitmapFactory.decodeFile(input.path, opts))
    val exif = runCatching { ExifInterface(input) }.getOrNull()
    val rotation = exif?.rotationDegrees ?: 0
    val swap = rotation % 180 != 0
    val sx = w.toFloat() / (if (swap) source.height else source.width)
    val sy = h.toFloat() / (if (swap) source.width else source.height)
    val scale = if (crop) max(sx,sy) else min(sx,sy)
    val target = Bitmap.createBitmap(w,h,Bitmap.Config.ARGB_8888)
    Canvas(target).apply {
      drawColor(Color.WHITE)
      translate(w/2f,h/2f)
      rotate(rotation.toFloat())
      scale(if (exif?.isFlipped == true) -scale else scale,scale)
      drawBitmap(source,-source.width/2f,-source.height/2f,Paint(Paint.FILTER_BITMAP_FLAG))
    }
    source.recycle()
    try {
      var low = 15
      var high = 98
      var best: ByteArray? = null
      while (low <= high) {
        val quality = (low+high)/2
        val bytes = ByteArrayOutputStream()
        check(target.compress(Bitmap.CompressFormat.JPEG,quality,bytes))
        if (bytes.size() <= limit) {
          best = bytes.toByteArray()
          low = quality+1
        } else high = quality-1
      }
      file.writeBytes(checkNotNull(best) { "Reduce the dimensions or increase the KB limit." })
    } finally { target.recycle() }
  }

  // This opt-in path is for scanned application documents only. Keep the ordinary compressor intact.
  private fun shrinkPdf(input: File, file: File, limit: Int) {
    ParcelFileDescriptor.open(input, ParcelFileDescriptor.MODE_READ_ONLY).use { fd ->
      PdfRenderer(fd).use { renderer ->
        check(renderer.pageCount in 1..10) { "Choose a PDF with 1–10 pages or use Split PDF first." }
        if (input.length() <= limit) {
          input.copyTo(file, overwrite = true)
          return
        }
        for (edge in listOf(1600,1200,960,800,640)) {
          val doc = PdfDocument()
          try {
            for (i in 0 until renderer.pageCount) {
              renderer.openPage(i).use { page ->
                val scale = edge.toDouble()/max(page.width,page.height)
                val bitmap = Bitmap.createBitmap(max(1,(page.width*scale).roundToInt()),max(1,(page.height*scale).roundToInt()),Bitmap.Config.ARGB_8888)
                bitmap.eraseColor(Color.WHITE)
                page.render(bitmap,null,null,PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY)
                val dest = doc.startPage(PdfDocument.PageInfo.Builder(page.width,page.height,i+1).create())
                dest.canvas.drawBitmap(bitmap,null,Rect(0,0,page.width,page.height),null)
                doc.finishPage(dest)
                bitmap.recycle()
              }
            }
            file.outputStream().use { doc.writeTo(it) }
          } finally { doc.close() }
          if (file.length() <= limit) return
        }
      }
    }
    error("Cannot fit this scan. Split the PDF or raise the KB limit.")
  }
}
