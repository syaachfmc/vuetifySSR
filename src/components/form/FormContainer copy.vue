<!-- src/components/form/FormContainer.vue -->
<script setup>
import UniversalInput from './UniversalInput.vue'

const props = defineProps({
  title: { type: String, default: 'Detail Form' },
  modelValue: { type: Object, default: () => ({}) },
  fields: { type: Array, required: true },
  disabled: { type: Boolean, default: false }
})

const emit = defineEmits(['update:modelValue', 'save', 'reset'])

function updateField(key, value) {
  emit('update:modelValue', {
    ...props.modelValue,
    [key]: value
  })
}
</script>

<template>
  <section class="form-container">
    <div class="form-header">
      <div class="d-flex align-center ga-2">
        <v-icon icon="mdi-form-select" size="18" color="primary" />
        <span class="text-subtitle-2 font-weight-bold">{{ title }}</span>
      </div>
      <div class="d-flex align-center ga-2">
        <slot name="header-actions" />
        <v-btn
          size="x-small"
          variant="text"
          color="secondary"
          class="text-none"
          :disabled="disabled"
          @click="emit('reset')"
        >
          Reset
        </v-btn>
        <v-btn
          size="x-small"
          variant="flat"
          color="primary"
          prepend-icon="mdi-content-save-outline"
          class="text-none"
          :disabled="disabled"
          @click="emit('save')"
        >
          Apply Changes
        </v-btn>
      </div>
    </div>

    <div class="form-grid">
      <div
        v-for="field in fields"
        :key="field.key"
        class="form-grid-item"
        :style="{ flex: `1 1 ${field.minWidth || '200px'}`, maxWidth: field.maxWidth || '100%' }"
      >
        <UniversalInput
          :model-value="modelValue?.[field.key]"
          :field="{ ...field, disabled: disabled || field.disabled }"
          @update:model-value="updateField(field.key, $event)"
        />
      </div>
    </div>
  </section>
</template>

<style scoped>
.form-container {
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 10px 14px;
  background-color: #f8fafc;
  border: 1px solid #cbd5e1;

  border-radius: 6px;
}

.form-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #e2e8f0;
  padding-bottom: 6px;
}

.form-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.form-grid-item {
  min-width: 160px;
}
</style>