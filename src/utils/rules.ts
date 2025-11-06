/**
 * 表单常用的校验工具函数
*/
export const phoneReg = /^[1][3,5,7,8][0-9]{9}$/
export const validatePhone = async (rule: any, value: string) => {
  if (value) {
    if (!phoneReg.test(value)) {
      return Promise.reject('电话号码格式不正确')
    }
  }
  return Promise.resolve()
}

export const checkPhone = (value: string) => {
  const landlineRegex = /^0\d{2,3}-\d{7,8}$/
  const mobileRegex = /^(([1][3,4,5,7,8,9]\d{9})|([0]\d{10,11})|(\d{7,8})|(\d{4}|\d{3})-(\d{7,8}))$/
  if (landlineRegex.test(value) || mobileRegex.test(value)) {
    return true
  } else {
    return false
  }
}

const emailReg = new RegExp(/^\w+((-\w+)|(\.\w+))*\\@[A-Za-z0-9]+((\.|-)[A-Za-z0-9]+)*\.[A-Za-z0-9]+$/)
export const checkEmail = async (rule: any, value: string) => {
  if (value) {
    if (value.search(emailReg) === -1) {
      return Promise.reject('邮箱格式不正确')
    }
  }
  return Promise.resolve()
}

const checkCode = function (val: string) {
  const p = /^[1-9]\d{5}(18|19|20)\d{2}((0[1-9])|(1[0-2]))(([0-2][1-9])|10|20|30|31)\d{3}[0-9Xx]$/
  const factor = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2]
  const parity = [1, 0, 'X', 9, 8, 7, 6, 5, 4, 3, 2]
  const code = val.substring(17)
  if (p.test(val)) {
    let sum = 0
    for (let i = 0; i < 17; i++) {
      sum += Number(val.charAt(i)) * factor[i]
    }
    if (parity[sum % 11] == code.toUpperCase()) {
      return true
    }
  }
  return false
}
export const checkIdentity = async (rule: any, value: string) => {
  if (value) {
    if (!checkCode(value)) {
      return Promise.reject('身份证号码格式不正确')
    }
  }
  return Promise.resolve()
}

export const checkApiUrl = async (rule: any, value: string) => {
  if (!value) {
    return Promise.reject('内容不能为空')
  }
  if (!value.startsWith('/')) {
    return Promise.reject('格式不正确')
  }
  return Promise.resolve()
}

export function validEmail(email: string) {
  const reg = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
  return reg.test(email)
}