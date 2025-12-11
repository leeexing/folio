 /*函数参数 DOM文档的窗口:$window，SDK类库：J3D, jquery库：$,场景:scene；全局变量：globalVar; */
 //======*=======*========*=========*=========*=======ms勿删
$window.$scene = scene
$window.$model = model
$window.globalVar = globalVar

// 产品里有优化，对于模型过远，面板是不渲染数据的
// 在脚本里加上以下代码段
let that = _ctx
window.forceRefreshGui = function (filter) {
  let attrs = Object.keys(that.guiVarDepsMeshMap)
  let adv = that.advancedTextures
  for (let v = 0; v < attrs.length; v++) {
    let attr = attrs[v]
    if (filter && !filter(attr)) {
      continue
    }
    let meshIds = that.guiVarDepsMeshMap[attr]

    for (let i = 0; i < meshIds.length; i++) {
      if (adv[meshIds[i]]) {
        that.intervalCreateGuiMariAndTexture(meshIds[i], adv[meshIds[i]])
      }
    }
  }
}
