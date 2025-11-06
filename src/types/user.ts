export interface ILoginForm {
  password: string
  userAccount: string
  systemType: string
  vcode?: string
  appkey?: string
  appsecret?: string
}

export interface IUserState {
  userName: string
  userId: number
  departmentName: string
  // adminName: string
  // realName: string
  // avatarPath: string
  // needChangePwd: boolean
  // cellPhone: string
  // email: string
}

export interface IPasswdState {
  oldPasswd: string
  passwd: string
  passwdVerify: string
}

export interface IPermiItem {
  id: number
  parentId: number
  systemId: number
  name: null | string
  btnTag: null | string
  actionName: null | string
  actionUrl: null | string
  sequence: number
  description: null | string
  isShow: boolean
  apiMethod: string
  pageIcon: null | string
  ptype: string
  subNode: null | Array<IPermiItem>
}
