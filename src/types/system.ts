export interface IDictItem {
  createTime: number
  creatorId: string
  creatorName: string
  dictId: number
  dictValue: string
  parentId: number
}

export interface IAddNewDict {
  dictValue: string
  parentId: number
  remark: string
}
