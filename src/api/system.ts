import http from './http'

export default {
  // 预警式布控
  getFlightPlanList(data: any) {
    return http.post('/flightWarn/queryFlightPlanList', data)
  },
}
