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
const inboundNeedCheck = computed(() => form.inboundAmount !== inboundEstimate.value)
const outboundNeedCheck = computed(() => form.outboundAmount !== outboundEstimate.value)
const diffNeedCheck = computed(() => form.priceDiff !== estimatedDiff.value)
const dialogTitle = computed(() => (form.id ? '编辑流转记录' : '新建流转记录'))
const dialogDescription = computed(() => {
  return form.id
    ? '继续补齐金额、备注与差价校核，让这条记录保持完整。'
    : '把入库侧、出库侧和差价在同一个弹层里一次确认完成。'
})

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
  <el-dialog v-model="visible" width="min(1120px, 94vw)" destroy-on-close align-center>
    <template #header>
      <div class="inventory-dialog__header">
        <div>
          <span class="eyebrow">Record Editor</span>
          <div class="inventory-dialog__title">{{ dialogTitle }}</div>
          <p class="inventory-dialog__description">{{ dialogDescription }}</p>
        </div>

        <div class="inventory-dialog__flags">
          <span v-if="inboundNeedCheck" class="inventory-dialog__flag">入库金额待核</span>
          <span v-if="outboundNeedCheck" class="inventory-dialog__flag">出库金额待核</span>
          <span v-if="diffNeedCheck" class="inventory-dialog__flag">差价需复核</span>
        </div>
      </div>
    </template>

    <div class="detail-grid inventory-dialog__summary">
      <article class="detail-tile">
        <span class="detail-tile__label">入库估算</span>
        <span class="detail-tile__value">¥ {{ inboundEstimate.toFixed(2) }}</span>
        <span class="detail-tile__note">数量与单价自动推算出的参考金额。</span>
      </article>
      <article class="detail-tile">
        <span class="detail-tile__label">出库估算</span>
        <span class="detail-tile__value">¥ {{ outboundEstimate.toFixed(2) }}</span>
        <span class="detail-tile__note">和实际金额对照，快速判断是否需要复核。</span>
      </article>
      <article class="detail-tile">
        <span class="detail-tile__label">估算差价</span>
        <span class="detail-tile__value">¥ {{ estimatedDiff.toFixed(2) }}</span>
        <span class="detail-tile__note">保持差价单独确认，不让异常被淹没。</span>
      </article>
    </div>

    <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
      <section class="inventory-dialog__section">
        <div class="inventory-dialog__section-head">
          <h3>入库侧</h3>
          <p>记录主体、数量与金额，保持来源清晰。</p>
        </div>

        <div class="inventory-dialog__grid">
          <el-form-item label="业务日期" prop="businessDate">
            <el-date-picker
              v-model="form.businessDate"
              type="date"
              value-format="YYYY-MM-DD"
              placeholder="选择业务日期"
            />
          </el-form-item>

          <el-form-item label="入库单位" prop="inboundUnit">
            <el-input v-model="form.inboundUnit" placeholder="例如：常州教育装备集采仓" />
          </el-form-item>

          <el-form-item label="入库名称" prop="inboundName">
            <el-input v-model="form.inboundName" placeholder="例如：学生台式机" />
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
          <h3>出库侧</h3>
          <p>沿用同样的字段结构，减少对照时的认知切换。</p>
        </div>

        <div class="inventory-dialog__grid">
          <el-form-item label="出库单位" prop="outboundUnit">
            <el-input v-model="form.outboundUnit" placeholder="例如：博爱小学" />
          </el-form-item>

          <el-form-item label="出库名称" prop="outboundName">
            <el-input v-model="form.outboundName" placeholder="例如：交换机" />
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
          <h3>校核与备注</h3>
          <p>差价单独确认，备注保留业务上下文。</p>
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
              placeholder="补充异常原因、调拨背景或核对结论"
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
.inventory-dialog__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 18px;
}

.inventory-dialog__title {
  margin-top: 18px;
  font-size: clamp(28px, 4vw, 40px);
  font-weight: 650;
  line-height: 1.08;
  letter-spacing: -0.04em;
}

.inventory-dialog__description {
  max-width: 34em;
  margin: 10px 0 0;
  color: var(--text-secondary);
  line-height: 1.82;
}

.inventory-dialog__flags {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.inventory-dialog__flag {
  display: inline-flex;
  align-items: center;
  min-height: 34px;
  padding: 0 14px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 999px;
  background: rgba(242, 190, 125, 0.12);
  color: #ffe0b2;
  font-size: 12px;
  letter-spacing: 0.08em;
}

.inventory-dialog__summary {
  margin-bottom: 24px;
}

.inventory-dialog__section {
  display: grid;
  gap: 18px;
  padding-top: 22px;
}

.inventory-dialog__section + .inventory-dialog__section {
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.inventory-dialog__section-head h3 {
  margin: 0;
  font-size: 22px;
  font-weight: 650;
  letter-spacing: -0.03em;
}

.inventory-dialog__section-head p {
  margin: 8px 0 0;
  color: var(--text-secondary);
  line-height: 1.78;
}

.inventory-dialog__grid {
  display: grid;
  gap: 18px;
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
  .inventory-dialog__header {
    flex-direction: column;
  }

  .inventory-dialog__flags {
    justify-content: flex-start;
  }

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
