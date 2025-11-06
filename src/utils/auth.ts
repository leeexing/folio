/**
 * token验证
 */
import Cookies from 'js-cookie'
import { TOKEN_KEY, TOKEN_KEY_EXPIRES } from '@/config/app'

class Token {
  static getToken() {
    return Cookies.get(TOKEN_KEY)
  }
  static setToken(token: string) {
    return Cookies.set(TOKEN_KEY, token, { expires: TOKEN_KEY_EXPIRES, path: '/' })
  }
  static removeToken() {
    return Cookies.remove(TOKEN_KEY, { path: '/' })
  }
}

export default Token
