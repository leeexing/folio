// Kotlin 中的 Lambda 表达式 —— 可以理解为「没有名字、轻量级的匿名函数」，本质上和函数一样能执行逻辑、能作为参数传递，是函数的 “简化形态”。

// 常规具名函数：有名字、有fun关键字、结构完整
fun clickLogic() {
    println("按钮点击后的逻辑")
}

// 调用这个函数：直接写名字+括号
clickLogic() // 输出：按钮点击后的逻辑
// 而 { println("按钮点击后的逻辑") } 是这个常规函数的「匿名简化版」—— Kotlin 帮我们省略了 “函数名” 和 fun 关键字，只用大括号把执行逻辑包起来，就成了 Lambda：

// Lambda表达式：无名字、无fun关键字，只有逻辑体
val clickAction: () -> Unit = { println("按钮点击后的逻辑") }

// 调用这个Lambda：和调用常规函数一样，加括号即可
clickAction() // 输出：按钮点击后的逻辑

// NOTE:Lambda 虽然写法不一样，但和常规函数的核心能力完全相同 ——能执行一段逻辑，只是它没有名字（匿名）、更轻便，适合临时传递（比如作为函数参数）。

// --------------------------------------------------------------

// 自定义函数：仅接收一个函数类型参数（模拟点击事件）
fun setOnClick(action: () -> Unit) {
    println("按钮被点击，执行逻辑")
    action() // 执行传入的点击逻辑
}

// 完整写法（无语法糖）
setOnClick({ println("按钮点击后的逻辑") })
// 把Lambda传给setOnClick，等价于把“匿名函数”传给参数
setOnClick { println("按钮点击后的逻辑") }

// 执行过程拆解：
// 1. 调用setOnClick，把Lambda赋值给参数action；
// 2. setOnClick内部执行action()；
// 3. action() 就是执行Lambda里的 println 逻辑，最终输出文字。

// NOTE:等价于用常规函数的写法（只是没人这么写，因为太繁琐）：
// 1. 定义常规函数
fun btnClickLogic() {
    showToast("按钮被点击了")
}

// NOTE:2. 把函数传给setOnClickListener（用::引用函数）
binding.btnClick.setOnClickListener(::btnClickLogic)

// { println("按钮点击后的逻辑") } 是 Lambda 表达式，不是常规具名函数，但本质是「匿名函数」，能执行逻辑、能作为参数传递；
// Lambda 省略了常规函数的 fun 关键字和名字，只用大括号包裹执行逻辑，是 Kotlin 简化 “函数传函数” 的语法；
// Android 中点击事件、协程、回调等场景用 Lambda，核心是因为它轻便，不用单独定义一个具名函数。