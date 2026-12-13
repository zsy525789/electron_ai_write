<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  x: { type: Number, default: 0 },
  y: { type: Number, default: 0 },
  items: { type: Array, default: () => [] }
})
const emit = defineEmits(['select', 'close'])

const menuRef = ref(null)
const pos = ref({ x: 0, y: 0 })

watch(
  () => props.open,
  async (v) => {
    if (!v) return
    pos.value = { x: props.x, y: props.y }
    await Promise.resolve()
    // 超出视口时向左/向上翻转
    const el = menuRef.value
    if (!el) return
    const rect = el.getBoundingClientRect()
    const nx = Math.min(props.x, window.innerWidth - rect.width - 8)
    const ny = Math.min(props.y, window.innerHeight - rect.height - 8)
    pos.value = { x: Math.max(8, nx), y: Math.max(8, ny) }
  }
)

function onGlobalClick(e) {
  if (props.open && menuRef.value && !menuRef.value.contains(e.target)) emit('close')
}
onMounted(() => window.addEventListener('mousedown', onGlobalClick))
onUnmounted(() => window.removeEventListener('mousedown', onGlobalClick))
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      ref="menuRef"
      class="fixed z-[60] min-w-36 overflow-hidden rounded-lg border border-neutral-200 bg-white py-1 shadow-lg dark:border-neutral-700 dark:bg-neutral-900"
      :style="{ left: pos.x + 'px', top: pos.y + 'px' }"
      @contextmenu.prevent
    >
      <button
        v-for="item in items"
        :key="item.key"
        type="button"
        class="block w-full px-3 py-1.5 text-left text-[12.5px] transition"
        :class="
          item.danger
            ? 'text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10'
            : 'text-neutral-600 hover:bg-neutral-50 dark:text-neutral-300 dark:hover:bg-neutral-800'
        "
        @click="$emit('select', item.key)"
      >
        {{ item.label }}
      </button>
    </div>
  </Teleport>
</template>
