import android.os.Bundle
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.WindowCompat
import androidx.viewbinding.ViewBinding

abstract class BaseActivity<VB : ViewBinding> : AppCompatActivity() {
    protected lateinit var binding: VB

    abstract fun getViewBinding(): VB
    abstract fun initView()
    abstract fun initListener()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // 核心：启用Edge-to-Edge布局（替代手动设置window的沉浸式逻辑）
        WindowCompat.setDecorFitsSystemWindows(window, false) // 兼容低版本的核心配置
        enableEdgeToEdge() // Android 14+ 可直接调用，低版本需用兼容库

        binding = getViewBinding()
        setContentView(binding.root)

        initView()
        initListener()
    }

    // 补充：若需要自定义系统栏文字颜色（如浅色背景下设置深色文字）
    private fun setupSystemBarTextColor() {
        val controller = WindowCompat.getInsetsController(window, window.decorView)
        controller.isAppearanceLightStatusBars = true // 状态栏文字设为深色
        controller.isAppearanceLightNavigationBars = true // 导航栏文字设为深色
    }

    // 通用封装：异步处理数据 + 主线程更新UI

    // 参数 block 是「无参数、无返回值的挂起函数类型」
    // 简单说就是：调用这个方法时，需要传入一段可执行的代码逻辑（比如耗时操作）。
    protected fun launchWithLoading(block: suspend () -> Unit) {
        lifecycleScope.launch {
            // 1. 主线程：显示加载框（默认Dispatchers.Main）
            showLoading()
            try {
                // 2. 执行传入的异步逻辑（比如网络请求、数据库操作）
                block()
            } catch (e: Exception) {
                // 3. 捕获异常，提示错误
                showToast("操作失败：${e.message}")
            } finally {
                // 4. 无论成功/失败，都隐藏加载框
                hideLoading()
            }
        }
    }

    // 通用方法（之前的showLoading/hideLoading/showToast）
    private fun showLoading() { /* 你的加载框实现 */ }
    private fun hideLoading() { /* 你的加载框实现 */ }
    protected fun showToast(msg: String) { /* 你的Toast实现 */ }

    // 场景：手动取消协程（比如页面销毁前/用户取消操作）
    private var job: Job? = null

    private fun loadLargeData() {
        // 启动协程并保存Job对象，用于后续取消
        job = lifecycleScope.launch(Dispatchers.IO) { // 直接指定IO调度器
            // 模拟大文件下载（循环耗时操作）
            for (i in 1..100) {
                // 检查协程是否已取消，避免无效执行
                if (isActive.not()) break

                // 下载进度更新（切主线程）
                withContext(Dispatchers.Main) {
                    binding.progressBar.progress = i
                }
                Thread.sleep(50)
            }
        }
    }

    // 手动取消协程（比如点击“取消”按钮）
    private fun cancelLoad() {
        job?.cancel()
        showToast("已取消加载")
    }

    // 页面销毁时，lifecycleScope会自动取消所有协程（无需手动处理）
    override fun onDestroy() {
        super.onDestroy()
        job = null // 清空引用，避免内存泄漏
    }
}