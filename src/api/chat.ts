import http from './http'

export default {
  chatMessage(data: any) {
    return http.post('/chat-messages', data, {
      // responseType: 'stream'
    })
  },
  getParameters(data: any) {
    // return http.get('/info')
    // return http.get('/parameters')
    return http.get('/conversations', data)
  },
  deleteConversation(id: string, data: any) {
    return http.delete(`/conversations/${id}`, {data})
  }
}
