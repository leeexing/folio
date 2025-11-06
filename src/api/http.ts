import qs from 'qs'
import axios, { AxiosRequestConfig } from 'axios'
import { message } from 'ant-design-vue'
import { API_URL } from '@/config/app'
import Auth from '@/utils/auth'
import router from '@/router'

axios.defaults.baseURL = API_URL
axios.defaults.timeout = 30 * 1000
axios.defaults.maxBodyLength = 5 * 1024 * 1024
// axios.defaults.withCredentials = true

axios.interceptors.request.use(
  (config: AxiosRequestConfig | any) => {
    const userToken = Auth.getToken()
    console.log("🚀 ~ userToken:", userToken)
    console.log("🚀 ~ config:", config)
    if (userToken) {
      config.headers['X-Authorization'] = userToken
    }
    // Dify API Key
    // config.headers['Authorization'] = 'Bearer sk-9d35f03bea604e69be98f0ccaa8326c7'
    // config.headers['Authorization'] = 'Bearer app-Kzoi3m4kwBkcBtdO5kC3zDj9'
    config.params = {
      ...config.params,
    }
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

// 添加响应拦截器
axios.interceptors.response.use(
  response => {
    if (response.data.status === 401) {
      Auth.removeToken()
      router.push({ name: 'login' })
    }
    return response
  },
  error => {
    if (error.code === 'ECONNABORTED' || error.message === 'Network Error' || error.message.includes('timeout')) {
      message.info('网络超时')
      return Promise.reject(error)
    }
    if (error.message && error.message.includes(401)) {
      Auth.removeToken()
    }
    return Promise.reject(error)
  }
)

interface Http {
  get< T > (url: string, params ?: unknown, options ?: any): Promise < T >
  post< T > (url: string, params ?: unknown, options ?: any): Promise < T >
  put< T > (url: string, params: unknown): Promise < T >
  delete< T > (url: string, params: unknown): Promise < T >
  download(url: string): void
}

const http: Http = {
  get(url, params, options = {}) {
    return new Promise((resolve, reject) => {
      const config = {
        params,
        paramsSerializer: (args: any) => (
          qs.stringify(args, {indices: false})
        ),
        ...options
      }
      axios
        .get(url, config)
        .then((res) => {
          resolve(res.data)
        })
        .catch((err) => {
          reject(err.data)
        })
    })
  },

  post(url, params, options = {}) {
    return new Promise((resolve, reject) => {
      axios
        .post(url, params, options)
        .then((res) => {
          resolve(res.data)
        })
        .catch((err) => {
          reject(err.data)
        })
    })
  },

  put(url, params) {
    return new Promise((resolve, reject) => {
      axios
        .put(url, params)
        .then((res) => {
          resolve(res.data)
        })
        .catch((err) => {
          reject(err.data)
        })
    })
  },

  delete(url, params: any) {
    return new Promise((resolve, reject) => {
      axios
        .delete(url, params)
        .then((res: any) => {
          resolve(res.data)
        })
        .catch((err: any) => {
          reject(err.data)
        })
    })
  },

  download(url) {
    const iframe = document.createElement('iframe')
    iframe.style.display = 'none'
    iframe.src = url
    iframe.onload = function () {
      document.body.removeChild(iframe)
    }

    document.body.appendChild(iframe)
  },
}

export default http
