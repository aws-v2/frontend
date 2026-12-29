<script setup lang="ts">
import { computed } from 'vue'

export interface TrendSeries {
  name: string
  color: string
  values: number[]
}

const props = withDefaults(
  defineProps<{
    labels: string[]
    series: TrendSeries[]
    height?: number
    unit?: string
    maxOverride?: number
  }>(),
  {
    height: 190,
    unit: '',
  }
)

const width = 640
const padLeft = 40
const padRight = 14
const padTop = 14
const padBottom = 26

const chartW = width - padLeft - padRight
const chartH = computed(() => props.height - padTop - padBottom)

const maxVal = computed(() => {
  if (props.maxOverride !== undefined) return props.maxOverride
  const all = props.series.flatMap((s) => s.values)
  const raw = Math.max(1, ...all)
  return Math.ceil(raw * 1.15)
})

const yTicks = computed(() => {
  return [1, 0.75, 0.5, 0.25, 0].map((frac) => ({
    value: Math.round(maxVal.value * frac),
    y: padTop + chartH.value * (1 - frac),
  }))
})

function pointsFor(values: number[]) {
  if (!values.length) return ''
  return values
    .map((v, i) => {
      const x =
        values.length === 1
          ? padLeft + chartW / 2
          : padLeft + (i / (values.length - 1)) * chartW
      const y = padTop + chartH.value * (1 - Math.min(v, maxVal.value) / maxVal.value)
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')
}

function areaFor(values: number[]) {
  if (values.length < 2) return ''
  const line = pointsFor(values)
  const firstX = padLeft
  const lastX = padLeft + chartW
  const baseY = padTop + chartH.value
  return `M ${firstX},${baseY} L ${line} L ${lastX},${baseY} Z`
}

const visibleLabels = computed(() => {
  const step = Math.max(1, Math.ceil(props.labels.length / 7))
  return props.labels.map((label, idx) => ({
    label,
    idx,
    show: idx % step === 0 || idx === props.labels.length - 1,
    x:
      props.labels.length === 1
        ? padLeft + chartW / 2
        : padLeft + (idx / (props.labels.length - 1)) * chartW,
  }))
})
</script>

<template>
  <div class="w-full">
    <div v-if="series.length > 1" class="mb-3 flex flex-wrap items-center gap-4">
      <div
        v-for="s in series"
        :key="s.name"
        class="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600"
      >
        <span
          class="h-2.5 w-2.5 rounded-full"
          :style="{ backgroundColor: s.color }"
        ></span>
        {{ s.name }}
      </div>
    </div>

    <svg
      :viewBox="`0 0 ${width} ${height}`"
      class="h-auto w-full overflow-visible"
      preserveAspectRatio="xMidYMid meet"
    >
      <g v-for="tick in yTicks" :key="tick.value">
        <line
          :x1="padLeft"
          :x2="width - padRight"
          :y1="tick.y"
          :y2="tick.y"
          stroke="#e2e8f0"
          stroke-dasharray="3 3"
          stroke-width="1"
        />
        <text
          :x="padLeft - 6"
          :y="tick.y + 3"
          text-anchor="end"
          class="fill-slate-400 text-[9px] font-semibold"
        >
          {{ tick.value }}{{ unit }}
        </text>
      </g>

      <template v-for="s in series" :key="`series-${s.name}`">
        <path
          v-if="series.length === 1 && s.values.length > 1"
          :d="areaFor(s.values)"
          :fill="s.color"
          fill-opacity="0.1"
        />
        <polyline
          fill="none"
          :stroke="s.color"
          stroke-width="2.2"
          stroke-linecap="round"
          stroke-linejoin="round"
          :points="pointsFor(s.values)"
        />
      </template>

      <g v-for="item in visibleLabels" :key="item.idx">
        <text
          v-if="item.show"
          :x="item.x"
          :y="height - 6"
          text-anchor="middle"
          class="fill-slate-400 text-[9px] font-semibold"
        >
          {{ item.label }}
        </text>
      </g>
    </svg>
  </div>
</template>
