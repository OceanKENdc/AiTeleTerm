<template>
  <div class="term_left_tab">
    <div class="main-menu">
      <a-tooltip
        v-for="i in visibleMainMenuTabs"
        :key="i.key"
        :title="$t(i.nameKey)"
        placement="right"
        :mouse-enter-delay="1"
      >
        <p
          class="term_menu"
          :class="{ active: activeKey === i.key }"
          @click="menuClick(i.key)"
        >
          <img
            :src="i.icon"
            alt=""
          />
        </p>
      </a-tooltip>

      <a-tooltip
        v-for="view in pluginViews"
        :key="view.id"
        :title="view.name"
        placement="right"
        :mouse-enter-delay="1"
      >
        <p
          class="term_menu"
          :class="{ active: activeKey === view.id }"
          @click="pluginMenuClick(view.id)"
        >
          <img
            v-if="view.icon.includes('/')"
            :src="pluginViewIconSrc(view.icon)"
            alt=""
          />
          <i
            v-else
            :class="view.icon"
            class="plugin-icon"
          ></i>
        </p>
      </a-tooltip>
    </div>

    <div class="bottom-menu">
      <a-tooltip
        :title="$t('common.setting')"
        :mouse-enter-delay="1"
      >
        <p
          class="setting_menu"
          :class="{ active: activeKey === 'setting' }"
          data-onboarding-id="setting-entry"
          @click="userConfig"
        >
          <img
            :src="settingIcon"
            alt=""
          />
        </p>
      </a-tooltip>
    </div>
  </div>
</template>

<script setup lang="ts">
const emit = defineEmits(['toggle-menu', 'open-user-tab'])
import { menuTabsData } from './constants/data'
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { getUser } from '@/api/user/user'
import { userInfoStore } from '@/store/index'
import { pinia } from '@/main'
import { setUserInfo } from '@/utils/permission'
import eventBus from '@/utils/eventBus'
import { convertFileLocalResourceSrc } from '@/utils/convertFileLocalResourceSrc'

const settingIcon = new URL('@/assets/menu/setting.svg', import.meta.url).href

const logger = createRendererLogger('leftTab')
let storageEventHandler: ((e: StorageEvent) => void) | null = null
let removePluginMetadataListener: (() => void) | null = null
const pluginViews = ref<any[]>([])
const kbSearchPolicyEnabled =
  String(import.meta.env.RENDERER_KB_SEARCH_ENABLED || '')
    .trim()
    .toLowerCase() !== 'false'
const visibleMainMenuTabs = computed(() =>
  menuTabsData
    .slice(0, -2)
    .filter((tab) => (kbSearchPolicyEnabled || tab.key !== 'knowledgecenter') && tab.key !== 'user')
)

const pluginViewIconSrc = (icon: string) => convertFileLocalResourceSrc(icon)
const userStore = userInfoStore(pinia)
const activeKey = ref('workspace')
const router = useRouter()

const menuClick = (key) => {
  let type = ''
  let beforeActive = ''
  if (activeKey.value == key) {
    type = 'same'
    if (key == 'ai') {
      beforeActive = userStore.stashMenu
    }
  } else {
    beforeActive = activeKey.value
    type = 'dif'
    userStore.updateStashMenu(activeKey.value)
    activeKey.value = key
  }

  emit('toggle-menu', {
    menu: activeKey.value,
    type,
    beforeActive,
    isPlugin: false
  })
}

const pluginMenuClick = (viewId: string) => {
  let type = ''
  let beforeActive = activeKey.value

  if (activeKey.value === viewId) {
    type = 'same'
  } else {
    type = 'dif'
    userStore.updateStashMenu(activeKey.value)
    activeKey.value = viewId
  }

  emit('toggle-menu', {
    menu: viewId,
    type,
    beforeActive,
    isPlugin: true
  })
}

const openAiRight = () => {
  let type = ''
  let beforeActive = ''
  if (activeKey.value == 'ai') {
    type = 'same'
    beforeActive = userStore.stashMenu
  } else {
    beforeActive = activeKey.value
    type = 'dif'
    userStore.updateStashMenu(activeKey.value)
    activeKey.value = 'ai'
  }

  emit('toggle-menu', {
    menu: 'openAiRight',
    type,
    beforeActive
  })
}

const userConfig = () => {
  emit('open-user-tab', 'userConfig')
}

const files = (key) => {
  emit('open-user-tab', 'files')
  menuClick(key)
}

const api = (window as any).api

const refreshPluginViews = async () => {
  const views = await api.getPluginViews()
  pluginViews.value = views
}

const refreshUserInfo = async () => {
  try {
    const res: any = await getUser({})
    if (res?.data) setUserInfo(res.data)
  } catch (e) {
    logger.error('Refresh user info failed', { error: e })
  }
}

onMounted(async () => {
  eventBus.on('openAiRight', openAiRight)
  eventBus.on('openUserTab', (tab) => {
    emit('open-user-tab', tab)
  })
  refreshUserInfo()
  try {
    const views = await api.getPluginViews()
    pluginViews.value = views
  } catch (e) {
    logger.error('Get View Error', { error: e })
  }
  removePluginMetadataListener = api.onPluginMetadataChanged(async () => {
    await refreshPluginViews()
  })
  storageEventHandler = (e: StorageEvent) => {
    if (e.key === 'login-skipped') {
      // Handle login-skipped state change if needed
    }
  }
  window.addEventListener('storage', storageEventHandler)
})

onUnmounted(() => {
  eventBus.off('openAiRight')
  eventBus.off('openUserTab')
  if (storageEventHandler) {
    window.removeEventListener('storage', storageEventHandler)
    storageEventHandler = null
  }
  if (removePluginMetadataListener) {
    removePluginMetadataListener()
    removePluginMetadataListener = null
  }
})
</script>
<style lang="less">
.term_left_tab {
  width: 100%;
  height: 100%;
  padding: 10px 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background-color: var(--bg-color-secondary);

  .main-menu,
  .bottom-menu {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 0 4px;
  }

  .term_menu,
  .setting_menu {
    width: 100%;
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    border-radius: 8px;
    transition: all 0.3s ease;

    &:hover {
      background-color: var(--hover-bg-color);
    }

    &:active {
      transform: scale(0.95);
    }

    img {
      width: 20px;
      height: 20px;
      transition: all 0.3s ease;
      opacity: 0.45;
      filter: var(--icon-filter);
    }

    &:hover img,
    &.active img {
      opacity: 1;
      transform: scale(1.1);
    }
  }
}
</style>
