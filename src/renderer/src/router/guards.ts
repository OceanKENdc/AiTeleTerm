import axios from 'axios'
import config from '@/config'
import { getUserInfo, removeToken } from '@/utils/permission' // [Teleterm] removeToken kept for future use
import { dataSyncService } from '@/services/dataSyncService' // [Teleterm] kept for future use
import { mark, reportMarksToMainAsync } from '@/utils/perf'

const logger = createRendererLogger('router')
let aiModelWarmupScheduled = false

// 独立 axios 实例，仅用于启动时 token 验证，不挂任何全局 401 跳转拦截器
const authCheckRequest = axios.create({ baseURL: config.api, timeout: 5000 })
authCheckRequest.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('ctm-token')
  if (token) cfg.headers['Authorization'] = `Bearer ${token}`
  return cfg
})

function scheduleAiModelWarmup(): void {
  if (aiModelWarmupScheduled) {
    return
  }
  aiModelWarmupScheduled = true

  const runWarmup = () => {
    void import('@/views/components/AiTab/composables/useModelConfiguration')
      .then(({ useModelConfiguration }) => {
        void useModelConfiguration()
          .initModelOptions()
          .catch((error) => {
            logger.warn('Failed to warm up AI model options', { error })
          })
      })
      .catch((error) => {
        logger.warn('Failed to load AI model configuration warmup', { error })
      })
  }

  const idleWindow = window as Window & {
    requestIdleCallback?: (callback: () => void, options?: { timeout?: number }) => number
  }

  if (typeof idleWindow.requestIdleCallback === 'function') {
    idleWindow.requestIdleCallback(runWarmup, { timeout: 5_000 })
    return
  }

  window.setTimeout(runWarmup, 1_500)
}

// [Teleterm] verifyTokenWithServer kept for future use — eslint-disable-next-line
async function verifyTokenWithServer(): Promise<'ok' | 'unauthorized' | 'network_error'> {
  try {
    await authCheckRequest.get('/user/info')
    return 'ok'
  } catch (error: any) {
    if (error?.response?.status === 401) return 'unauthorized'
    return 'network_error'
  }
}

export const beforeEach = async (to, _from, next) => {
  mark('chaterm/renderer/willRouteAuth')

  // [Teleterm customization] Force guest login mode — skip authentication
  if (localStorage.getItem('login-skipped') !== 'true') {
    localStorage.setItem('login-skipped', 'true')
    localStorage.setItem('ctm-token', 'guest_token')
  }

  function finish(location?: any): void {
    mark('chaterm/renderer/didRouteAuth')
    void reportMarksToMainAsync()
    if (typeof location === 'undefined') {
      next()
      return
    }
    next(location)
  }

  const token = localStorage.getItem('ctm-token')
  const isSkippedLogin = localStorage.getItem('login-skipped') === 'true'
  const isDev = import.meta.env.MODE === 'development'
  if (to.path === '/login') {
    if (isSkippedLogin) {
      localStorage.removeItem('login-skipped')
      localStorage.removeItem('ctm-token')
      localStorage.removeItem('jms-token')
      localStorage.removeItem('userInfo')
    }
    finish()
    return
  }

  if (isSkippedLogin && token === 'guest_token') {
    try {
      const api = window.api as any
      mark('chaterm/renderer/willInitUserDatabase')
      const dbResult = await api.initUserDatabase({ uid: 999999999 })
      mark('chaterm/renderer/didInitUserDatabase')
      logger.info('Database initialization result', { success: dbResult.success })

      if (dbResult.success) {
        if (to.path === '/') {
          finish()
        } else {
          finish('/')
        }
      } else {
        logger.error('Database initialization failed, redirecting to login page')
        localStorage.removeItem('login-skipped')
        localStorage.removeItem('ctm-token')
        localStorage.removeItem('jms-token')
        localStorage.removeItem('userInfo')
        finish('/')
      }
    } catch (error) {
      mark('chaterm/renderer/didFailInitUserDatabase')
      logger.error('Database initialization failed', { error: error })
      localStorage.removeItem('login-skipped')
      localStorage.removeItem('ctm-token')
      localStorage.removeItem('jms-token')
      localStorage.removeItem('userInfo')
      finish('/')
    }
    return
  }

  if (token && !isSkippedLogin) {
    try {
      const userInfo = getUserInfo()
      if (userInfo && userInfo.uid) {
        const api = window.api as any
        mark('chaterm/renderer/willInitUserDatabase')
        const dbResult = await api.initUserDatabase({ uid: userInfo.uid })
        mark('chaterm/renderer/didInitUserDatabase')

        if (dbResult.success) {
          // [Teleterm customization] Skip remote token verification — no auth server
          // mark('chaterm/renderer/willVerifyToken')
          // const tokenStatus = await verifyTokenWithServer()
          // mark('chaterm/renderer/didVerifyToken')
          // if (tokenStatus === 'unauthorized') {
          //   logger.warn('Token expired on startup, redirecting to login')
          //   await dataSyncService.disableDataSync().catch((error) => {
          //     logger.error('Failed to disable data sync after token expiry', { error })
          //   })
          //   dataSyncService.reset()
          //   removeToken()
          //   finish('/')
          //   return
          // }

          // After database initialization succeeds, asynchronously initialize data sync service (non-blocking UI display)
          // [Teleterm customization] Skip data sync initialization
          // mark('chaterm/renderer/willScheduleDataSync')
          // dataSyncService.initialize().catch((error) => {
          //   logger.error('Data sync service initialization failed', { error: error })
          // })
          // mark('chaterm/renderer/didScheduleDataSync')
          // [Teleterm customization] Always warm up AI model (no token check)
          scheduleAiModelWarmup()
          finish()
        } else {
          logger.error('Database initialization failed, redirecting to login page')
          finish('/')
        }
      } else {
        finish('/')
      }
    } catch (error) {
      mark('chaterm/renderer/didFailRouteAuth')
      logger.error('Processing failed', { error: error })

      const message = error instanceof Error ? error.message : String(error)

      // In the development environment, bypass the relevant errors (usually caused by hot updates)
      if (isDev && (message.includes('nextSibling') || message.includes('getUserInfo'))) {
        finish()
        return
      }
      finish('/')
    }
  } else {
    finish('/')
  }
}

export const afterEach = () => {}
