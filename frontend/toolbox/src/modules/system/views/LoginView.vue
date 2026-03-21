<script setup lang="ts">
import { reactive, ref } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import { useRoute, useRouter } from 'vue-router'

import type { LoginCommand } from '@/modules/system/types'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const formRef = ref<FormInstance>()
const loading = ref(false)

const form = reactive<LoginCommand>({
  username: '',
  password: '',
})

const rules: FormRules<LoginCommand> = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
}

const isMockMode = import.meta.env.VITE_USE_MOCK !== 'false'

async function handleSubmit() {
  const isValid = await formRef.value?.validate().then(() => true).catch(() => false)

  if (!isValid) {
    return
  }

  loading.value = true

  try {
    await authStore.signIn({ ...form })
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
    await router.replace(redirect)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-page">
    <RouterLink class="login-page__back" to="/">返回首页</RouterLink>

    <section class="login-card surface-panel">
      <div class="login-card__header">
        <span class="page-kicker">账号登录</span>
        <h1>登录业务工作台</h1>
        <p>登录后进入库存台账、导入任务和资料中心。</p>
      </div>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        size="large"
        @submit.prevent="handleSubmit"
      >
        <div class="login-card__fields">
          <el-form-item label="账号" prop="username">
            <el-input
              v-model="form.username"
              autocomplete="username"
              placeholder="请输入账号"
            />
          </el-form-item>

          <el-form-item label="密码" prop="password">
            <el-input
              v-model="form.password"
              type="password"
              show-password
              autocomplete="current-password"
              placeholder="请输入密码"
            />
          </el-form-item>
        </div>

        <el-button
          type="primary"
          native-type="submit"
          class="login-card__submit"
          :loading="loading"
        >
          登录
        </el-button>
      </el-form>

      <p v-if="isMockMode" class="login-card__tip">
        测试环境可使用 `demo.admin / toolbox` 或 `demo.viewer / toolbox` 登录。
      </p>
    </section>
  </div>
</template>

<style scoped>
.login-page {
  display: grid;
  place-items: center;
  width: min(100vw - 24px, 100vw - 24px);
  min-height: 100vh;
  padding: 24px 0;
  margin: 0 auto;
}

.login-page__back {
  position: fixed;
  top: 24px;
  left: 24px;
  color: var(--primary-strong);
  font-weight: 600;
}

.login-card {
  display: grid;
  gap: 22px;
  width: min(420px, 100%);
  padding: 32px 28px;
}

.login-card__header h1 {
  margin: 12px 0 0;
  font-size: 32px;
}

.login-card__header p {
  margin: 10px 0 0;
  color: var(--text-secondary);
}

.login-card__fields {
  display: grid;
  gap: 18px;
}

.login-card__submit {
  width: 100%;
  margin-top: 24px;
}

.login-card__tip {
  margin: 0;
  color: var(--text-tertiary);
  font-size: 13px;
  line-height: 1.7;
}

@media (max-width: 720px) {
  .login-page__back {
    position: static;
    margin-bottom: 12px;
    justify-self: flex-start;
  }
}
</style>
