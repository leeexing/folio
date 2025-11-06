import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import useAppStore from './app'
import useUserStore from './user'
import useTabsStore from './tabs'
import useDictStore from './dicts'
import useRegisterStore from './register'

const store  = createPinia()
store.use(piniaPluginPersistedstate)

export {
  useAppStore,
  useTabsStore,
  useUserStore,
  useDictStore,
  useRegisterStore
}

export default store
