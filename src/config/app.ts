// export const API_URL = process.env.NODE_ENV === 'development' ? 'http://10.61.104.85/api' : '/api'
export const API_URL = process.env.NODE_ENV === 'development'
                      // ? 'http://10.109.17.205:810' // dev
                      // ? 'http://10.61.104.157:9994/api' // local
                      ? 'http://10.61.104.82:8888/api' // local
                      // ? 'http://10.109.9.164/api' // test
                      : '/api' // prod

export const TOKEN_KEY = 'nuctechToken'

export const TOKEN_KEY_EXPIRES = 60 * 60 * 24 * 7

export const APP_TITLE = '大模型'
