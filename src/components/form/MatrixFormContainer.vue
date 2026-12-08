<!-- src\components\form\MatrixFormContainer.vue -->

<script setup>
import { computed } from 'vue'
import UniversalInput from './UniversalInput.vue'

const props = defineProps({
  title: {
    type: String,
    default: 'Detail Form'
  },

  modelValue: {
    type: Object,
    default: () => ({})
  },

  matrix: {
    type: Array,
    default: () => []
  },

  scheme: {
    type: Array,
    required: true
  },

  disabled: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits([
  'update:modelValue',
  'save',
  'reset'
])

// =====================================================
// SCHEME LOOKUP
// =====================================================

const schemeMap = computed(() => {
  return new Map(
    props.scheme.map(field => [
      String(field.fieldID),
      field
    ])
  )
})

// =====================================================
// COLUMN COUNT
// =====================================================

const columnCount = computed(() => {
  if (!Array.isArray(props.matrix)) return 0

  return Math.max(
    0,
    ...props.matrix.map(row =>
      Array.isArray(row) ? row.length : 0
    )
  )
})

// =====================================================
// GRID PARSER
// =====================================================

const gridRows = computed(() => {
  if (!Array.isArray(props.matrix)) return []

  return props.matrix.map((row, rowIndex) => {
    const cells = Array.from(
      { length: columnCount.value },
      (_, index) => row?.[index] ?? ''
    )

    const result = []
    let i = 0

    while (i < columnCount.value) {
      const fieldID = cells[i]

      // Explicit blank
      if (fieldID === '#blank') {
        result.push({
          type: 'blank',
          colSpan: 1
        })

        i++
        continue
      }

      // Empty cell
      if (fieldID === '' || fieldID === null) {
        result.push({
          type: 'blank',
          colSpan: 1
        })

        i++
        continue
      }

      // Calculate colspan
      let next = i + 1

      while (
        next < columnCount.value &&
        cells[next] === ''
      ) {
        next++
      }

      const colSpan = next - i

      const field = schemeMap.value.get(
        String(fieldID)
      )

      // Hidden field
      if (field?.inputHidden) {
        result.push({
          type: 'blank',
          colSpan
        })

        i += colSpan
        continue
      }

      // Build field cell
      result.push({
        type: 'field',
        id: String(fieldID),
        scheme: field,
        colSpan,
        rowIndex,
        columnIndex: i
      })

      i += colSpan
    }

    return result
  })
})

// =====================================================
// FIELD CONFIGURATION
// =====================================================

function getFieldConfig(cell) {
  const field = cell.scheme || {}

  return {
    key: cell.id,
    label: field.fieldTitle ?? cell.id,

    type: field.inputComponent ?? 'text',

    items: Array.isArray(field.dropdownSource)
      ? field.dropdownSource
      : [],

    readonly: field.inputReadOnly ?? false,

    disabled: props.disabled,

    bold: field.inputBold ?? false,

    placeholder: field.placeholder ?? '',
    
    rows: field.rows ?? 2
  }
}

// =====================================================
// VALUE HANDLER
// =====================================================

function updateField(fieldID, value) {
  emit('update:modelValue', {
    ...props.modelValue,
    [fieldID]: value
  })
}

</script>

<template>
  <section class="matrix-form-container">

    <!-- HEADER -->
    <div class="form-header">
      <div class="d-flex align-center ga-2">
        <v-icon
          icon="mdi-form-select"
          size="18"
          color="primary"
        />

        <span class="text-subtitle-2 font-weight-bold">
          {{ title }}
        </span>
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

    <!-- MATRIX GRID -->
    <div
      v-if="columnCount > 0"
      class="grid-container"
    >
      <div
        v-for="(row, rowIndex) in gridRows"
        :key="rowIndex"
        class="grid-row"
        :style="{
          gridTemplateColumns:
            `repeat(${columnCount}, minmax(0, 1fr))`
        }"
      >

        <div
          v-for="(cell, cellIndex) in row"
          :key="`${rowIndex}-${cellIndex}`"
          class="grid-cell"
          :class="{
            'grid-field': cell.type === 'field',
            'grid-blank': cell.type === 'blank',
            'input-bold': cell.scheme?.inputBold
          }"
          :style="{
            gridColumn: `span ${cell.colSpan}`
          }"
          :data-field="cell.id"
        >

          <UniversalInput
            v-if="cell.type === 'field'"
            :model-value="modelValue?.[cell.id]"
            :field="getFieldConfig(cell)"
            @update:model-value="
              updateField(cell.id, $event)
            "
          />

        </div>
      </div>
    </div>

  </section>
</template>

<style scoped>
.matrix-form-container {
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

.grid-container {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
}

.grid-row {
  display: grid;
  gap: 6px;
}

.grid-cell {
  min-width: 0;
  padding: 5px;
  box-sizing: border-box;
}

.grid-field {
  background: #e3f0ff;
  border: 1px solid #bad4ee;
  border-radius: 5px;
}

.grid-blank {
  background: transparent;
}

.input-bold :deep(input),
.input-bold :deep(textarea),
.input-bold :deep(.v-field__input) {
  font-weight: 700;
}
</style>
