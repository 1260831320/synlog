<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'

import { saveInventoryRecord } from '@/modules/inventory/api'

import type { InventoryRecord, InventoryRecordForm } from '../types'

const props = defineProps<{
  modelValue: boolean
  editingRecord: InventoryRecord | null
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  submitted: []
}>()

const formRef = ref<FormInstance>()
const submitting = ref(false)

const visible = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value),
})

const form = reactive<InventoryRecordForm>({
  businessDate: '',
  inboundUnit: '',
  inboundName: '',
  inboundQuantity: 1,
  inboundUnitPrice: 0,
  inboundAmount: 0,
  outboundUnit: '',
  outboundName: '',
  outboundQuantity: 1,
  outboundUnitPrice: 0,
  outboundAmount: 0,
  remark: '',
  priceDiff: 0,
})

const rules: FormRules<InventoryRecordForm> = {
  businessDate: [{ required: true, message: '请选择业务日期', trigger: 'change' }],
  inboundUnit: [{ required: true, message: '请输入入库单位', trigger: 'blur' }],
  inboundName: [{ required: true, message: '请输入入库名称', trigger: 'blur' }],
  inboundQuantity: [{ required: true, message: '请输入入库数量', trigger: 'change' }],
  inboundUnitPrice: [{ required: true, message: '请输入入库单价', trigger: 'change' }],
  inboundAmount: [{ required: true, message: '请输入入库金额', trigger: 'change' }],
  outboundUnit: [{ required: true, message: '请输入出库单位', trigger: 'blur' }],
  outboundName: [{ required: true, message: '请输入出库名称', trigger: 'blur' }],
  outboundQuantity: [{ required: true, message: '请输入出库数量', trigger: 'change' }],
  outboundUnitPrice: [{ required: true, message: '请输入出库单价', trigger: 'change' }],
  outboundAmount: [{ required: true, message: '请输入出库金额', trigger: 'change' }],
}

function roundMoney(value: number) {
  return Number(value.toFixed(2))
}

const inboundEstimate = computed(() => roundMoney(form.inboundQuantity * form.inboundUnitPrice))
const outboundEstimate = computed(() => roundMoney(form.outboundQuantity * form.outboundUnitPrice))
const estimatedDiff = computed(() => roundMoney(form.outboundAmount - form.inboundAmount))
const dialogTitle = computed(() => (form.id ? '编辑库存记录' : '新增库存记录'))

function resetForm() {
  form.id = undefined
  form.businessDate = ''
  form.inboundUnit = ''
  form.inboundName = ''
  form.inboundQuantity = 1
  form.inboundUnitPrice = 0
  form.inboundAmount = 0
  form.outboundUnit = ''
  form.outboundName = ''
  form.outboundQuantity = 1
  form.outboundUnitPrice = 0
  form.outboundAmount = 0
  form.remark = ''
  form.priceDiff = 0
  formRef.value?.clearValidate()
}

watch(
  () => props.modelValue,
  (opened) => {
    if (!opened) {
      resetForm()
      return
    }

    if (!props.editingRecord) {
      resetForm()
      return
    }

    Object.assign(form, props.editingRecord)
    formRef.value?.clearValidate()
  },
)

async function handleSubmit() {
  const instance = formRef.value

  if (!instance) {
    return
  }

  await instance.validate()
  submitting.value = true

  try {
    await saveInventoryRecord({ ...form })
    ElMessage.success(form.id ? '记录已更新' : '记录已创建')
    emit('update:modelValue', false)
    emit('submitted')
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <el-dialog v-model="visible" width="min(1080px, 94vw)" destroy-on-close align-center>
    <template #header>
      <div class="inventory-dialog__header">
        <div>
          <span class="page-kicker">表单弹窗</span>
          <div class="inventory-dialog__title">{{ dialogTitle }}</div>
          <p class="inventory-dialog__description">新增和编辑共用同一张弹窗表单，提交前先做基础校验。</p>
        </div>
      </div>
    </template>

    <div class="summary-grid inventory-dialog__summary">
      <article class="summary-card">
        <span class="summary-card__label">入库测算</span>
        <strong class="summary-card__value">¥{{ inboundEstimate.toFixed(2) }}</strong>
      </article>
      <article class="summary-card">
        <span class="summary-card__label">出库测算</span>
        <strong class="summary-card__value">¥{{ outboundEstimate.toFixed(2) }}</strong>
      </article>
      <article class="summary-card">
        <span class="summary-card__label">差价测算</span>
        <strong class="summary-card__value">¥{{ estimatedDiff.toFixed(2) }}</strong>
      </article>
    </div>

    <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
      <section class="inventory-dialog__section">
        <div class="inventory-dialog__section-head">
          <h3>入库信息</h3>
        </div>

        <div class="inventory-dialog__grid">
          <el-form-item label="业务日期" prop="businessDate">
            <el-date-picker
              v-model="form.businessDate"
              type="date"
              value-format="YYYY-MM-DD"
              placeholder="请选择业务日期"
            />
          </el-form-item>

          <el-form-item label="入库单位" prop="inboundUnit">
            <el-input v-model="form.inboundUnit" placeholder="请输入入库单位" />
          </el-form-item>

          <el-form-item label="入库名称" prop="inboundName">
            <el-input v-model="form.inboundName" placeholder="请输入入库名称" />
          </el-form-item>

          <el-form-item label="入库数量" prop="inboundQuantity">
            <el-input-number v-model="form.inboundQuantity" :min="0" :step="1" controls-position="right" />
          </el-form-item>

          <el-form-item label="入库单价" prop="inboundUnitPrice">
            <el-input-number
              v-model="form.inboundUnitPrice"
              :min="0"
              :step="0.1"
              :precision="2"
              controls-position="right"
            />
          </el-form-item>

          <el-form-item label="入库金额" prop="inboundAmount">
            <el-input-number
              v-model="form.inboundAmount"
              :min="0"
              :step="0.1"
              :precision="2"
              controls-position="right"
            />
          </el-form-item>
        </div>
      </section>

      <section class="inventory-dialog__section">
        <div class="inventory-dialog__section-head">
          <h3>出库信息</h3>
        </div>

        <div class="inventory-dialog__grid">
          <el-form-item label="出库单位" prop="outboundUnit">
            <el-input v-model="form.outboundUnit" placeholder="请输入出库单位" />
          </el-form-item>

          <el-form-item label="出库名称" prop="outboundName">
            <el-input v-model="form.outboundName" placeholder="请输入出库名称" />
          </el-form-item>

          <el-form-item label="出库数量" prop="outboundQuantity">
            <el-input-number v-model="form.outboundQuantity" :min="0" :step="1" controls-position="right" />
          </el-form-item>

          <el-form-item label="出库单价" prop="outboundUnitPrice">
            <el-input-number
              v-model="form.outboundUnitPrice"
              :min="0"
              :step="0.1"
              :precision="2"
              controls-position="right"
            />
          </el-form-item>

          <el-form-item label="出库金额" prop="outboundAmount">
            <el-input-number
              v-model="form.outboundAmount"
              :min="0"
              :step="0.1"
              :precision="2"
              controls-position="right"
            />
          </el-form-item>
        </div>
      </section>

      <section class="inventory-dialog__section">
        <div class="inventory-dialog__section-head">
          <h3>备注与差价</h3>
        </div>

        <div class="inventory-dialog__grid inventory-dialog__grid--final">
          <el-form-item label="差价" prop="priceDiff">
            <el-input-number v-model="form.priceDiff" :step="0.1" :precision="2" controls-position="right" />
          </el-form-item>

          <el-form-item label="备注">
            <el-input
              v-model="form.remark"
              type="textarea"
              :rows="4"
              placeholder="填写异常说明或业务备注"
            />
          </el-form-item>
        </div>
      </section>
    </el-form>

    <template #footer>
      <div class="inventory-dialog__footer">
        <el-button @click="visible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">
          {{ form.id ? '保存修改' : '确认创建' }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped>
.inventory-dialog__title {
  margin-top: 12px;
  font-size: 28px;
  font-weight: 700;
}

.inventory-dialog__description {
  margin: 10px 0 0;
  color: var(--text-secondary);
  line-height: 1.75;
}

.inventory-dialog__summary {
  margin-bottom: 24px;
}

.inventory-dialog__summary .summary-card {
  padding: 18px 20px;
  border-radius: 18px;
  background: #f7faff;
}

.inventory-dialog__section {
  display: grid;
  gap: 16px;
  padding-top: 20px;
}

.inventory-dialog__section + .inventory-dialog__section {
  border-top: 1px solid var(--line-soft);
}

.inventory-dialog__section-head h3 {
  margin: 0;
  font-size: 18px;
}

.inventory-dialog__grid {
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.inventory-dialog__grid--final {
  grid-template-columns: minmax(220px, 0.8fr) minmax(0, 2.2fr);
}

.inventory-dialog__footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

@media (max-width: 1024px) {
  .inventory-dialog__grid,
  .inventory-dialog__grid--final {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 720px) {
  .inventory-dialog__grid,
  .inventory-dialog__grid--final {
    grid-template-columns: 1fr;
  }

  .inventory-dialog__footer {
    flex-direction: column-reverse;
  }
}
</style>
