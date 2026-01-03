<template>
  <div style="max-width: 900px; margin: 40px auto;">
    <h2>ERP 前端 v0.1（先跑通接口）</h2>

    <el-card style="margin-bottom: 16px;">
      <template #header>登录</template>

      <el-form :model="loginForm" label-width="100px" style="max-width: 420px;">
        <el-form-item label="用户名">
          <el-input v-model="loginForm.username" />
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="loginForm.password" type="password" show-password />
        </el-form-item>

        <el-button type="primary" @click="doLogin" :loading="loginLoading">登录</el-button>
        <span style="margin-left: 12px;">
          当前用户：{{ username || '-' }} / {{ role || '-' }}
        </span>
      </el-form>
    </el-card>

    <el-card>
      <template #header>员工列表</template>

      <el-button type="success" @click="loadEmployees" :loading="empLoading">
        刷新员工列表
      </el-button>

      <el-table :data="employees" style="width: 100%; margin-top: 12px;">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="姓名" />
        <el-table-column prop="department" label="部门" />
        <el-table-column prop="position" label="职位" />
        <el-table-column prop="hireDate" label="入职日期" />
        <el-table-column prop="active" label="在职" width="100">
          <template #default="{ row }">
            <el-tag :type="row.active ? 'success' : 'info'">
              {{ row.active ? '是' : '否' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import http from './utils/http'

const loginForm = ref({ username: 'admin', password: '123456' })
const loginLoading = ref(false)

const username = ref(localStorage.getItem('username') || '')
const role = ref(localStorage.getItem('role') || '')

async function doLogin() {
  loginLoading.value = true
  try {
    // 对应后端：POST /auth/login  -> { token, username, role } :contentReference[oaicite:3]{index=3}
    const resp = await http.post('/auth/login', loginForm.value)
    const data = resp.data as { token: string; username: string; role: string }

    localStorage.setItem('token', data.token)
    localStorage.setItem('username', data.username)
    localStorage.setItem('role', data.role)

    username.value = data.username
    role.value = data.role

    ElMessage.success('登录成功')
  } catch (e: any) {
    ElMessage.error(e?.response?.data?.message || '登录失败（请检查账号密码或网关/后端）')
  } finally {
    loginLoading.value = false
  }
}

const employees = ref<any[]>([])
const empLoading = ref(false)

async function loadEmployees() {
  empLoading.value = true
  try {
    // 对应后端：GET /employees :contentReference[oaicite:4]{index=4}
    const resp = await http.get('/employees')
    employees.value = resp.data
    ElMessage.success('加载成功')
  } catch (e: any) {
    ElMessage.error(e?.response?.data?.message || '加载失败（是否已登录 / token 是否有效）')
  } finally {
    empLoading.value = false
  }
}
</script>
