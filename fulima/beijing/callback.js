/* 函数参数 DOM文档的窗口:$window，SDK类库：J3D, jquery库：$,场景:scene；全局变量：globalVar;
 灯光:scene.getLightByID(灯光id)、物体：scene.getMeshByID(物体id)、材质：scene.getMaterialByID(材质id) */
let detail = $window.sessionStorage.getItem('dev-1')
if (detail) {
  globalVar.devDetail = JSON.parse(detail)
  window.forceRefreshGui(str => str.startsWith('globalVar.devDetail'))
} else {
  globalVar.devDetail = globalVar.defaultDevInfo
  window.forceRefreshGui(str => str.startsWith('globalVar.devDetail'))
}