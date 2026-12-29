<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import ResourceStatusBadge from '@/modules/org/components/staff_account/ResourceStatusBadge.vue'
import AccessLevelBadge from './AccessLevelBadge.vue'
import type { BucketAccessLevel, StorageBucket } from '@/modules/org/types/storage'
import {
  accessMeta, avgObjectSize, formatDate, formatGb, relativeTime,
  toneBar, toneText, usagePct, usageTone,
} from '@/modules/org/utils/storageFormat'

const props = defineProps<{ bucket: StorageBucket | null }>()
const emit = defineEmits<{ close: []; 'request-storage': [bucket: StorageBucket] }>()

const copied = ref<string | null>(null)

const pct = computed(() =>
  props.bucket ? usagePct(props.bucket.storageUsedGb, props.bucket.storageLimitGb) : 0,
)
const tone = computed(() => usageTone(pct.value))
const accessDescription = computed(
  () => accessMeta[props.bucket?.accessLevel as BucketAccessLevel]?.description ?? '',
)

async function copy(label: string, value?: string) {
  if (!value) return
  try {
    await navigator.clipboard.writeText(value)
    copied.value = label
    setTimeout(() => {
      if (copied.value === label) copied.value = null
    }, 1500)
  } catch {
    /* clipboard unavailable: ignore */
  }
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.bucket) emit('close')
}
onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = ''
})
watch(
  () => props.bucket,
  (b) => {
    document.body.style.overflow = b ? 'hidden' : ''
  },
)

function flag(value?: boolean) {
  if (value === undefined) return { text: 'Not reported', cls: 'bg-gray-100 text-gray-600' }
  return value
    ? { text: 'Enabled', cls: 'bg-green-50 text-green-700' }
    : { text: 'Disabled', cls: 'bg-gray-100 text-gray-600' }
}
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200"
      enter-from-class="opacity-0"
      leave-active-class="transition duration-150"
      leave-to-class="opacity-0"
    >
      <div v-if="bucket" class="fixed inset-0 z-50 flex justify-end">
        <div class="absolute inset-0 bg-gray-900/40" @click="emit('close')" />

        <aside
          class="relative flex h-full w-full max-w-md flex-col bg-white shadow-xl"
          role="dialog"
          aria-modal="true"
          :aria-label="`Bucket ${bucket.name}`"
        >
          <header class="flex items-start justify-between gap-3 border-b border-gray-100 p-5">
            <div class="min-w-0">
              <p class="text-xs font-semibold uppercase tracking-wider text-gray-500">Bucket</p>
              <h2 class="mt-1 truncate text-lg font-semibold text-gray-900">{{ bucket.name }}</h2>
              <div class="mt-2 flex flex-wrap items-center gap-2">
                <ResourceStatusBadge :status="bucket.status" />
                <AccessLevelBadge :level="bucket.accessLevel" />
              </div>
            </div>
            <button
              type="button"
              class="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              aria-label="Close details"
              @click="emit('close')"
            >
              <svg class="h-5 w-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2">
                <path d="m5 5 10 10M15 5 5 15" stroke-linecap="round" />
              </svg>
            </button>
          </header>

          <div class="flex-1 space-y-6 overflow-y-auto p-5">
            <!-- Usage -->
            <section>
              <div class="flex items-baseline justify-between">
                <p class="text-sm font-medium text-gray-800">
                  {{ formatGb(bucket.storageUsedGb) }}
                  <span class="font-normal text-gray-500">/ {{ formatGb(bucket.storageLimitGb) }}</span>
                </p>
                <p class="text-xs font-medium" :class="toneText[tone]">{{ pct.toFixed(1) }}%</p>
              </div>
              <div class="mt-2 h-2 overflow-hidden rounded-full bg-gray-100">
                <div class="h-full rounded-full" :class="toneBar[tone]" :style="{ width: `${pct}%` }" />
              </div>
              <p class="mt-2 text-xs text-gray-500">
                {{ formatGb(Math.max(bucket.storageLimitGb - bucket.storageUsedGb, 0)) }} free in this bucket
              </p>
            </section>

            <!-- Identifiers -->
            <section class="space-y-3">
              <h3 class="text-xs font-semibold uppercase tracking-wider text-gray-500">Identifiers</h3>

              <div class="flex items-center justify-between gap-3 rounded-lg border border-gray-200 p-3">
                <div class="min-w-0">
                  <p class="text-xs text-gray-500">Bucket ID</p>
                  <p class="truncate font-mono text-sm text-gray-900">{{ bucket.id }}</p>
                </div>
                <button
                  type="button"
                  class="shrink-0 rounded-md border border-gray-200 px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50"
                  @click="copy('id', bucket.id)"
                >
                  {{ copied === 'id' ? 'Copied' : 'Copy' }}
                </button>
              </div>

              <div
                v-if="bucket.endpoint"
                class="flex items-center justify-between gap-3 rounded-lg border border-gray-200 p-3"
              >
                <div class="min-w-0">
                  <p class="text-xs text-gray-500">Endpoint</p>
                  <p class="truncate font-mono text-sm text-gray-900">{{ bucket.endpoint }}</p>
                </div>
                <button
                  type="button"
                  class="shrink-0 rounded-md border border-gray-200 px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50"
                  @click="copy('endpoint', bucket.endpoint)"
                >
                  {{ copied === 'endpoint' ? 'Copied' : 'Copy' }}
                </button>
              </div>
            </section>

            <!-- Access -->
            <section>
              <h3 class="text-xs font-semibold uppercase tracking-wider text-gray-500">Access</h3>
              <p class="mt-2 text-sm text-gray-600">{{ accessDescription }}</p>
            </section>

            <!-- Protection -->
            <section>
              <h3 class="text-xs font-semibold uppercase tracking-wider text-gray-500">Protection</h3>
              <ul class="mt-2 divide-y divide-gray-100 rounded-lg border border-gray-200">
                <li class="flex items-center justify-between px-3 py-2.5 text-sm">
                  <span class="text-gray-700">Versioning</span>
                  <span class="rounded-full px-2 py-0.5 text-xs font-medium" :class="flag(bucket.versioning).cls">
                    {{ flag(bucket.versioning).text }}
                  </span>
                </li>
                <li class="flex items-center justify-between px-3 py-2.5 text-sm">
                  <span class="text-gray-700">Encryption at rest</span>
                  <span class="rounded-full px-2 py-0.5 text-xs font-medium" :class="flag(bucket.encryption).cls">
                    {{ flag(bucket.encryption).text }}
                  </span>
                </li>
              </ul>
            </section>

            <!-- Facts -->
            <section>
              <h3 class="text-xs font-semibold uppercase tracking-wider text-gray-500">Details</h3>
              <dl class="mt-2 grid grid-cols-2 gap-4">
                <div>
                  <dt class="text-xs text-gray-500">Objects</dt>
                  <dd class="mt-1 text-sm font-medium text-gray-900">{{ bucket.objectCount.toLocaleString() }}</dd>
                </div>
                <div>
                  <dt class="text-xs text-gray-500">Average object size</dt>
                  <dd class="mt-1 text-sm font-medium text-gray-900">{{ avgObjectSize(bucket) }}</dd>
                </div>
                <div>
                  <dt class="text-xs text-gray-500">Region</dt>
                  <dd class="mt-1 text-sm font-medium text-gray-900">{{ bucket.region }}</dd>
                </div>
                <div>
                  <dt class="text-xs text-gray-500">Created</dt>
                  <dd class="mt-1 text-sm font-medium text-gray-900">{{ formatDate(bucket.createdAt) }}</dd>
                </div>
                <div>
                  <dt class="text-xs text-gray-500">Last activity</dt>
                  <dd class="mt-1 text-sm font-medium text-gray-900">{{ relativeTime(bucket.lastActivityAt) }}</dd>
                </div>
                <div v-if="bucket.createdBy">
                  <dt class="text-xs text-gray-500">Created by</dt>
                  <dd class="mt-1 truncate text-sm font-medium text-gray-900">{{ bucket.createdBy }}</dd>
                </div>
              </dl>
            </section>
          </div>

          <footer class="border-t border-gray-100 p-4">
            <button
              type="button"
              class="w-full rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
              @click="emit('request-storage', bucket)"
            >
              Request more storage
            </button>
          </footer>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>