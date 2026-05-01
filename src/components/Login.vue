<template>
  <div class="min-h-screen flex items-center justify-center" :style="globalBackground">
    <div class="w-full max-w-md mx-4">
      <div class="text-center mb-8">
        <div class="text-6xl mb-4">👑</div>
        <h1 class="text-3xl font-bold mb-2" :style="goldTextGlow">
          尊贵记账
        </h1>
        <p class="text-sm opacity-70" :style="softGoldText">
          千亿财富守护者 · 请验证身份
        </p>
      </div>

      <div :style="glassCardStyle" class="rounded-2xl p-6 relative overflow-hidden">
        <div class="relative z-10">
          <div class="text-center mb-6">
            <div class="text-4xl mb-2">🔐</div>
            <p class="text-sm opacity-60" :style="softGoldText">
              请输入密码以解锁您的财富
            </p>
          </div>

          <div class="space-y-4">
            <div class="grid grid-cols-3 gap-2">
              <div
                v-for="(digit, index) in 8"
                :key="index"
                class="h-12 rounded-lg flex items-center justify-center"
                :style="getPasswordBoxStyle(index)"
              >
                <span v-if="enteredPassword[index]" class="text-2xl" :style="goldTextGlow">●</span>
              </div>
            </div>

            <div v-if="errorMessage" class="text-center py-2 rounded-lg" :style="errorBoxStyle">
              <p class="text-sm">{{ errorMessage }}</p>
            </div>

            <div class="grid grid-cols-3 gap-2 mt-6">
              <button
                v-for="num in 9"
                :key="num"
                @click="inputPassword(num.toString())"
                :style="numberButtonStyle"
                class="h-14 rounded-xl font-bold text-xl transition-all duration-200 active:scale-95"
              >
                {{ num }}
              </button>
            </div>

            <div class="grid grid-cols-3 gap-2 mt-2">
              <button
                @click="clearPassword"
                :style="actionButtonStyle"
                class="h-14 rounded-xl font-semibold transition-all duration-200 active:scale-95"
              >
                清空
              </button>
              <button
                @click="inputPassword('0')"
                :style="numberButtonStyle"
                class="h-14 rounded-xl font-bold text-xl transition-all duration-200 active:scale-95"
              >
                0
              </button>
              <button
                @click="deleteLastDigit"
                :style="actionButtonStyle"
                class="h-14 rounded-xl font-semibold transition-all duration-200 active:scale-95"
              >
                ← 删除
              </button>
            </div>

            <div class="mt-4">
              <button
                @click="attemptLogin"
                :disabled="enteredPassword.length < 4 || isLoading"
                :style="getLoginButtonStyle"
                class="w-full h-14 rounded-xl font-bold text-lg transition-all duration-300 active:scale-95"
              >
                {{ isLoading ? '🔐 验证中...' : '🔓 解锁财富' }}
              </button>
            </div>

            <div v-if="showChangePassword" class="mt-6 pt-4 border-t" :style="goldBorderStyle">
              <h3 class="text-center font-semibold mb-4" :style="goldTextGlow">🔑 修改密码</h3>
              <div class="space-y-3">
                <input
                  v-model="oldPassword"
                  type="password"
                  placeholder="原密码"
                  :style="luxuryInputStyle"
                  class="w-full p-3 rounded-xl focus:outline-none transition-all duration-300"
                />
                <input
                  v-model="newPassword"
                  type="password"
                  placeholder="新密码（最多8位）"
                  :style="luxuryInputStyle"
                  class="w-full p-3 rounded-xl focus:outline-none transition-all duration-300"
                  maxlength="8"
                />
                <input
                  v-model="confirmPassword"
                  type="password"
                  placeholder="确认新密码"
                  :style="luxuryInputStyle"
                  class="w-full p-3 rounded-xl focus:outline-none transition-all duration-300"
                  maxlength="8"
                />
                <div class="flex space-x-3">
                  <button
                    @click="showChangePassword = false"
                    :style="cancelButtonStyle"
                    class="flex-1 py-3 rounded-xl font-semibold transition-all duration-300"
                  >
                    取消
                  </button>
                  <button
                    @click="handleChangePassword"
                    :style="luxuryButtonStyle"
                    class="flex-1 py-3 rounded-xl font-semibold transition-all duration-300"
                  >
                    确认修改
                  </button>
                </div>
              </div>
            </div>

            <div v-else class="flex justify-center mt-4">
              <button
                @click="showChangePassword = true"
                class="text-sm opacity-60 hover:opacity-100 transition-opacity"
                :style="softGoldText"
              >
                🔧 修改密码
              </button>
            </div>
          </div>
        </div>

        <div class="absolute top-4 right-4 text-6xl opacity-10">💎</div>
        <div class="absolute bottom-4 left-4 text-6xl opacity-10">💰</div>
      </div>

      <div class="text-center mt-6">
        <p class="text-xs opacity-40" :style="softGoldText">
          默认密码: 88888888 · VIP账户已激活
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { login, changePassword, initDatabase, DEFAULT_PASSWORD } from '../utils/database'

const emit = defineEmits(['loginSuccess'])

const enteredPassword = ref('')
const errorMessage = ref('')
const isLoading = ref(false)

const showChangePassword = ref(false)
const oldPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')

const globalBackground = {
  background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f0f23 100%)',
  minHeight: '100vh'
}

const goldTextGlow = {
  color: '#FFD700',
  textShadow: '0 0 10px rgba(255, 215, 0, 0.5), 0 0 20px rgba(255, 215, 0, 0.3)'
}

const softGoldText = {
  color: '#E8D5B7'
}

const glassCardStyle = {
  background: 'rgba(26, 26, 46, 0.9)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  border: '1px solid rgba(255, 215, 0, 0.2)',
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 215, 0, 0.1)'
}

const numberButtonStyle = {
  background: 'linear-gradient(135deg, rgba(255, 215, 0, 0.1) 0%, rgba(255, 165, 0, 0.05) 100%)',
  color: '#FFD700',
  border: '1px solid rgba(255, 215, 0, 0.2)',
  boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.05)'
}

const actionButtonStyle = {
  background: 'rgba(255, 255, 255, 0.05)',
  color: '#E8D5B7',
  border: '1px solid rgba(255, 255, 255, 0.1)'
}

const luxuryButtonStyle = {
  background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 50%, #FF8C00 100%)',
  color: '#1a1a2e',
  border: '1px solid rgba(255, 255, 255, 0.2)',
  boxShadow: '0 4px 20px rgba(255, 215, 0, 0.4)'
}

const cancelButtonStyle = {
  background: 'rgba(255, 255, 255, 0.05)',
  color: '#E8D5B7',
  border: '1px solid rgba(255, 255, 255, 0.1)'
}

const luxuryInputStyle = {
  background: 'rgba(0, 0, 0, 0.3)',
  color: '#E8D5B7',
  border: '1px solid rgba(255, 215, 0, 0.2)',
  boxShadow: 'inset 0 2px 10px rgba(0, 0, 0, 0.3)'
}

const goldBorderStyle = {
  borderColor: 'rgba(255, 215, 0, 0.15)'
}

const errorBoxStyle = {
  background: 'rgba(255, 107, 107, 0.1)',
  color: '#FF6B6B',
  border: '1px solid rgba(255, 107, 107, 0.3)'
}

const activePasswordBoxStyle = {
  background: 'linear-gradient(135deg, rgba(255, 215, 0, 0.2) 0%, rgba(255, 165, 0, 0.1) 100%)',
  border: '2px solid rgba(255, 215, 0, 0.5)',
  boxShadow: '0 0 15px rgba(255, 215, 0, 0.2)'
}

const emptyPasswordBoxStyle = {
  background: 'rgba(255, 255, 255, 0.03)',
  border: '1px dashed rgba(255, 215, 0, 0.2)'
}

function getPasswordBoxStyle(index) {
  if (enteredPassword.value[index]) {
    return activePasswordBoxStyle
  }
  return emptyPasswordBoxStyle
}

function inputPassword(digit) {
  if (enteredPassword.value.length >= 8) return
  enteredPassword.value += digit
  errorMessage.value = ''
}

const getLoginButtonStyle = computed(() => {
  if (enteredPassword.value.length >= 4 && !isLoading.value) {
    return {
      background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 50%, #FF8C00 100%)',
      color: '#1a1a2e',
      border: '1px solid rgba(255, 255, 255, 0.2)',
      boxShadow: '0 4px 20px rgba(255, 215, 0, 0.4)',
      cursor: 'pointer'
    }
  }
  return {
    background: 'rgba(255, 255, 255, 0.05)',
    color: '#666',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    cursor: 'not-allowed'
  }
})

function deleteLastDigit() {
  if (enteredPassword.value.length > 0) {
    enteredPassword.value = enteredPassword.value.slice(0, -1)
    errorMessage.value = ''
  }
}

function clearPassword() {
  enteredPassword.value = ''
  errorMessage.value = ''
}

async function attemptLogin() {
  isLoading.value = true
  errorMessage.value = ''
  
  try {
    await initDatabase()
    const result = login('tycoon', enteredPassword.value)
    
    if (result.success) {
      emit('loginSuccess')
    } else {
      errorMessage.value = '密码错误，请重试'
      setTimeout(clearPassword, 500)
    }
  } catch (e) {
    errorMessage.value = '系统错误，请刷新重试'
    clearPassword()
  } finally {
    isLoading.value = false
  }
}

async function handleChangePassword() {
  if (!oldPassword.value) {
    errorMessage.value = '请输入原密码'
    return
  }
  if (!newPassword.value || newPassword.value.length < 4) {
    errorMessage.value = '新密码至少4位'
    return
  }
  if (newPassword.value.length > 8) {
    errorMessage.value = '新密码最多8位'
    return
  }
  if (newPassword.value !== confirmPassword.value) {
    errorMessage.value = '两次输入的新密码不一致'
    return
  }

  try {
    await initDatabase()
    const result = changePassword(oldPassword.value, newPassword.value)
    
    if (result.success) {
      errorMessage.value = ''
      showChangePassword.value = false
      oldPassword.value = ''
      newPassword.value = ''
      confirmPassword.value = ''
      clearPassword()
      alert('密码修改成功！新密码: ' + newPassword.value)
    } else {
      errorMessage.value = result.message
    }
  } catch (e) {
    errorMessage.value = '修改失败，请重试'
  }
}

onMounted(async () => {
  await initDatabase()
})
</script>
