<script setup lang="ts">
import { reactive, ref } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import { useRoute, useRouter } from 'vue-router'

import UserManualDialog from '@/modules/system/components/UserManualDialog.vue'
import { getCurrentManual } from '@/modules/system/api'
import type { LoginCommand, UserManualDocument } from '@/modules/system/types'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const formRef = ref<FormInstance>()
const loading = ref(false)
const manualVisible = ref(false)
const manualLoading = ref(false)
const manual = ref<UserManualDocument | null>(null)

const isMockMode = import.meta.env.VITE_USE_MOCK !== 'false'

const demoAccounts = [
  {
    label: 'Platform Admin',
    username: 'demo.admin',
    password: 'toolbox',
    hint: 'Full workflow preview',
  },
  {
    label: 'Read Only',
    username: 'demo.viewer',
    password: 'toolbox',
    hint: 'Review-only perspective',
  },
]

const form = reactive<LoginCommand>({
  username: demoAccounts[0].username,
  password: demoAccounts[0].password,
})

const rules: FormRules<LoginCommand> = {
  username: [{ required: true, message: 'Please enter the account', trigger: 'blur' }],
  password: [{ required: true, message: 'Please enter the password', trigger: 'blur' }],
}

function fillAccount(account: (typeof demoAccounts)[number]) {
  form.username = account.username
  form.password = account.password
}

async function handleSubmit() {
  const isValid = await formRef.value?.validate().then(() => true).catch(() => false)

  if (!isValid) {
    return
  }

  loading.value = true

  try {
    await authStore.signIn({ ...form })
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/inventory'
    await router.replace(redirect)
  } finally {
    loading.value = false
  }
}

async function handleOpenManual() {
  manualVisible.value = true

  if (manual.value || manualLoading.value) {
    return
  }

  manualLoading.value = true

  try {
    manual.value = await getCurrentManual()
  } finally {
    manualLoading.value = false
  }
}
</script>

<template>
  <div class="auth-page">
    <div class="auth-page__shell">
      <section class="auth-stage glass-panel" v-reveal>
        <div class="auth-stage__top">
          <span class="eyebrow">Synlog Access</span>
          <span class="status-note">
            <span class="status-note__dot"></span>
            {{ isMockMode ? 'Mock Contract Ready' : 'Live API' }}
          </span>
        </div>

        <h1 class="auth-stage__title">Enter the system through a contract-stable login flow.</h1>
        <p class="auth-stage__description">
          The frontend uses mock login data today, but the request contract is already aligned with the reserved
          backend design based on Spring Security and Redis token storage.
        </p>

        <div class="auth-stage__metrics">
          <article class="detail-tile">
            <span class="detail-tile__label">Auth Path</span>
            <span class="detail-tile__value">Spring Security</span>
            <span class="detail-tile__note">Frontend and backend share the same login contract.</span>
          </article>
          <article class="detail-tile">
            <span class="detail-tile__label">Token Store</span>
            <span class="detail-tile__value">Redis Reserved</span>
            <span class="detail-tile__note">The API shape does not change when the real store is enabled.</span>
          </article>
          <article class="detail-tile">
            <span class="detail-tile__label">Manual Entry</span>
            <span class="detail-tile__value">Manual API</span>
            <span class="detail-tile__note">The same button can later load an OSS-backed document source.</span>
          </article>
        </div>
      </section>

      <section class="auth-form glass-panel" v-reveal="120">
        <div class="auth-form__header">
          <span class="eyebrow">Console Login</span>
          <h2 class="auth-form__title">Sign in to Synlog</h2>
          <p class="auth-form__description">
            Use a demo account to complete the frontend login flow now. Later, switch to the live backend without
            changing the page-level contract.
          </p>
        </div>

        <div class="account-switcher">
          <button
            v-for="account in demoAccounts"
            :key="account.username"
            type="button"
            class="account-switcher__item"
            @click="fillAccount(account)"
          >
            <strong>{{ account.label }}</strong>
            <span>{{ account.username }} / {{ account.password }}</span>
            <small>{{ account.hint }}</small>
          </button>
        </div>

        <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          label-position="top"
          size="large"
          @submit.prevent="handleSubmit"
        >
          <div class="auth-form__fields">
            <el-form-item label="Account" prop="username">
              <el-input
                v-model="form.username"
                autocomplete="username"
                placeholder="Enter account"
              />
            </el-form-item>

            <el-form-item label="Password" prop="password">
              <el-input
                v-model="form.password"
                autocomplete="current-password"
                show-password
                type="password"
                placeholder="Enter password"
              />
            </el-form-item>
          </div>

          <p class="auth-form__note">
            When the backend login endpoint is ready, set `VITE_USE_MOCK=false` and keep the same page flow.
          </p>

          <div class="auth-form__actions">
            <el-button type="primary" :loading="loading" @click="handleSubmit">
              Enter Console
            </el-button>
            <el-button @click="handleOpenManual">&#20351;&#29992;&#25163;&#20876;</el-button>
          </div>
        </el-form>
      </section>
    </div>

    <UserManualDialog v-model="manualVisible" :loading="manualLoading" :manual="manual" />
  </div>
</template>

<style scoped>
.auth-page {
  display: grid;
  place-items: center;
  width: var(--page-width);
  min-height: 100vh;
  padding: 24px 0;
  margin: 0 auto;
}

.auth-page__shell {
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(380px, 0.9fr);
  gap: 20px;
  width: 100%;
}

.auth-stage,
.auth-form {
  padding: clamp(26px, 4vw, 42px);
}

.auth-stage {
  display: grid;
  gap: 26px;
  min-height: 720px;
  align-content: space-between;
  background:
    radial-gradient(circle at top right, rgba(141, 192, 255, 0.18), transparent 28%),
    radial-gradient(circle at bottom left, rgba(146, 255, 239, 0.08), transparent 24%),
    linear-gradient(180deg, rgba(19, 24, 34, 0.92), rgba(8, 11, 17, 0.88));
}

.auth-stage__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.auth-stage__title {
  max-width: 10em;
  margin: 0;
  font-size: clamp(52px, 8vw, 96px);
  font-weight: 700;
  line-height: 0.96;
  letter-spacing: -0.06em;
}

.auth-stage__description {
  max-width: 36em;
  margin: 0;
  color: var(--text-secondary);
  line-height: 1.92;
}

.auth-stage__metrics {
  display: grid;
  gap: 14px;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.auth-form {
  display: grid;
  align-self: center;
  gap: 22px;
}

.auth-form__header {
  display: grid;
  gap: 10px;
}

.auth-form__title {
  margin: 6px 0 0;
  font-size: clamp(32px, 4vw, 46px);
  font-weight: 650;
  line-height: 1.06;
  letter-spacing: -0.04em;
}

.auth-form__description {
  margin: 0;
  color: var(--text-secondary);
  line-height: 1.82;
}

.account-switcher {
  display: grid;
  gap: 12px;
}

.account-switcher__item {
  display: grid;
  gap: 6px;
  padding: 16px 18px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.04);
  color: var(--text-primary);
  text-align: left;
  cursor: pointer;
  transition:
    transform var(--transition-base),
    border-color var(--transition-base),
    background-color var(--transition-base),
    box-shadow var(--transition-base);
}

.account-switcher__item strong {
  font-size: 15px;
  font-weight: 600;
}

.account-switcher__item span,
.account-switcher__item small {
  color: var(--text-secondary);
}

.account-switcher__item small {
  font-size: 12px;
}

.account-switcher__item:hover {
  transform: translateY(-2px);
  border-color: rgba(166, 211, 255, 0.2);
  background: rgba(141, 192, 255, 0.1);
  box-shadow: 0 18px 36px rgba(0, 0, 0, 0.22);
}

.auth-form__fields {
  display: grid;
  gap: 18px;
}

.auth-form__note {
  margin: 18px 0 0;
  color: var(--text-tertiary);
  font-size: 13px;
  line-height: 1.8;
}

.auth-form__actions {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 144px;
  gap: 12px;
  margin-top: 22px;
}

.auth-form__actions :deep(.el-button) {
  width: 100%;
}

@media (max-width: 1180px) {
  .auth-page__shell {
    grid-template-columns: 1fr;
  }

  .auth-stage {
    min-height: auto;
  }
}

@media (max-width: 720px) {
  .auth-page {
    padding: 14px 0;
  }

  .auth-stage__metrics {
    grid-template-columns: 1fr;
  }

  .auth-form__actions {
    grid-template-columns: 1fr;
  }
}
</style>
