import http from './http'

export default {
  // 登录
  login(data: any) {
    return http.post('/accessToken', data)
    // return http.post('/sso/login', data)
  },
  logout() {
    return http.post('/loginout')
    // return http.post('/sso/loginout')
  },
  updatePwd(data: any) {
    return http.post('/editPwd', data)
  },
  /* app应用数据 */
  getAppData(data: any) {
    return http.get('/appInfoManage/getAppInfos', data)
  },
  getAppDetail(data: any) {
    return http.get('/appInfoManage/getAppInfoById', data)
  },
  addOrEditApp(data: any) {
    return http.post('/appInfoManage/saveOrUpdateApp', data)
  },
  deleteApp(data: any) {
    return http.put('/appInfoManage/deleteBatchApp', data)
  },
  // 应用调用相关
  postFileToOSS(data: any) {
    return http.post('/agentAI/uploadOSSGetUrl', data)
  },
  chat(data: any, config: any) {
    // return http.post('/agentAI/appCallBaiLianStreamNew', data, config)
    return http.post('/agentAI/appCallBaiLianStream', data, config)
  },

}
