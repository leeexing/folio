class MainActivity : BaseActivity<ActivityMainBinding>() {
    override fun getViewBinding() = ActivityMainBinding.inflate(layoutInflater)

    override fun initView() {
        // 初始化UI
        binding.tvContent.text = "加载中..."
    }

    override fun initListener() {
        // 点击按钮触发异步操作
        binding.btnLoadData.setOnClickListener {
            loadData()
        }
    }

    private fun loadData() {
        // TODO: 大括号 { ... } 里的所有代码，就是传给 block 参数的实际内容，只是 Kotlin 允许省略括号和参数名。

        launchWithLoading {
            // NOTE: 这里的代码就是传给 block 参数的内容
            // ------------- 耗时操作：切IO线程 -------------
            val data = withContext(Dispatchers.IO) {
                // 模拟网络请求/数据库查询（延迟2秒）
                Thread.sleep(2000)
                "这是从服务器获取的内容" // 模拟返回数据
            }
            // ------------- 切回主线程：更新UI -------------
            binding.tvContent.text = data // 直接更新UI，无需Handler
        }

        // NOTE:等价的显示传参 写法
        launchWithLoading(
            block = suspend {
                val data = withContext(Dispatchers.IO) {
                    Thread.sleep(2000)
                    "获取的内容"
                }
                binding.tvContent.text = data
            }
        )
    }
}