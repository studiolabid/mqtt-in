<script setup lang="ts">
/**
 * Status bar: "Update" while a downloaded version waits to be installed, so a dismissed
 * "update ready" toast is never the only reminder. Opens Settings › About (Restart & update,
 * What's new).
 */
import { computed } from 'vue'
import { ArrowUpCircleIcon } from '@lucide/vue'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useNavigation } from '@/composables'
import { useUpdateStore } from '@/stores'

const update = useUpdateStore()
const nav = useNavigation()

const version = computed(() => (update.ready ? (update.state.version ?? '') : null))
</script>

<template>
  <Tooltip v-if="version !== null">
    <TooltipTrigger as-child>
      <button
        type="button"
        data-testid="statusbar-update"
        class="flex h-5 items-center gap-1 rounded-md px-1.5 font-medium text-foreground transition-colors outline-none hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-ring"
        :aria-label="`mqtt-in ${version} is ready to install. Open About`"
        @click="nav.openSettings('about')"
      >
        <ArrowUpCircleIcon class="size-3.5" aria-hidden="true" />
        Update
      </button>
    </TooltipTrigger>
    <TooltipContent side="top" align="end">
      mqtt-in {{ version }} is ready — restart to update
    </TooltipContent>
  </Tooltip>
</template>
