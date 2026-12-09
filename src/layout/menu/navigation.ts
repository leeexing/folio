import type { Component } from 'vue'
import type { RouteRecordRaw } from 'vue-router'
import {
  ApartmentOutlined, AppstoreOutlined, CodeSandboxOutlined, ColumnHeightOutlined, DragOutlined,
  GlobalOutlined, HomeOutlined, MessageOutlined, PictureOutlined, PrinterOutlined,
  EyeOutlined, TableOutlined, TeamOutlined, DeploymentUnitOutlined
} from '@ant-design/icons-vue'

export const icons: Record<string, Component> = {
  home: HomeOutlined, chat: MessageOutlined, appManage: AppstoreOutlined, userManage: TeamOutlined,
  drag: DragOutlined, scroll: ColumnHeightOutlined, table: TableOutlined,
  dynamic: DeploymentUnitOutlined, print: PrinterOutlined, imageView: PictureOutlined,
  j3d: CodeSandboxOutlined, rokid: EyeOutlined, xiangwang: ApartmentOutlined, world: GlobalOutlined
}

export function navigationGroups(routes: readonly RouteRecordRaw[]) {
  const groups = new Map<string, Array<{ name: string; title: string }>>()
  for (const parent of routes) {
    for (const child of parent.children ?? []) {
      const group = child.meta?.menuGroup ?? parent.meta?.menuGroup
      const title = child.meta?.title
      if (typeof group !== 'string' || typeof title !== 'string' || typeof child.name !== 'string') continue
      if (!groups.has(group)) groups.set(group, [])
      groups.get(group)!.push({ name: child.name, title })
    }
  }
  return groups
}
