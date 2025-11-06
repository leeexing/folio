import http from './http'

export default {
  getUserList(data: any) {
    return http.get('/user/pager', data)
  },
  addUser(data: any) {
    return http.post('/user', data)
  },
  editUser(data: any) {
    return http.put('/user', data)
  },
  deleteUser(data: any) {
    return http.delete('/user', {data})
  },
  resetPwd(data: any) {
    return http.put('/user/resetPwd', data)
  }
}
