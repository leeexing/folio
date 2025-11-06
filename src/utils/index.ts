/**
 * 工具函数
*/

interface IMenus {
  id: number,
  subNode?: Array<IMenus>
}

export function getCheckedKeys(arr: Array<IMenus>, keys: number[]) {
  const ret: Array<number> = []
  for (let i = 0; i < keys.length; i++) {
    const roleid = keys[i]
    const item = findItem(arr, roleid)
    if (item.subNode) {
      const subRoles: number[] = pickNodeIds(item.subNode)
      const flag = subRoles.every(item => keys.includes(item))
      if (flag) {
        ret.push(roleid)
      }
    } else {
      ret.push(roleid)
    }
  }
  return ret
}

function findItem(list: Array<IMenus>, id: number): any {
  for (let i = 0; i < list.length; i++) {
    if (list[i].id === id) {
      return list[i]
    } else  {
      if (list[i].subNode) {
        const ret = findItem(list[i].subNode as Array<IMenus>, id)
        if (ret) {
          return ret
        } else {
          continue
        }
      } else {
        continue
      }
    }
  }
}

function pickNodeIds (list: Array<IMenus>): number[] {
  return list.reduce((pre: number[], cur: IMenus) => {
    if (cur.subNode) {
      pre = [...pre, cur.id, ...pickNodeIds(cur.subNode)]
    } else {
      pre = [...pre, cur.id]
    }
    return pre
  }, [])
}

export function treeing(arr: any, key = 'id', pKey = 'pid') {
  const tree: any = []
  const map: any = {}
  arr.forEach((item: any) => {
    map[item[key]] = { ...item, children: [] }
  })
  for (const item of arr) {
    // 一个新的带children的结构
    const newItem = map[item[key]]
    if (map[item[pKey]]) { // 父节点已存进map则在父节点的children添加新元素
      const parent = map[item[pKey]]
      parent.children.push(newItem)
    } else { // 没有父节点，在根节点添加父节点
      tree.push(newItem)
    }
  }
  return tree
}

const wordReg = /^[A-z]+|-/g
export function tableSorter(key: string) {
  return function(a: any, b: any) {
    const tempA = Number(a[key] ? a[key].replace(wordReg, '') : 0)
    const tempB = Number(b[key] ? b[key].replace(wordReg, '') : 0)
    return tempA - tempB
  }
}

export function inputFormatInteger(value: number) {
  return Math.floor(value)
}

export const checkIsMobile = () => {
  let flag = navigator.userAgent.match(/(phone|pad|pod|iPhone|iPod|ios|iPad|Android|Mobile|BlackBerry|IEMobile|MQQBrowser|JUC|Fennec|wOSBrowser|BrowserNG|WebOS|Symbian|Windows Phone)/i)
  return !!flag;
}