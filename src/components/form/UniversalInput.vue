<!-- src/components/form/UniversalInput.vue -->
<script setup>
defineProps({
  modelValue: { type: [String, Number, Boolean, Array, Object, null], default: '' },
  field: {
    type: Object,
    required: true
    // Contoh struktur field:
    // { key, label, type: 'text'|'number'|'date'|'select'|'autocomplete'|'textarea'|'checkbox'|'switch', items, readonly, placeholder }
  }
})

const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <!-- Text / Number / Date -->
  <v-text-field
    v-if="['text', 'number', 'date'].includes(field.type || 'text')"
    :model-value="modelValue"
    :label="field.label"
    :type="field.type || 'text'"
    :placeholder="field.placeholder"
    :readonly="field.readonly"
    :disabled="field.disabled"
    density="compact"
    variant="outlined"
    hide-details="auto"
    @update:model-value="emit('update:modelValue', field.type === 'number' ? Number($event) : $event)"
  />

  <!-- Select -->
  <v-select
    v-else-if="field.type === 'select'"
    :model-value="modelValue"
    :label="field.label"
    :items="field.items || []"
    :readonly="field.readonly"
    :disabled="field.disabled"
    density="compact"
    variant="outlined"
    hide-details="auto"
    @update:model-value="emit('update:modelValue', $event)"
  />

  <!-- Autocomplete -->
  <v-autocomplete
    v-else-if="field.type === 'autocomplete'"
    :model-value="modelValue"
    :label="field.label"
    :items="field.items || []"
    :readonly="field.readonly"
    :disabled="field.disabled"
    density="compact"
    variant="outlined"
    hide-details="auto"
    @update:model-value="emit('update:modelValue', $event)"
  />

  <!-- Textarea -->
  <v-textarea
    v-else-if="field.type === 'textarea'"
    :model-value="modelValue"
    :label="field.label"
    :rows="field.rows || 2"
    :readonly="field.readonly"
    density="compact"
    variant="outlined"
    hide-details="auto"
    @update:model-value="emit('update:modelValue', $event)"
  />

  <!-- Switch -->
  <v-switch
    v-else-if="field.type === 'switch'"
    :model-value="Boolean(modelValue)"
    :label="field.label"
    :disabled="field.disabled"
    color="primary"
    density="compact"
    hide-details
    @update:model-value="emit('update:modelValue', $event)"
  />

  <!-- Checkbox -->
  <v-checkbox
    v-else-if="field.type === 'checkbox'"
    :model-value="Boolean(modelValue)"
    :label="field.label"
    :disabled="field.disabled"
    color="primary"
    density="compact"
    hide-details
    @update:model-value="emit('update:modelValue', $event)"
  />
</template>