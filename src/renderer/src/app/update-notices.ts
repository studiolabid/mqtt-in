/**
 * "Update ready" notification: once a newer version is downloaded, a toast offers
 * **Restart now** or **Later**. Later (or closing the toast) brings it back after
 * `REMIND_LATER_MS` while that version still waits; whatever the user picks, the update
 * installs when the app quits, so mqtt-in stays up to date. Queued until the app is mounted.
 */
import { watch } from 'vue'
import { toast } from 'vue-sonner'
import { STICKY_TOAST_DURATION } from '@/lib/toast-options'
import { useUpdateStore } from '@/stores/update'
import { whenMounted } from './notices'

export const UPDATE_TOAST_ID = 'update-ready'

/** How long "Later" waits before reminding again. */
export const REMIND_LATER_MS = 2 * 60 * 60 * 1000

/** The store already watched (one watcher per Pinia instance). */
let watched: ReturnType<typeof useUpdateStore> | null = null
let reminder: ReturnType<typeof setTimeout> | undefined

function clearReminder(): void {
  if (reminder !== undefined) clearTimeout(reminder)
  reminder = undefined
}

/** Watches the update state and announces each downloaded version, again after "Later". */
export function watchUpdateReady(): void {
  const update = useUpdateStore()
  if (watched === update) return
  watched = update
  clearReminder()
  let announced: string | null = null

  const waiting = (version: string): boolean =>
    update.state.phase === 'ready' && update.state.version === version

  function remindLater(version: string): void {
    clearReminder()
    reminder = setTimeout(() => {
      reminder = undefined
      if (waiting(version)) show(version)
    }, REMIND_LATER_MS)
  }

  function show(version: string): void {
    toast.success(`mqtt-in ${version} is ready to install`, {
      id: UPDATE_TOAST_ID,
      description:
        'Restart to update. Your connections, settings and history stay as they are. ' +
        'Later reminds you again in 2 hours; the update also installs when you quit.',
      duration: STICKY_TOAST_DURATION,
      action: {
        label: 'Restart now',
        onClick: () => {
          clearReminder()
          void update.install().then((ok) => {
            if (!ok) remindLater(version)
          })
        }
      },
      cancel: { label: 'Later', onClick: () => remindLater(version) },
      // The close button or a swipe: the same as Later.
      onDismiss: () => remindLater(version)
    })
  }

  watch(
    () => update.state,
    (state) => {
      if (state.phase !== 'ready' || !state.version || state.version === announced) return
      const version = state.version
      announced = version
      clearReminder()
      whenMounted(() => show(version))
    },
    { immediate: true }
  )
}
