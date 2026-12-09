/*
 * AppPlugin v2.0.0 — 用户可见菜单采集；单脚本接入，框架与 Store 均非必需。
 *
 * 默认：<script src="/plugins/app-plugin.js" data-menu-selector="#sidebar"></script>
 * 菜单出现后打印，变化去重上报；菜单消失后清空。默认不判断登录、不读取 Store。
 * 折叠/懒加载菜单仅在实际显示后采集，不主动展开、点击或跳转。
 * 快照反映当前视口及滚动容器内可见的菜单，滚动后自动更新。
 *
 * DOM 配置：
 *   data-menu-selector       自动选择 [data-app-menu]、[role=menu/menubar]、nav
 *   data-menu-item-selector  可选：自定义菜单项选择器（默认支持 ARIA、链接、Ant/Element）
 *   data-menu-label-selector 可选：菜单项内的标题选择器
 *   data-app-selector        #app（只用于可选的 Vue 2/3 router/适配器发现）
 *   data-poll-interval       1000，最小 500ms；DOM 变更、窗口变化也触发采集
 *   data-settle-delay        200，合并短时间内的菜单变更
 *
 * 完整权限增强（默认关闭）：
 *   data-permission-adapter="store" 启用 Pinia/Vuex/根组件状态适配器。
 *   data-user-store="user"、data-menu-field="userMenus"、data-permission-field="permissions"
 *   data-user-id-field="userId"、data-user-name-field="userName"
 *   data-auth-cookie="nuctechToken" 或 data-auth-field="isLoggedIn"（后者优先）
 *   data-ready-field="permissionsLoaded" 可明确异步权限就绪时机。
 *   data-allow-empty="true" 允许合法空权限；建议同时配置 ready-field。
 *   字段相对用户模块，$. 开头相对整个 Store，getters. 开头读取 Vuex getter。
 *   Store 字段仅在显式选择 store 适配器时读取，授权范围标记为 adapter-provided。
 *
 * 自定义适配器：AppPlugin.registerAdapter('my-adapter', {
 *   collect: function (context) {
 *     return { authenticated: true, ready: true, user: { id: 1, name: 'demo' },
 *       menus: [], permissions: [], coverage: 'complete' }
 *   },
 *   subscribe: function (context, notify) { return function unsubscribe() {} }
 * })；通过 data-permission-adapter="my-adapter" 选择。
 * collect 同步返回已有状态；异步数据由适配器缓存并通过 notify 通知，不在 collect 内请求。
 * context 提供 framework、app、vm、router 和 findStore(id)。插件不打印 context。
 *
 * 上报：[AppPlugin] menu-report 日志，以及 window 的 app-plugin:report 事件。
 * source=dom、coverage=visible-only 始终描述 menus；完整授权位于独立 authorization。
 * DOM 不可可靠判断登录，默认 authentication=unknown、user=null、authorization=null。
 * router 只补充与已发现菜单唯一匹配的信息，绝不据此增加授权菜单。
 * 不发送网络请求，过滤凭据字段，URL 不包含查询参数或片段。
 *
 * API：getSnapshot()/getUserContext()、getRouter()、getStatus()、refresh()、reportNow()、
 *      registerAdapter(name, adapter)、destroy()。getSnapshot 只读；refresh 异步触发。
 * Vue 自动发现依赖 __vue_app__/__vue__；可见菜单采集不依赖它们。
 * iframe、Shadow DOM、canvas 菜单不在默认扫描范围内；自动选择器不足时请配置菜单区域。
 */
;(function (global, document) {
  'use strict'

  if (global.AppPlugin) {
    if (global.AppPlugin.__appPermissionPlugin) global.AppPlugin.refresh()
    return
  }

  console.log('AppPlugin v2.0.0 — 用户可见菜单采集；单脚本接入，框架与 Store 均非必需。')

  var script = document.currentScript
  var destroyed = false
  var context = null
  var storeBinding = null
  var routerBinding = null
  var activeAdapter = null
  var adapterBinding = null
  var stopStore = null
  var stopRouter = null
  var pollTimer = null
  var syncTimer = null
  var domObserver = null
  var snapshot = null
  var signature = ''
  var reportedSession = ''
  var lastWarning = ''
  var forceNext = false
  var adapters = Object.create(null)
  var status = { state: 'waiting-menu', framework: null, adapter: 'disabled', lastReportAt: null }

  function attribute(name, fallback) {
    var value = script ? script.getAttribute('data-' + name) : null
    return value === null ? fallback : value
  }
  function numberAttribute(name, fallback, minimum) {
    var value = Number(attribute(name, String(fallback)))
    return isFinite(value) ? Math.max(minimum, value) : fallback
  }
  var config = {
    menuSelector: attribute('menu-selector', '[data-app-menu], [role="menu"], [role="menubar"], nav'),
    itemSelector: attribute('menu-item-selector', '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"], .ant-menu-submenu-title, .el-submenu__title, a[href]'),
    labelSelector: attribute('menu-label-selector', ''),
    selector: attribute('app-selector', '#app'),
    adapter: attribute('permission-adapter', ''),
    storeId: attribute('user-store', 'user'),
    menuField: attribute('menu-field', 'userMenus'),
    permissionField: attribute('permission-field', 'permissions'),
    userIdField: attribute('user-id-field', 'userId'),
    userNameField: attribute('user-name-field', 'userName'),
    authCookie: attribute('auth-cookie', 'nuctechToken'),
    authField: attribute('auth-field', ''),
    readyField: attribute('ready-field', ''),
    allowEmpty: attribute('allow-empty', 'false') === 'true',
    pollInterval: numberAttribute('poll-interval', 1000, 500),
    settleDelay: numberAttribute('settle-delay', 200, 0)
  }
  function warn(message) {
    if (lastWarning === message) return
    lastWarning = message
    if (global.console && typeof global.console.warn === 'function') {
      global.console.warn('[AppPlugin] ' + message)
    }
  }

  // 复制数据并去除函数、循环引用和常见凭据字段，避免打印整个响应式 Store。
  function copy(value, parents, depth) {
    if (value === null || typeof value === 'string' || typeof value === 'boolean') return value
    if (typeof value === 'number') return isFinite(value) ? value : null
    if (typeof value !== 'object' || depth > 20 || parents.indexOf(value) !== -1) return undefined
    var nextParents = parents.concat([value])
    var result = Array.isArray(value) ? [] : {}
    var keys = Object.keys(value).slice(0, 5000)
    for (var index = 0; index < keys.length; index++) {
      var key = keys[index]
      if (/token|password|cookie|secret|credential|privatekey/i.test(key)) continue
      // authorization 是本插件的结构化授权范围；原始 Authorization 凭据仍过滤。
      if (/authorization/i.test(key) && !(key === 'authorization' && depth === 0 &&
        (value[key] === null || (value[key] && Array.isArray(value[key].menus) && Array.isArray(value[key].permissions))))) continue
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue
      var item = copy(value[key], nextParents, depth + 1)
      if (item !== undefined) {
        if (Array.isArray(result)) result.push(item)
        else result[key] = item
      }
    }
    return result
  }

  function clone(value) {
    return copy(value, [], 0)
  }

  function readPath(object, path) {
    if (!object || !path) return undefined
    var parts = path.split('.')
    for (var index = 0; index < parts.length; index++) {
      if (parts[index] === '__proto__' || parts[index] === 'constructor' || parts[index] === 'prototype') return undefined
    }
    if (Object.prototype.hasOwnProperty.call(object, path)) return object[path]
    var value = object
    for (var cursor = 0; cursor < parts.length; cursor++) {
      if (value === null || value === undefined) return undefined
      value = value[parts[cursor]]
    }
    return value
  }

  function field(binding, name) {
    if (name.indexOf('$.') === 0) return readPath(binding.rootState(), name.slice(2))
    if (name.indexOf('getters.') === 0) return readPath(binding.store.getters, name.slice(8))
    return readPath(binding.userState(), name)
  }

  function cookie(name) {
    if (!name) return ''
    var entries = document.cookie.split(';')
    for (var index = 0; index < entries.length; index++) {
      var entry = entries[index].replace(/^\s+/, '')
      var equal = entry.indexOf('=')
      if (equal !== -1 && entry.slice(0, equal) === name) return entry.slice(equal + 1)
    }
    return ''
  }

  function auth(binding) {
    var value = config.authField ? field(binding, config.authField) : cookie(config.authCookie)
    return { active: !!value, key: value ? String(value) : '' }
  }

  function appAt(element) {
    if (!element) return null
    if (element.__vue_app__) {
      var app = element.__vue_app__
      var properties = app.config.globalProperties
      var vnode = element._vnode
      var instance = vnode && vnode.component ? vnode.component.proxy : null
      return { app: app, vm: instance, properties: properties, framework: 'vue3', version: app.version || '' }
    }
    if (element.__vue__) {
      var vm = element.__vue__.$root || element.__vue__
      var options = vm.$options
      return { app: vm, vm: vm, properties: vm, framework: 'vue2', version: options && options._base ? options._base.version : '' }
    }
    return null
  }

  function discoverApp() {
    var root = document.querySelector(config.selector)
    var found = appAt(root)
    if (found) return found
    // Vue 2 可能替换原始挂载节点，导致 #app 不再存在。
    var candidates = root ? root.querySelectorAll('*') : []
    for (var index = 0; index < Math.min(candidates.length, 500); index++) {
      found = appAt(candidates[index])
      if (found) return found
    }
    if (script && script.getAttribute('data-app-selector') !== null) return null
    var bodyChildren = document.body ? document.body.children : []
    for (var cursor = 0; cursor < bodyChildren.length; cursor++) {
      found = appAt(bodyChildren[cursor])
      if (found) return found
    }
    return null
  }

  function discoverStore(app, storeId) {
    var selectedStore = storeId === undefined ? config.storeId : storeId
    var properties = app.properties
    var pinia = properties.$pinia
    if (pinia && pinia._s && typeof pinia._s.get === 'function') {
      var piniaStore = pinia._s.get(selectedStore)
      if (piniaStore) return {
        type: 'pinia', store: piniaStore,
        userState: function () { return piniaStore.$state },
        rootState: function () { return pinia.state.value }
      }
    }
    var vuex = properties.$store
    if (vuex && vuex.state) return {
      type: 'vuex', store: vuex,
      userState: function () { return selectedStore ? readPath(vuex.state, selectedStore) || vuex.state : vuex.state },
      rootState: function () { return vuex.state }
    }
    if (app.vm && app.vm.$data) return {
      type: 'component', store: app.vm,
      userState: function () { return selectedStore ? readPath(app.vm.$data, selectedStore) || app.vm.$data : app.vm.$data },
      rootState: function () { return app.vm.$data }
    }
    return null
  }


  function matches(element, selector) {
    var method = element.matches || element.msMatchesSelector || element.webkitMatchesSelector
    return method ? method.call(element, selector) : false
  }

  function visible(element) {
    if (!element || !element.getClientRects().length) return false
    var bounds = element.getBoundingClientRect()
    var left = Math.max(0, bounds.left)
    var top = Math.max(0, bounds.top)
    var right = Math.min(global.innerWidth || document.documentElement.clientWidth, bounds.right)
    var bottom = Math.min(global.innerHeight || document.documentElement.clientHeight, bounds.bottom)
    var cursor = element
    while (cursor && cursor.nodeType === 1) {
      if (cursor.hidden || cursor.getAttribute('aria-hidden') === 'true') return false
      var style = global.getComputedStyle(cursor)
      if (style.display === 'none' || style.visibility === 'hidden' || style.visibility === 'collapse' || Number(style.opacity) === 0) return false
      var rect = cursor.getBoundingClientRect()
      if (cursor !== element) {
        if (/hidden|clip|auto|scroll/.test(style.overflowX || style.overflow)) {
          left = Math.max(left, rect.left)
          right = Math.min(right, rect.right)
        }
        if (/hidden|clip|auto|scroll/.test(style.overflowY || style.overflow)) {
          top = Math.max(top, rect.top)
          bottom = Math.min(bottom, rect.bottom)
        }
      }
      if (right <= left || bottom <= top) return false
      cursor = cursor.parentElement
    }
    return bounds.width > 0 && bounds.height > 0
  }

  function menuRoots() {
    var candidates = Array.prototype.slice.call(document.querySelectorAll(config.menuSelector))
    var roots = candidates.filter(function (element) {
      return visible(element) && !candidates.some(function (parent) { return parent !== element && parent.contains(element) && visible(parent) })
    })
    // 通过 ARIA 关联已展开、渲染到 body 的弹出子菜单，不主动操作 UI。
    roots.slice().forEach(function (root) {
      var controls = root.querySelectorAll('[aria-controls]')
      for (var index = 0; index < controls.length; index++) {
        if (!visible(controls[index]) || controls[index].getAttribute('aria-expanded') === 'false') continue
        var ids = controls[index].getAttribute('aria-controls').split(/\s+/)
        for (var cursor = 0; cursor < ids.length; cursor++) {
          var target = document.getElementById(ids[cursor])
          if (target && visible(target) && !roots.some(function (parent) { return parent.contains(target) })) roots.push(target)
        }
      }
    })
    return roots
  }

  function wrapper(element, root) {
    var cursor = element
    while (cursor && cursor !== root) {
      if (cursor.tagName === 'LI') return cursor
      if (cursor !== element && element.tagName === 'A' && matches(cursor, '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]')) return cursor
      if (cursor !== element && matches(cursor, '[role="menu"], [role="menubar"], ul, ol')) break
      cursor = cursor.parentElement
    }
    return element
  }

  function label(element) {
    var explicit = element.getAttribute('data-menu-label') || element.getAttribute('aria-label')
    if (explicit) return explicit.replace(/\s+/g, ' ').trim()
    var title = config.labelSelector ? element.querySelector(config.labelSelector) : element.querySelector('.ant-menu-title-content')
    function text(node, owner) {
      if (node.nodeType === 3) return node.nodeValue
      if (node.nodeType !== 1) return ''
      if (node !== owner && (matches(node, 'ul, ol, [role="menu"], [role="menubar"], [role="menuitem"], svg, script, style, .ant-menu-item-icon') || !visible(node))) return ''
      var value = ''
      for (var index = 0; index < node.childNodes.length; index++) value += text(node.childNodes[index], owner)
      return value
    }
    var source = title && visible(title) ? title : element
    return text(source, source).replace(/\s+/g, ' ').trim()
  }

  function menuPath(element) {
    var anchor = matches(element, 'a[href]') ? element : element.querySelector('a[href]')
    var raw = element.getAttribute('data-route') || element.getAttribute('data-path') || (anchor ? anchor.getAttribute('href') : '')
    if (!raw || /^javascript:|^data:|^vbscript:|^mailto:|^tel:/i.test(raw)) return null
    if (raw.indexOf('#/') === 0) return { path: raw.slice(1).split(/[?#]/)[0], external: false }
    if (raw.charAt(0) === '#') return null
    var link = document.createElement('a')
    link.href = raw
    if (link.protocol !== 'http:' && link.protocol !== 'https:') return null
    var external = link.host !== global.location.host || link.protocol !== global.location.protocol
    var path = link.hash.indexOf('#/') === 0 && !external ? link.hash.slice(1).split(/[?#]/)[0] : link.pathname
    return { path: external ? link.protocol + '//' + link.host + path : path, external: external }
  }

  function routes() {
    if (!routerBinding) return []
    if (typeof routerBinding.getRoutes === 'function') return routerBinding.getRoutes()
    var found = []
    function visit(items, parent) {
      if (!Array.isArray(items)) return
      items.forEach(function (route) {
        var path = route.path || ''
        if (path.charAt(0) !== '/') path = (parent || '').replace(/\/$/, '') + '/' + path
        found.push({ name: route.name, path: path, meta: route.meta })
        visit(route.children, path)
      })
    }
    visit(routerBinding.options ? routerBinding.options.routes : [], '')
    return found
  }

  function routeFor(item, registeredRoutes) {
    if (item.external) return null
    var matchesBy = 'path'
    var candidates = item.path ? registeredRoutes.filter(function (route) { return route.path === item.path }) : []
    if (!item.path) {
      matchesBy = 'label'
      candidates = registeredRoutes.filter(function (route) { return route.meta && route.meta.title === item.label })
    }
    if (candidates.length !== 1) return null
    return { name: candidates[0].name === undefined ? null : String(candidates[0].name), path: candidates[0].path, matchedBy: matchesBy }
  }

  function collectMenus() {
    var roots = menuRoots()
    var records = []
    var registeredRoutes = routes()
    roots.forEach(function (root) {
      var elements = Array.prototype.slice.call(root.querySelectorAll(config.itemSelector))
      if (matches(root, config.itemSelector)) elements.unshift(root)
      elements.slice(0, 2000).forEach(function (element) {
        if (!visible(element)) return
        var owner = wrapper(element, root)
        if (records.some(function (entry) { return entry.wrapper === owner })) return
        var title = label(element)
        if (!title) return
        var target = menuPath(element)
        var expanded = element.getAttribute('aria-expanded')
        var item = {
          label: title, path: target ? target.path : null, external: target ? target.external : false,
          disabled: element.getAttribute('aria-disabled') === 'true' || !!element.disabled || /(^|\s)(is-disabled|[^ ]*-disabled)(\s|$)/.test(element.className || ''),
          expanded: expanded === null ? null : expanded === 'true', children: []
        }
        item.route = routeFor(item, registeredRoutes)
        records.push({ element: element, wrapper: owner, root: root, item: item })
      })
    })
    var result = []
    records.forEach(function (record) {
      var parent = null
      records.forEach(function (candidate) {
        if (candidate === record) return
        if (candidate.wrapper.contains(record.wrapper) && (!parent || parent.wrapper.contains(candidate.wrapper))) parent = candidate
        var controls = candidate.element.getAttribute('aria-controls') || ''
        if (!parent && record.root.id && controls.split(/\s+/).indexOf(record.root.id) !== -1) parent = candidate
      })
      if (parent) parent.item.children.push(record.item)
      else result.push(record.item)
    })
    return result
  }

  var storeAdapter = {
    collect: function () {
      if (!storeBinding) return { ready: false }
      var login = auth(storeBinding)
      if (!login.active) return { authenticated: false, ready: true }
      if (config.readyField && !field(storeBinding, config.readyField)) return { authenticated: true, ready: false }
      var menus = field(storeBinding, config.menuField)
      var permissions = config.permissionField ? field(storeBinding, config.permissionField) : []
      var ready = Array.isArray(menus) && (config.allowEmpty || menus.length > 0) &&
        (!config.permissionField || (Array.isArray(permissions) && (config.allowEmpty || permissions.length > 0)))
      return { authenticated: true, ready: !!ready, sessionKey: login.key,
        user: { id: field(storeBinding, config.userIdField), name: field(storeBinding, config.userNameField) },
        menus: menus, permissions: permissions, coverage: 'adapter-provided' }
    }
  }

  function adapterContext() {
    return {
      framework: context ? context.framework : null, app: context ? context.app : null,
      vm: context ? context.vm : null, router: routerBinding,
      findStore: function (id) {
        if (!context) return null
        return discoverStore(context, id)
      }
    }
  }

  function cleanup(callback) {
    try { if (typeof callback === 'function') callback() } catch (error) { warn('清理插件监听失败。') }
  }

  function connect() {
    var next = discoverApp()
    var router = next ? next.properties.$router || null : null
    var binding = config.adapter === 'store' && next ? discoverStore(next) : null
    var adapter = config.adapter === 'store' ? storeAdapter : adapters[config.adapter] || null
    var identity = binding ? binding.store : adapter
    if ((context ? context.app : null) !== (next ? next.app : null) || routerBinding !== router || activeAdapter !== adapter || adapterBinding !== identity) {
      cleanup(stopStore); cleanup(stopRouter)
      stopStore = null; stopRouter = null
      context = next; routerBinding = router; storeBinding = binding; activeAdapter = adapter; adapterBinding = identity
      if (router && typeof router.afterEach === 'function') stopRouter = router.afterEach(scheduleCollect)
      if (config.adapter === 'store' && binding) {
        if (binding.type === 'pinia' && typeof binding.store.$subscribe === 'function') stopStore = binding.store.$subscribe(scheduleCollect, { detached: true, flush: 'post' })
        else if (binding.type === 'vuex' && typeof binding.store.subscribe === 'function') stopStore = binding.store.subscribe(scheduleCollect)
        else if (binding.type === 'component' && typeof binding.store.$watch === 'function') stopStore = binding.store.$watch(function () { return binding.userState() }, scheduleCollect, { deep: true })
      } else if (adapter && typeof adapter.subscribe === 'function') {
        try { stopStore = adapter.subscribe(adapterContext(), scheduleCollect) } catch (error) { warn('权限适配器订阅失败，可见菜单采集继续运行。') }
      }
      reportedSession = ''
    }
    status.framework = next ? next.framework : null
    status.adapter = !config.adapter ? 'disabled' : !adapter ? 'waiting-adapter' : config.adapter === 'store' && !binding ? 'waiting-store' : 'connected'
  }

  function emit(payload) {
    if (global.console && typeof global.console.log === 'function') global.console.log('[AppPlugin] menu-report', clone(payload))
    if (typeof global.CustomEvent === 'function') global.dispatchEvent(new global.CustomEvent('app-plugin:report', { detail: clone(payload) }))
  }

  function collect(force) {
    if (destroyed) return null
    try { connect() } catch (error) { warn('无法自动发现 Vue 应用，可见菜单采集继续运行。') }
    var data = { source: 'dom', coverage: 'visible-only', framework: context ? context.framework : null,
      menus: collectMenus(), authentication: 'unknown', user: null, authorization: null }
    var nextSession = ''
    if (activeAdapter && (config.adapter !== 'store' || storeBinding)) {
      try {
        var extra = activeAdapter.collect(adapterContext())
        if (extra && typeof extra.then === 'function') {
          if (typeof extra.catch === 'function') extra.catch(function () {})
          throw new Error('async-adapter')
        }
        if (extra && extra.authenticated === false) {
          data.authentication = 'anonymous'
          data.menus = []
        } else if (extra && extra.authenticated === true && extra.ready !== false && Array.isArray(extra.menus) && Array.isArray(extra.permissions)) {
          data.authentication = 'authenticated'
          data.user = clone(extra.user || null)
          data.authorization = { source: 'adapter:' + config.adapter,
            coverage: extra.coverage === 'complete' ? 'complete' : 'adapter-provided',
            menus: clone(extra.menus), permissions: clone(extra.permissions) }
          nextSession = extra.sessionKey ? String(extra.sessionKey) : ''
          status.adapter = 'ready'
        } else status.adapter = 'waiting-permissions'
      } catch (error) {
        status.adapter = 'error'
        warn('权限适配器应同步返回已缓存的权限快照；适配失败不影响可见菜单采集。')
      }
    }
    var nextSignature = JSON.stringify(data)
    var event = !snapshot || snapshot.menus.length === 0 ? 'menus-ready' : 'menus-change'
    if (snapshot && data.menus.length === 0 && snapshot.menus.length > 0) event = 'menus-cleared'
    if (data.authentication === 'authenticated') {
      if (!snapshot || snapshot.authentication !== 'authenticated' || (nextSession && reportedSession !== nextSession)) event = 'login'
      else if (JSON.stringify(snapshot.user) !== JSON.stringify(data.user)) event = 'user-change'
      else if (JSON.stringify(snapshot.authorization) !== JSON.stringify(data.authorization)) event = 'permissions-change'
    } else if (snapshot && snapshot.authentication === 'authenticated' && data.authentication === 'anonymous') event = 'logout'
    status.state = data.menus.length || data.authorization ? 'ready' : 'waiting-menu'
    if (!snapshot && data.menus.length === 0 && !data.authorization) return null
    if (force || signature !== nextSignature || (nextSession && reportedSession !== nextSession)) {
      snapshot = data; signature = nextSignature; reportedSession = nextSession
      status.lastReportAt = new Date().toISOString()
      var report = clone(data)
      report.event = force ? 'manual' : event
      report.timestamp = status.lastReportAt
      emit(report)
    }
    return clone(snapshot)
  }

  function safeCollect(force) {
    try { return collect(force) } catch (error) {
      status.state = 'error'
      warn('菜单采集失败，请检查菜单区域、菜单项及标题选择器。')
      return null
    }
  }

  function scheduleCollect() {
    if (destroyed || syncTimer !== null) return
    syncTimer = global.setTimeout(function () {
      syncTimer = null
      var forced = forceNext
      forceNext = false
      safeCollect(forced)
    }, config.settleDelay)
  }

  function destroy() {
    if (destroyed) return
    destroyed = true
    global.clearInterval(pollTimer)
    global.clearTimeout(syncTimer)
    if (domObserver) domObserver.disconnect()
    global.removeEventListener('resize', scheduleCollect)
    global.removeEventListener('scroll', scheduleCollect, true)
    cleanup(stopStore); cleanup(stopRouter)
    snapshot = null; context = null; storeBinding = null; routerBinding = null
    status.state = 'destroyed'
  }

  global.AppPlugin = {
    __appPermissionPlugin: true, version: '2.0.0',
    getRouter: function () { return destroyed ? null : routerBinding },
    getSnapshot: function () { return clone(snapshot) },
    getUserContext: function () { return clone(snapshot) },
    getStatus: function () { return clone(status) },
    refresh: scheduleCollect,
    reportNow: function () { forceNext = true; scheduleCollect() },
    registerAdapter: function (name, adapter) {
      if (destroyed) return
      if (!name || name === 'store' || !adapter || typeof adapter.collect !== 'function') throw new Error('适配器需要有效名称和 collect 方法，store 为保留名称')
      adapters[name] = adapter
      scheduleCollect()
    },
    destroy: destroy
  }
  if (typeof global.MutationObserver === 'function' && document.documentElement) {
    domObserver = new global.MutationObserver(scheduleCollect)
    domObserver.observe(document.documentElement, { childList: true, subtree: true, characterData: true,
      attributes: true, attributeFilter: ['class', 'style', 'hidden', 'aria-hidden', 'aria-expanded', 'aria-label', 'aria-disabled', 'aria-controls', 'href', 'data-route', 'data-path', 'data-menu-label'] })
  }
  global.addEventListener('resize', scheduleCollect)
  global.addEventListener('scroll', scheduleCollect, true)
  pollTimer = global.setInterval(scheduleCollect, config.pollInterval)
  scheduleCollect()
})(window, document)
