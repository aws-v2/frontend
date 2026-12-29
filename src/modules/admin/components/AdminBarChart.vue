<script setup lang="ts">
import { computed } from 'vue'

export interface BarChartDatum {
  label: string
  value: number
  secondaryValue?: number
}

const props = withDefaults(
  defineProps<{
    data: BarChartDatum[]
    color?: string
    secondaryColor?: string
    unit?: string
    height?: number
    primaryLabel?: string
    secondaryLabel?: string
  }>(),
  {
    color: '#2563eb',
    secondaryColor: '#f59e0b',
    unit: '',
    height: 200,
    primaryLabel: 'Primary',
    secondaryLabel: 'Secondary',
  }
)

const maxValue = computed(() => {
  const values = props.data.flatMap((d) =>
    d.secondaryValue !== undefined ? [d.value, d.secondaryValue] : [d.value]
  )
  return Math.max(1, ...values)
})

function barHeight(value: number) {
  return Math.max(2, Math.round((value / maxValue.value) * 100))
}
</script>

<template>
  <div class="w-full">
    <div
      class="flex items-end gap-2 pt-4"
      :style="{ height: `${height}px` }"
    >
      <div
        v-for="item in data"
        :key="item.label"
        class="group relative flex h-full flex-1 flex-col items-center justify-end gap-1"
      >
        <div
          class="pointer-events-none absolute -top-2 z-10 hidden -translate-y-full whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1.5 text-[10px] font-bold text-white shadow-lg group-hover:block"
        >
          <p class="text-slate-300">{{ item.label }}</p>
          <p>{{ primaryLabel }}: {{ item.value.toLocaleString() }}{{ unit }}</p>
          <p v-if="item.secondaryValue !== undefined">
            {{ secondaryLabel }}: {{ item.secondaryValue.toLocaleString() }}{{ unit }}
          </p>
        </div>

        <div class="flex h-full w-full items-end justify-center gap-0.5">
          <div
            class="w-full max-w-[26px] rounded-t-md transition-all duration-300 group-hover:opacity-85"
            :style="{
              height: `${barHeight(item.value)}%`,
              backgroundColor: color,
            }"
          ></div>
          <div
            v-if="item.secondaryValue !== undefined"
            class="w-full max-w-[14px] rounded-t-md transition-all duration-300 group-hover:opacity-85"
            :style="{
              height: `${barHeight(item.secondaryValue)}%`,
              backgroundColor: secondaryColor,
            }"
          ></div>
        </div>
      </div>
    </div>

    <div class="mt-2 flex items-center gap-2 border-t border-slate-100 pt-2">
      <div
        v-for="(item, idx) in data"
        :key="`lbl-${item.label}`"
        class="flex-1 truncate text-center text-[10px] font-semibold text-slate-400"
      >
        {{ data.length > 10 && idx % 2 !== 0 ? '' : item.label }}
      </div>
    </div>
  </div>
</template>
