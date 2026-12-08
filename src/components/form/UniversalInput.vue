
<script setup>
defineProps({
  modelValue: {
    type: [String, Number, Boolean, Array, Object, null],
    default: ''
  },

  field: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <!-- TEXT / NUMBER / DATE -->
  <v-text-field
    v-if="['text', 'number', 'date'].includes(field.type || 'text')"
    :model-value="modelValue"
    :label="field.label"
    :type="field.type || 'text'"
    :placeholder="field.placeholder"
    :readonly="field.readonly"
    :disabled="field.disabled"
    :class="{ 'input-bold': field.bold }"
    density="compact"
    variant="outlined"
    hide-details="auto"
    @update:model-value="
      emit(
        'update:modelValue',
        field.type === 'number'
          ? ($event === '' || $event === null ? '' : Number($event))
          : $event
      )
    "
  />

  <!-- SELECT -->
  <v-select
    v-else-if="field.type === 'select'"
    :model-value="modelValue"
    :label="field.label"
    :items="field.items || []"
    :placeholder="field.placeholder"
    :readonly="field.readonly"
    :disabled="field.disabled"
    :class="{ 'input-bold': field.bold }"
    density="compact"
    variant="outlined"
    hide-details="auto"
    @update:model-value="emit('update:modelValue', $event)"
  />

  <!-- AUTOCOMPLETE -->
  <v-autocomplete
    v-else-if="field.type === 'autocomplete'"
    :model-value="modelValue"
    :label="field.label"
    :items="field.items || []"
    :placeholder="field.placeholder"
    :readonly="field.readonly"
    :disabled="field.disabled"
    :class="{ 'input-bold': field.bold }"
    density="compact"
    variant="outlined"
    hide-details="auto"
    @update:model-value="emit('update:modelValue', $event)"
  />

  <!-- TEXTAREA -->
  <v-textarea
    v-else-if="field.type === 'textarea'"
    :model-value="modelValue"
    :label="field.label"
    :placeholder="field.placeholder"
    :rows="field.rows || 2"
    :readonly="field.readonly"
    :disabled="field.disabled"
    :class="{ 'input-bold': field.bold }"
    density="compact"
    variant="outlined"
    hide-details="auto"
    @update:model-value="emit('update:modelValue', $event)"
  />

  <!-- SWITCH -->
  <v-switch
    v-else-if="field.type === 'switch'"
    :model-value="Boolean(modelValue)"
    :label="field.label"
    :readonly="field.readonly"
    :disabled="field.disabled"
    color="primary"
    density="compact"
    hide-details
    @update:model-value="emit('update:modelValue', $event)"
  />

  <!-- CHECKBOX -->
  <v-checkbox
    v-else-if="field.type === 'checkbox'"
    :model-value="Boolean(modelValue)"
    :label="field.label"
    :readonly="field.readonly"
    :disabled="field.disabled"
    color="primary"
    density="compact"
    hide-details
    @update:model-value="emit('update:modelValue', $event)"
  />

  <!-- FALLBACK -->
  <v-text-field
    v-else
    :model-value="modelValue"
    :label="field.label"
    :placeholder="field.placeholder"
    :readonly="field.readonly"
    :disabled="field.disabled"
    :class="{ 'input-bold': field.bold }"
    density="compact"
    variant="outlined"
    hide-details="auto"
    @update:model-value="emit('update:modelValue', $event)"
  />
</template>

<style scoped>
.input-bold {
  font-weight: 700;
}

.input-bold :deep(input),
.input-bold :deep(textarea),
.input-bold :deep(.v-field__input),
.input-bold :deep(.v-select__selection-text) {
  font-weight: 700;
}
</style>
