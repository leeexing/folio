export interface IRoute {
  fullPath: string
  hash: string
  matched: Array<string>
  meta: {
    title: string
    tagHidden: boolean
    affix?: boolean
    noPermission?: string
  }
  name: string
  params: Object
  path: string
  query: Object
  redirectedFrom: string
}
