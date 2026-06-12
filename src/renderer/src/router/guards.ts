import { mark, reportMarksToMainAsync } from '@/utils/perf'

const logger = createRendererLogger('router')
let aiModelWarmupScheduled = false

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

export const beforeEach = async (to, _from, next) => {
  mark('chaterm/renderer/willRouteAuth')

  // [Teleterm] Force guest login mode — skip authentication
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
  const dbInitFailed = localStorage.getItem('db-init-failed') === 'true'

  if (to.path === '/login') {
    finish('/')
    return
  }

  if (isSkippedLogin && token === 'guest_token') {
    // Skip DB init if it already failed — prevent infinite redirect loop
    if (dbInitFailed) {
      scheduleAiModelWarmup()
      finish()
      return
    }

    try {
      const api = window.api as any
      mark('chaterm/renderer/willInitUserDatabase')
      const dbResult = await api.initUserDatabase({ uid: 999999999 })
      mark('chaterm/renderer/didInitUserDatabase')
      logger.info('Database initialization result', { success: dbResult.success })

      if (dbResult.success) {
        localStorage.removeItem('db-init-failed')
        scheduleAiModelWarmup()
        finish()
      } else {
        logger.error('Database initialization failed')
        localStorage.setItem('db-init-failed', 'true')
        finish()
      }
    } catch (error) {
      mark('chaterm/renderer/didFailInitUserDatabase')
      logger.error('Database initialization failed', { error: error })
      localStorage.setItem('db-init-failed', 'true')
      finish()
    }
    return
  }

  finish('/')
}

export const afterEach = () => {}
