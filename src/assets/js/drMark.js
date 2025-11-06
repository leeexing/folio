/* eslint-disable */
// @ts-nocheck

/**
 * 图像tip位置标记
 * author： leeing
 * time： 2018-12-19 08:59
 */
export class DrMark {
  constructor (options) {
    let defaultOpts = {
      mode: 'image', // or canvas
      cacheMemory: true,
      cacheCount: 100,
      containerId: 'image-container',
      strokeColor: '#f00',
      maxScale: 5,
      minScale: 0.5,
      drHeight: 400,
      mobileSelectMode: false
    }
    this.options = Object.assign(defaultOpts, options)
    this.container = document.getElementById(this.options.containerId)
    this.imageUrls = []
    this.imageDatas = []
    let domRect = this.container.getBoundingClientRect()
    this.containerW = domRect.width
    this.containerH = domRect.height
    this.containerLeft = domRect.left
    this.containerTop = domRect.top
    this.initWidth = this.width = domRect.width
    this.initHeight = this.height = domRect.height
    this.renderData = null
    this.scale = 1
    this.zoomOfImage = 1
    this.dx = 0
    this.dy = 0
    this.index = 0
    this.startClientX1 = 0
    this.startClientX2 = 0
    this.moveClientX1 = 0
    this.moveClientX2 = 0
    this.init()
    this.attachEvent()
  }
  init () {
    // - 0-1: 代表图片上的端点
    this.processRect = [0, 0, 1, 1]
    // -处理鼠标事件只能有一次响应
    this.addedContainerListeners = {}
    this.addedOverlapCanvasListeners = {}
    // - 兼容手机端的控制变量
    this.isMobile = this.isMobileDevice()
    this.mobileSelectMode = this.options.mobileSelectMode // -手机端没有鼠标中键的概念，需要切换模式
    this.isZoomOnMobile = false // - 手机端缩放是通过两个手指缩放实现的。逻辑需要单独处理
    this.userSelectRegion = null
    this.userMarkedRectangles = [] // 标记框 类型 等数据组合
    // containerCanvas用来显示图像
    this.containerCanvas = document.getElementById('drcanvas')
    this.containerCanvas.width = this.width
    this.containerCanvas.height = this.height
    this.containerCanvas.context = this.containerCanvas.getContext('2d') // getContext('2d')  可用于在画布上绘制文本、线条、矩形、圆形等等。
    this.container.style.position = 'relative'
    // -上层canvas   overlappedCanvas 用来画框 文字
    this.overlappedCanvas = document.createElement('canvas')
    this.overlappedCanvas.width = this.width
    this.overlappedCanvas.height = this.height
    this.container.appendChild(this.overlappedCanvas)
    this.overlappedCanvas.style.position = 'absolute'
    this.overlappedCanvas.style.left = 0
    this.overlappedCanvas.style.top = 0
    this.overlappedCanvas.context = this.overlappedCanvas.getContext('2d')
    // -离线绘制canvas
    this.offlineCanvas = document.createElement('canvas')
    this.offlineCanvas.width = this.width
    this.offlineCanvas.height = this.height
    this.offlineCanvas.context = this.offlineCanvas.getContext('2d')
  }
  // 向容器中添加事件:下层canvas，主要用于图像、嫌疑框、Tip 图像的渲染
  addContainerListenerIfNone (eventType, fun) {
    if (this.addedContainerListeners[eventType]) return
    this.addedContainerListeners[eventType] = fun
    if (this.Container !== undefined) {
      this.Container.addEventListener(eventType, fun)
    } else {
      throw new Error('容器尚未设置: ' + eventType)
    }
  }
  // -向重叠的canvas添加事件
  addOverlapListenerIfNone (eventType, fun) {
    if (this.addedOverlapCanvasListeners[eventType]) return
    this.addedOverlapCanvasListeners[eventType] = fun
    if (this.overlappedCanvas !== undefined) {
      this.overlappedCanvas.addEventListener(eventType, fun)
    } else {
      throw new Error('容器尚未设置: ' + eventType)
    }
  }
  // 获取鼠标或者手指touch触碰的位置 @e: mouseevnet,touchevent
  getClientPos (e) {
    let clientX = this.isMobile ? e.touches[0].clientX : e.clientX
    let clientY = this.isMobile ? e.touches[0].clientY : e.clientY
    return [clientX, clientY]
  }
  // 获取鼠标在页面上的位置
  getPagePos (e) {
    let pageX = this.isMobile ? e.touches[0].pageX : e.pageX
    let pageY = this.isMobile ? e.touches[0].pageY : e.pageY
    return [pageX, pageY]
  }
  // 设置是否为标记模式
  setMobileSelectMode (value) {
    this.mobileSelectMode = value
    // 绘制标记框 删除按钮 和文字
    this.drawUserMarkedRectangles()
  }
  setMobileZoomMode (value) {
    this.isZoomOnMobile = value
  }
  // 获取鼠标在PC或者Mobile端的事件名
  getMouseOrTouchEventName (eventname) {
    var eventnamePc = []
    var eventnameMobile = []
    eventnamePc['mousedown'] = 'mousedown'
    eventnamePc['mousemove'] = 'mousemove'
    eventnamePc['mouseup'] = 'mouseup'
    eventnamePc['mouseout'] = 'mouseout'
    eventnamePc['mousewheel'] = window.document.mozFullScreen === undefined ? 'mousewheel' : 'DOMMouseScroll'
    eventnamePc['touchstart'] = 'touchstart'
    eventnamePc['touchmove'] = 'touchmove'
    eventnamePc['touchend'] = 'touchend'
    eventnameMobile['mousedown'] = 'touchstart'
    eventnameMobile['mousemove'] = 'touchmove'
    eventnameMobile['mouseup'] = 'touchend'
    eventnameMobile['mousewheel'] = window.document.mozFullScreen === undefined ? 'mousewheel' : 'DOMMouseScroll'
    return this.isMobile ? eventnameMobile[eventname] : eventnamePc[eventname]
  }
  // -监听页面操作
  attachEvent () {
    let sliceMouseTrackPosition = {
      x: -100000,
      y: -100000,
      startX: -100000,
      startY: -100000
    }
    this.isLeftMouseDown = false
    this.isRightMouseDown = false
    // -禁止鼠标右键
    this.container.oncontextmenu = function disableContextMenu () {
      event.returnValue = false
    }
    // *==========================【分割线·上】====================================
    this.overlappedCanvas.addEventListener(this.getMouseOrTouchEventName('mousedown'), e => {
      e.preventDefault()
      e.returnValue = false
      if (this.isMobile && !this.mobileSelectMode) {
        this.checkRemoveRectangle(e) // 检测是否点击删除键按钮，并删除
        return
      }
      if (e.which === 1) {
        this.isLeftMouseDown = true
        this.checkRemoveRectangle(e)
      } else if (e.which === 2 || (this.isMobile && this.mobileSelectMode)) {
        this.isMiddleBtn = true
        this.overlappedCanvas.context.clearRect(
          0,
          0,
          this.overlappedCanvas.width,
          this.overlappedCanvas.height
        )
        let boundingBox = this.overlappedCanvas.getBoundingClientRect()
        let offsetX = boundingBox.left
        let offsetY = boundingBox.top
        let clientPos = this.getClientPos(e)
        let relativeX = clientPos[0] - offsetX
        let relativeY = clientPos[1] - offsetY
        // -保存当前鼠标点
        sliceMouseTrackPosition.startX = relativeX
        sliceMouseTrackPosition.startY = relativeY
        // -碰撞检测
        this.overlappedCanvas.checkBox = { minX: 10000, minY: 10000, maxX: -10000, maxY: -10000 }
        if (this.overlappedCanvas.checkBox.minX > relativeX) this.overlappedCanvas.checkBox.minX = relativeX
        if (this.overlappedCanvas.checkBox.maxX < relativeX) this.overlappedCanvas.checkBox.maxX = relativeX
        if (this.overlappedCanvas.checkBox.minY > relativeY) this.overlappedCanvas.checkBox.minY = relativeY
        if (this.overlappedCanvas.checkBox.maxY < relativeY) this.overlappedCanvas.checkBox.maxY = relativeY
      } else {
        this.checkRemoveRectangle(e)
      }
    }, false)

    this.overlappedCanvas.addEventListener(this.getMouseOrTouchEventName('mousemove'), e => {
      if (this.isMobile && !this.mobileSelectMode) return // 上层只有来标记框，除此之外，不做任何操作
      var boundingBox = this.overlappedCanvas.getBoundingClientRect()
      var offsetX = boundingBox.left
      var offsetY = boundingBox.top
      var clientPos = this.getClientPos(e)
      var relativeX = clientPos[0] - offsetX
      var relativeY = clientPos[1] - offsetY
      sliceMouseTrackPosition.x = relativeX
      sliceMouseTrackPosition.y = relativeY

      if (e.which === 2 || this.isMiddleBtn || this.isMobile) {
        this.overlappedCanvas.context.clearRect(
          0,
          0,
          this.overlappedCanvas.width,
          this.overlappedCanvas.height
        )
        // this.drawUserMarkedRectangles()
        this.overlappedCanvas.context.strokeStyle = '#ff0000'
        this.overlappedCanvas.context.lineWidth = 2
        this.overlappedCanvas.context.beginPath()
        this.overlappedCanvas.context.moveTo(sliceMouseTrackPosition.startX, sliceMouseTrackPosition.startY)
        this.overlappedCanvas.context.lineTo(sliceMouseTrackPosition.startX, sliceMouseTrackPosition.y)
        this.overlappedCanvas.context.lineTo(sliceMouseTrackPosition.x, sliceMouseTrackPosition.y)
        this.overlappedCanvas.context.lineTo(sliceMouseTrackPosition.x, sliceMouseTrackPosition.startY)
        this.overlappedCanvas.context.lineTo(sliceMouseTrackPosition.startX, sliceMouseTrackPosition.startY)
        this.overlappedCanvas.context.stroke()
        if (this.overlappedCanvas.checkBox.minX > relativeX) this.overlappedCanvas.checkBox.minX = relativeX
        if (this.overlappedCanvas.checkBox.maxX < relativeX) this.overlappedCanvas.checkBox.maxX = relativeX
        if (this.overlappedCanvas.checkBox.minY > relativeY) this.overlappedCanvas.checkBox.minY = relativeY
        if (this.overlappedCanvas.checkBox.maxY < relativeY) this.overlappedCanvas.checkBox.maxY = relativeY
      } else if (this.enableMouseMoveDensity && this.mouseMoveCallback !== undefined) {
        var pixelInfo = this.getPixelData(relativeX, relativeY)
        this.mouseMoveCallback(pixelInfo)
      }
    }, false)

    this.overlappedCanvas.addEventListener(this.getMouseOrTouchEventName('mouseup'), e => {
      if (e.which === 2 || this.isMiddleBtn || (this.isMobile && this.mobileSelectMode)) {
        this.isMiddleBtn = false
        this.isLeftMouseDown = false
        let selectRegion = {
          left: this.overlappedCanvas.checkBox.minX,
          top: this.overlappedCanvas.checkBox.minY,
          right: this.overlappedCanvas.checkBox.maxX,
          bottom: this.overlappedCanvas.checkBox.maxY
        }
        let regionX = selectRegion.right - selectRegion.left
        let regionY = selectRegion.bottom - selectRegion.top
        let region = regionX * regionY
        if ((regionX > 1) && (regionY > 1) && (region > 1)) {
          // -嫌疑框在图像上的相对位置
          this.userSelectRegion = this.toImageCoordinateNum(
            selectRegion.left,
            selectRegion.top,
            selectRegion.right,
            selectRegion.bottom
          )
          // 面积太小直接丢弃
          if (this.validateSelectRegion() && this.middleMouseSelectCallback) {
            this.userMarkedRectangles.push([...this.userSelectRegion])
            let len = this.userMarkedRectangles.length
            this.drawUserMarkedRectangles()
            this.middleMouseSelectCallback(this.userSelectRegion, len)
          } else {
            this.drawUserMarkedRectanglesWhenInvalidateMark()
          }
        } else {
          this.drawUserMarkedRectanglesWhenInvalidateMark()
        }
      }
    }, false)

    // *==========================【分割线·下】====================================

    // !下层canvas
    this.container.addEventListener(this.getMouseOrTouchEventName('mousedown'), event => {
      event.preventDefault()
      event.returnValue = false
      if (event.which === 1 || (this.isMobile && !this.mobileSelectMode)) {
        this.isLeftMouseDown = true
        this.containerCanvas.startX = this.dx
        this.containerCanvas.startY = this.dy
        this.container.startMouseDownPos = this.getPagePos(event) // +[e.pageX, e.pageY]
      }
    }, false)

    this.container.addEventListener(this.getMouseOrTouchEventName('mousemove'), event => {
      if (this.isLeftMouseDown && !this.isZoomOnMobile) {
        let [offsetX, offsetY] = this.getPagePos(event) // +[e.pageX, e.pageY]
        let realMoveX = offsetX - this.container.startMouseDownPos[0]
        let realMoveY = offsetY - this.container.startMouseDownPos[1]
        this.dx = this.containerCanvas.startX + realMoveX
        this.dy = this.containerCanvas.startY + realMoveY
        this.loadImageTexture()
        this.drawUserMarkedRectangles()
      }
    }, false)

    this.container.addEventListener(this.getMouseOrTouchEventName('mouseup'), event => {
      if (this.isLeftMouseDown) {

      }
      if (this.isRightMouseDown) {

      }
      this.isLeftMouseDown = false
      this.isRightMouseDown = false
    }, false)

    this.container.addEventListener(this.getMouseOrTouchEventName('mouseout'), event => {
      if (this.isLeftMouseDown) {

      }
      this.isLeftMouseDown = false
      this.isRightMouseDown = false
    }, false)
    this.container.addEventListener(this.getMouseOrTouchEventName('mousewheel'), event => {
      if (event.preventDefault) {
        event.preventDefault()
      }
      event.returnValue = false
      event = event || window.event
      let delta = 0
      if (event.wheelDelta) {
        delta = event.wheelDelta / 120 // 其它浏览器
      } else if (event.detail) {
        delta = -event.detail / 3 // 火狐浏览器
      }
      if (!delta) return
      // -获取之前鼠标点在图像中的相对位置
      let { offsetX, offsetY } = event

      let scaleRatio = delta > 0 ? 1.05 : 0.9
      this.zoomImage(offsetX, offsetY, scaleRatio)
    }, false)
  }
  validateSelectRegion () {
    let [x1, y1, x2, y2] = this.userSelectRegion
    return (x2 - x1) * (y2 - y1) > 0.001
  }
  drawUserMarkedRectanglesWhenInvalidateMark () {
    let len = this.userMarkedRectangles.length
    if (len > 0) {
      this.drawUserMarkedRectangles()
    } else {
      this.clearUserMarkedRectangles()
    }
  }
  zoomImage (offsetX, offsetY, scaleRatio) {
    this.scale *= scaleRatio
    if (this.scale <= this.options.minScale) {
      this.scale = this.options.minScale
      return
    }
    if (this.scale >= this.options.maxScale) {
      this.scale = this.options.maxScale
      return
    }
    let relateX = (offsetX - this.dx) / this.width
    let relateY = (offsetY - this.dy) / this.height

    let dx = relateX * (scaleRatio - 1) * this.width
    let dy = relateY * (scaleRatio - 1) * this.height
    this.dx -= dx
    this.dy -= dy
    this.width = this.initWidth * this.scale
    this.height = this.initHeight * this.scale
    this.loadImageTexture()
    this.drawUserMarkedRectangles()
  }

  // 显示图像
  show (data) {
    // 创建一个Image对象：var a=new Image();    定义Image对象的src: a.src=”xxx.gif”;    这样做就相当于给浏览器缓存了一张图片。
    let imageObj = new Image()
    imageObj.src = typeof data === 'object' ? data.url : data
    imageObj.onload = () => {
      this.render(imageObj, data)
    }
  }
  render (imageObj, data) {
    this.renderData = imageObj
    // 计算图像显示位置
    this.calculatePos(imageObj)
    this.scale = 1
    // 将页面标记框清空
    // this.clearUserMarkedRectangles()
    // 绘制图像
    this.loadImageTexture()
    if (typeof data === 'object') {
      this.userMarkedRectangles = []
      let userMarkedRectangles = []
      data.tags.forEach(item => {
        let position = []
        position.push(item.rectangle.x / this.originImageW)
        position.push(item.rectangle.y / this.originImageH)
        position.push((item.rectangle.x + item.rectangle.width) / this.originImageW)
        position.push((item.rectangle.y + item.rectangle.height) / this.originImageH)
        position.push(item.tag)
        position.push(item.color || '#f00')
        userMarkedRectangles.push(position)
      })
      this.userMarkedRectangles = userMarkedRectangles
    }
    this.drawUserMarkedRectangles()
  }
  // 显示平面图像
  showFlat (data) {
    // 创建一个Image对象：var a=new Image();    定义Image对象的src: a.src=”xxx.gif”;    这样做就相当于给浏览器缓存了一张图片。
    let imageObj = new Image()
    imageObj.src = typeof data === 'object' ? data.url : data
    imageObj.onload = () => {
      this.renderFlat(imageObj, data)
    }
  }
  renderFlat (imageObj, data) {
    this.renderData = imageObj
    // 计算图像显示位置
    this.calculatePos(imageObj)
    this.scale = 1
    // 将页面标记框清空
    // this.clearUserMarkedRectangles()
    // 绘制图像
    this.loadImageTexture()
    if (typeof data === 'object' && data.labelStorage) {
      console.log('data.labelStorage: ', data.labelStorage)
      this.userMarkedRectangles = []
      let userMarkedRectangles = []
      if (data.labelStorage.suspects) {
        data.labelStorage.suspects.forEach(item => {
          let position = []
          position.push(item.rect.x / this.originImageW)
          position.push(item.rect.y / this.originImageH)
          position.push((item.rect.x + item.rect.width) / this.originImageW)
          position.push((item.rect.y + item.rect.height) / this.originImageH)
          position.push(item.tag)
          position.push(item.color || '#f00')
          position.push(item.knowledge)
          position.push(item.category)
          userMarkedRectangles.push(position)
        })
        this.userMarkedRectangles = userMarkedRectangles
      }
    }
    this.drawUserMarkedRectangles()
  }
  // 将页面标记框清空
  clearUserMarkedRectangles () {
    this.userMarkedRectangles.length = 0
    // 绘制标记框 删除按钮 和文字
    // this.drawUserMarkedRectangles()
  }
  // 绘制图像
  loadImageTexture () {
    this.containerCanvas.context.clearRect(0, 0, this.containerW, this.containerH)
    // drawImage() 向画布上绘制图像、画布或视频
    this.containerCanvas.context.drawImage(this.renderData, this.dx, this.dy, this.width, this.height)
  }
  // 绘制标记框 删除按钮 和文字
  drawUserMarkedRectangles (showCloseBtn = true) {
    this.overlappedCanvas.context.clearRect(0, 0, this.containerW, this.containerH)
    this.userMarkedRectangles.forEach(item => {
      let startX = item[0] * this.width + this.dx
      let startY = item[1] * this.height + this.dy
      let endX = item[2] * this.width + this.dx
      let endY = item[3] * this.height + this.dy
      this.overlappedCanvas.context.strokeStyle = item[5] || '#f00'
      this.overlappedCanvas.context.lineWidth = 3
      // this.overlappedCanvas.context.beginPath()
      // this.overlappedCanvas.context.moveTo(startX, startY)
      // this.overlappedCanvas.context.lineTo(startX, endY)
      // this.overlappedCanvas.context.lineTo(endX, endY)
      // this.overlappedCanvas.context.lineTo(endX, startY)
      // this.overlappedCanvas.context.lineTo(startX, startY)
      // this.overlappedCanvas.context.stroke()
      this.overlappedCanvas.context.strokeRect(startX, startY, endX - startX, endY - startY)
      // 添加白色外边框
      this.overlappedCanvas.context.strokeStyle = '#eee'
      this.overlappedCanvas.context.lineWidth = 2
      this.overlappedCanvas.context.strokeRect(startX - 2, startY - 2, endX - startX + 4, endY - startY + 4)
      // 绘制白色内边框
      this.overlappedCanvas.context.strokeRect(startX + 2, startY + 2, endX - startX - 4, endY - startY - 4)

      // -绘制文字
      if (item[4]) {
        let fontSize1 = 18 * this.scale
        let fontSize2 = 16 * this.scale
        this.overlappedCanvas.context.fillStyle = item[5] || '#9FEAFF'
        let arr = []
        arr = item[4].split(',')
        arr.forEach((ele, index) => {
          if (index === 0) {
            this.overlappedCanvas.context.font = `bold ${fontSize1}px Arial`
            this.overlappedCanvas.context.fillText(ele, startX + 4 * this.scale, startY - fontSize1 * 0.5)
          } else {
            this.overlappedCanvas.context.font = `${fontSize2}px Arial`
            this.overlappedCanvas.context.fillText(ele, startX + 4 * this.scale, startY + fontSize2 * 0.5)
          }
        })
        // this.overlappedCanvas.context.fillText('哈哈哈哈哈哈哈哈哈哈哈', startX + 4 * this.scale, startY + fontSize * 2)
      }
      // - 绘制删除按钮
      if (!this.mobileSelectMode) {
        this.overlappedCanvas.context.fillStyle = item[5] || '#1890ff'
        this.overlappedCanvas.context.beginPath()
        this.overlappedCanvas.context.arc(endX, startY, 8 * this.scale, Math.PI * 2, false)
        this.overlappedCanvas.context.fill()
        this.overlappedCanvas.context.beginPath()
        this.overlappedCanvas.context.strokeStyle = '#fff'
        this.overlappedCanvas.context.moveTo(endX - 3.6 * this.scale, startY - 3.6 * this.scale)
        this.overlappedCanvas.context.lineTo(endX + 3.6 * this.scale, startY + 3.6 * this.scale)
        this.overlappedCanvas.context.moveTo(endX - 3.6 * this.scale, startY + 3.6 * this.scale)
        this.overlappedCanvas.context.lineTo(endX + 3.6 * this.scale, startY - 3.6 * this.scale)
        this.overlappedCanvas.context.stroke()
      }
    })
  }
  // 点击删除标记框按钮
  checkRemoveRectangle (event) {
    let offsetX, offsetY
    if (this.isMobile) {
      offsetX = event.touches[0].pageX - this.containerLeft
      offsetY = event.touches[0].pageY - this.containerTop
    } else {
      offsetX = event.offsetX
      offsetY = event.offsetY
    }
    let reletaX = (offsetX - this.dx) / this.width
    let relateY = (offsetY - this.dy) / this.height
    this.userMarkedRectangles.forEach((item, index) => {
      let endX = item[2]
      let startY = item[1]
      let distance = Math.sqrt((reletaX - endX) ** 2 + (relateY - startY) ** 2)
      if (distance < (this.isMobile ? 0.02 : 0.012)) {
        this.userMarkedRectangles.splice(index, 1)
      }
    })
    this.drawUserMarkedRectangles()
  }
  // 添加标记狂文字
  addUserMarkedRectangleText (index, text, color) {
    this.userMarkedRectangles[index].push(text, color)
    this.drawUserMarkedRectangles()
  }
  addUserMarkedRectangleText2 (index, text, color, knowledge, category) {
    this.userMarkedRectangles[index].push(text, color, knowledge, category)
    this.drawUserMarkedRectangles()
  }
  removeUserMarkedRectangleText (index) {
    this.userMarkedRectangles.splice(index, 1)
    this.drawUserMarkedRectangles()
  }
  // 全部清空
  removeAllMarkedRectangleText () {
    this.userMarkedRectangles = []
    this.drawUserMarkedRectangles()
  }
  getUserMarkedRectanglesInfo () {
    let markedValue = []
    this.userMarkedRectangles.forEach(item => {
      markedValue.push({
        tag: item[4],
        rectangle: {
          x: Math.floor(item[0] * this.originImageW),
          y: Math.floor(item[1] * this.originImageH),
          width: Math.floor((item[2] - item[0]) * this.originImageW),
          height: Math.floor((item[3] - item[1]) * this.originImageH)
        }
      })
    })
    return markedValue
  }
  getUserMarkedRectanglesInfo2 () {
    let markedValue = []
    this.userMarkedRectangles.forEach(item => {
      markedValue.push({
        category: item[7],
        knowledge: item[6],
        type: 1,
        rect: {
          x: Math.floor(item[0] * this.originImageW),
          y: Math.floor(item[1] * this.originImageH),
          width: Math.floor((item[2] - item[0]) * this.originImageW),
          height: Math.floor((item[3] - item[1]) * this.originImageH)
        }
      })
    })
    return markedValue
  }
  // 还需要一比一的还原
  getMarkedImage () {
    this.offlineCanvas.width = this.originImageW
    this.offlineCanvas.height = this.originImageH
    this.reset()
    this.offlineCanvas.context.drawImage(this.containerCanvas, this.dx, this.dy, this.width, this.height, 0, 0, this.originImageW, this.originImageH)
    this.drawUserMarkedRectangles(false)
    this.offlineCanvas.context.drawImage(this.overlappedCanvas, this.dx, this.dy, this.width, this.height, 0, 0, this.originImageW, this.originImageH)
    let imageSrc = this.offlineCanvas.toDataURL()
    let image = new Image()
    image.onload = () => {
      let img = document.querySelector('img')
      img && document.body.removeChild(img)
      document.body.appendChild(image)
    }
    image.src = imageSrc
  }
  getImageData () {
    return this.testCanvas.toDataURL('image/png')
  }
  setMiddleMouseSelectCallback (fn) {
    this.middleMouseSelectCallback = fn
  }
  toImageCoordinateNum (pt1x, pt1y, pt2x, pt2y) {
    let relateX1 = (pt1x - this.dx) / this.width
    let relateY1 = (pt1y - this.dy) / this.height
    let relateX2 = (pt2x - this.dx) / this.width
    let relateY2 = (pt2y - this.dy) / this.height
    return [relateX1, relateY1, relateX2, relateY2]
  }
  getCenterPosition () {
    return {
      offsetX: Math.ceil(this.containerW / 2),
      offsetY: Math.ceil(this.containerH / 2)
    }
  }
  // 函数调用，以中心点进行缩放。传入的值不是放大倍数，而是放大比例（和之前的放大系数进行相乘）
  setZoomIndex (scaleRatio = 1.05) {
    let { offsetX, offsetY } = this.getCenterPosition()
    this.zoomImage(offsetX, offsetY, scaleRatio)
  }
  // 参数是canvas实际可视区域的宽高
  updateContainerWHWhenResize ({ width, height }) {
    if (!this.renderData) {
      return
    }
    this.containerW = width
    this.containerH = height
    this.containerCanvas.width = width
    this.containerCanvas.height = height
    this.overlappedCanvas.width = width
    this.overlappedCanvas.height = height
    this.offlineCanvas.width = width
    this.offlineCanvas.height = height
    this.render(this.renderData)
  }
  // 获取图像缩放倍数
  getImageScale () {
    return this.scale
  }
  reset () {
    this.scale = 1
    this.dx = this.initDx
    this.dy = this.initDy
    this.width = this.initWidth
    this.height = this.initHeight
    this.loadImageTexture()
    this.drawUserMarkedRectangles()
  }
  // 清空坐标
  deleteUserMarkedRectangles () {
    this.userMarkedRectangles.length = 0
    // 绘制标记框 删除按钮 和文字
    this.drawUserMarkedRectangles()
  }
  // 计算图像显示位置
  calculatePos (imgInfo) {
    let W1 = this.containerW
    let H1 = this.containerH
    let W2 = imgInfo.width
    let H2 = imgInfo.height
    let ratioW = W2 / W1
    let ratioH = H2 / H1
    // let ratioWR = W2 / H1
    // let ratioHR = H2 / W1
    let zoom
    let retW
    let retH
    // zoom = Math.max(ratioWR, ratioHR) // 需要旋转的处理
    zoom = Math.max(ratioW, ratioH)
    retW = Math.ceil(W2 / zoom)
    retH = Math.ceil(H2 / zoom)
    this.originImageW = W2 // 保存图像原始宽高
    this.originImageH = H2
    this.initWidth = this.width = retW
    this.initHeight = this.height = retH
    this.initDx = this.dx = Math.floor((W1 - retW) / 2)
    this.initDy = this.dy = Math.floor((H1 - retH) / 2)
  }
  // 检测设备是否是移动端
  isMobileDevice () {
    const userAgent = navigator.userAgent.toLowerCase()
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0 || /mobile|iphone|ipad|android|samsung/.test(userAgent)
  }
}
