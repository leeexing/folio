 /*函数参数 DOM文档的窗口:$window，SDK类库：J3D, jquery库：$,场景:scene；全局变量：globalVar; */
 //======*=======*========*=========*=========*=======ms勿删
let hostname = $window.location.hostname

let s = new WebSocket(`ws://${hostname}:8500/ws`)
// let s = new WebSocket('ws://10.15.248.24:8500/ws')
// let s = new WebSocket('ws://10.15.252.29:8500/ws')
s.onmessage = event => {
  // console.log('J3D Message from server ', event.data)
  // 映射数组：弹框id，需变色材质id，弹框文字绑定全局对象
  let devMap = {
    '1': ['mesh_f00e3b_53661199', '气味嗅探仪-材质2', 'smellObj', 'camera_ke060e_34050541'], // 气味
    '2': ['mesh_0od01x_44146352', '伽马射线成像-材质1', 'gammaObj', 'camera_0oisox_34416316'], // 伽马
    '3': ['mesh_il0z3k_53518165', ['material_01F_6980', 'material_ooi_8938'], 'portableObj', 'camera_4iMof0_34152577'], // 便携式违禁品检测仪
    '4': ['mesh_601dx1_44452352', '立柱式放射0-材质1', 'pillarObj1', 'camera_16cnzz_31844930'], // 立柱1
    '5': ['mesh_00k01d_06186900', '立柱式放射1-材质1', 'pillarObj2', 'camera_102nl0_33241757'], // 立柱2
    '6': ['mesh_60z22i_06282759', '立柱式放射2-材质1', 'pillarObj3', 'camera_i2k14T_33393460'], // 立柱3
    '7': ['mesh_o0z412_06332110', '立柱式放射3-材质1', 'pillarObj4', 'camera_o110n1_33477629'], // 立柱4
    '8': ['mesh_9di1xc_06367235', '立柱式放射4-材质1', 'pillarObj5', 'camera_i5rn1i_33854570'], // 立柱5
    '9': ['mesh_N6016x_11783403', '立柱式放射5-材质1', 'pillarObj6', 'camera_iwwWdn_33928584'], // 立柱6
    '10': ['mesh_Tai1eW_11889748', '立柱式放射6-材质1', 'pillarObj7', 'camera_rT00G0_33987152'], // 立柱7
    '11': ['mesh_r11225_78215209', '材质.001', 'aerosolObj', 'camera_21i060_34260635'], // 气溶胶
    '12': ['mesh_0od01x_44146352', '伽马射线成像-材质1', 'gammaObj', 'camera_0oisox_34416316'], // 便携式违禁品检测相机 (新增的设备，目前和2公用一个模型)
  }

  let res = JSON.parse(event.data)
  let data = res.alert
  // -处理设备信息
  let devs = res.devs
  if (devs.length) {
    devs.forEach(item => {
      $window.sessionStorage.setItem('dev-' + item.webId, JSON.stringify(item))
    })
  }
  // 没有报警，直接返回
  if (!data) return
  let timer = 'timer-' + data.webId
  let devMapArr = devMap[data.webId]
  if ($window[timer]) clearTimeout($window[timer])
  showDialogBox(devMapArr[0], true)
  model.updateGlobalVar({
    [devMapArr[2]]: data
  })
  // 监听到面板上关联绑定的全局变量变化了就会渲染面板
  window.forceRefreshGui(str => str.startsWith('globalVar.' + devMapArr[2]))

  let materialId = devMapArr[1]
  if (Array.isArray(materialId)) {
    materialId.forEach(item => {
      devMaterialToRed(item)
    })
  } else {
    devMaterialToRed(materialId)
  }
  $window[timer] = setTimeout(() => {
    showDialogBox(devMapArr[0], false)
    let materialId = devMapArr[1]
    if (Array.isArray(materialId)) {
      materialId.forEach(item => {
        devMaterialToNormal(item)
      })
    } else {
      devMaterialToNormal(materialId)
    }
  }, globalVar.timeoutSecs * 1000)

  // 转换报警信息观察视角
  $window['cameraTimeId'] && clearTimeout($window['cameraTimeId'])
  $window['cameraTimeId'] = setTimeout(() => {
    model.changeCamera('camera_ilr_1260') // 默认相机
  }, globalVar.timeoutSecs * 1000)
  model.changeCamera(devMapArr[3])

  function showDialogBox(id, isVisible) {
    model.showHideNodes(id, isVisible)
  }

  function devMaterialToRed(id) {
    scene.getMaterialByID(id).albedoColor = new J3D.Color3(255, 0, 0)
  }

  function devMaterialToNormal(id) {
    let colorMap = {
      '气味嗅探仪-材质2': [233/255, 236/255, 242/255],
      '伽马射线成像-材质1': [30/255, 30/255, 30/255],
      'material_01F_6980': [242/255, 242/255, 242/255],
      'material_ooi_8938': [0, 51/255, 235/255],
      '立柱式放射0-材质1': [204/255, 203/255, 203/255],
      '材质.001': [14/255, 20/255, 18/255], // 气溶胶
    }
    let pillarColor = [204/255, 203/255, 203/255]
    let color = colorMap[id] || pillarColor
    scene.getMaterialByID(id).albedoColor = new J3D.Color3(...color)
  }
}

s.onopen = () => {
  s.send('open')
}

s.onerror = (e) => {
  console.log('err', e)
}