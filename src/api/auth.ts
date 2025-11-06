import http from './http'

export default {
  getFlightPlanStatistics(data: any) {
    return http.post('/flightWarn/queryFlightPlanStatistics', data)
  },
}
