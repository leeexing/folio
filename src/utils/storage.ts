/**
 * 存储
*/
import { DEFAULT_CACHE_TIME } from '@/config/encryption'
import { encryption } from '@/utils/cipher'
import dayjs from 'dayjs'

const expireTime = DEFAULT_CACHE_TIME

class NucStorage {
  private storage: Storage
  private prefixKey?: string
  private needEncrypt: boolean

  constructor({
    prefixKey='',
    storage=sessionStorage,
    needEncrypt=true
  } = {}) {
    this.storage = storage
    this.prefixKey = prefixKey
    this.needEncrypt = needEncrypt
  }
  getKey(key: String) {
    return `${this.prefixKey}${key}`.toUpperCase()
  }
  set(key: String, value: string, expire: number | null = expireTime) {
    const stringData = JSON.stringify({
      value,
      time: Date.now(),
      expire: expire ? new Date().getTime() + expire * 1000 : null
    })
    const stringifyValue = this.needEncrypt
      ? encryption.encryptByAES(stringData)
      : stringData
    this.storage.setItem(this.getKey(key), stringifyValue)
  }
  get(key: string, defaultVal: any = null): void {
    const val = this.storage.getItem(this.getKey(key))
    if (!val) return defaultVal

    try {
      const decVal = this.needEncrypt ? encryption.decryptByAES(val) : val
      const data = JSON.parse(decVal)
      const { value, expire } = data
      if (!expire || expire >= new Date().getTime()) {
        return value
      }
      this.remove(key)
      return defaultVal
    } catch (e) {
      return defaultVal
    }
  }
  remove(key: string) {
    this.storage.removeItem(this.getKey(key))
  }
  clear() {
    this.storage.clear()
  }
}

const storage = new NucStorage()

export function storePassportInfo(msgType='noFound', msgData: any) {
  let data = sessionStorage.getItem('passportRecord') || '{}'
  data = JSON.parse(data)
  let temp = data[msgType] || []
  msgData = {
    ...msgData,
    time: dayjs().format('YYYY-MM-DD HH:mm:ss')
  }
  temp.unshift(msgData)
  if (temp.length > 200) {
    temp = temp.slice(0, 200)
  }
  data[msgType] = temp
  sessionStorage.setItem('passportRecord', JSON.stringify(data))
}

export default storage
