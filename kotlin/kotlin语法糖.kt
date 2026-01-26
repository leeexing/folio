// HACK:
// Kotlin 规定：
// 如果函数的最后一个参数是函数类型，调用时可以把这个函数参数的 lambda 表达式移到函数括号外面；
// 如果函数只有这一个参数，甚至可以直接省略括号，只保留 lambda 表达式。

// 自定义函数：
// 参数1：String（加载提示语），参数2：函数类型（加载完成的回调）
fun loadData(tip: String, onLoadComplete: (String) -> Unit) {
    println("开始加载：$tip") // 模拟加载中
    val result = "从服务器获取的用户数据" // 模拟加载结果
    onLoadComplete(result) // 执行回调，把结果传出去
}

// 完整写法（无语法糖）
loadData("用户信息", { data -> println("加载完成：$data") })

// 省略参数类型（Kotlin能自动推断）
loadData("用户信息") { data -> println("加载完成：$data") }


// 自定义函数：仅接收一个函数类型参数（模拟点击事件）
fun setOnClick(action: () -> Unit) {
    println("按钮被点击，执行逻辑")
    action() // 执行传入的点击逻辑
}

// 完整写法（无语法糖）
setOnClick({ println("按钮点击后的逻辑") })
// 规则 1 写法（移到括号外）
setOnClick() { println("按钮点击后的逻辑") }
// 规则 2 写法（推荐）
setOnClick { println("按钮点击后的逻辑") }