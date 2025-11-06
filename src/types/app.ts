export interface IMenuState {
  id: number
  name: string
  actionName: string
}

export interface IMenuListState {
  id: number
  name: string
  actionName: string
  subNode?: Array<IMenuState>
}
