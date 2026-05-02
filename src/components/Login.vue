<template>
  <div class="min-h-screen flex items-center justify-center" :style="globalBackground">
    <div class="w-full max-w-md mx-4">
      <div class="text-center mb-8">
        <div class="text-6xl mb-4">👑</div>
        <h1 class="text-3xl font-bold mb-2" :style="goldTextGlow">
          尊贵记账
        </h1>
        <p class="text-sm opacity-70" :style="softGoldText">
          千亿财富守护者 · 家庭共享记账
        </p>
      </div>

      <div :style="glassCardStyle" class="rounded-2xl p-6 relative overflow-hidden">
        <div class="relative z-10">
          <div class="text-center mb-6">
            <div class="text-4xl mb-2">🔐</div>
            <p class="text-sm opacity-60" :style="softGoldText">
              {{ showRegister ? '创建您的尊贵账户' : '请登录以解锁您的财富' }}
            </p>
          </div>

          <div class="space-y-4">
            <div v-if="showRegister" class="space-y-3">
              <div>
                <label class="block text-sm font-medium mb-2" :style="softGoldText">👤 用户名</label>
                <input
                  v-model="registerForm.username"
                  type="text"
                  placeholder="请输入用户名"
                  :style="luxuryInputStyle"
                  class="w-full p-3 rounded-xl focus:outline-none transition-all duration-300"
                />
              </div>
              <div>
                <label class="block text-sm font-medium mb-2" :style="softGoldText">📛 显示名称</label>
                <input
                  v-model="registerForm.displayName"
                  type="text"
                  placeholder="例如：爸爸、妈妈、儿子"
                  :style="luxuryInputStyle"
                  class="w-full p-3 rounded-xl focus:outline-none transition-all duration-300"
                />
              </div>
              <div>
                <label class="block text-sm font-medium mb-2" :style="softGoldText">🔑 密码（最多8位）</label>
                <input
                  v-model="registerForm.password"
                  type="password"
                  placeholder="请输入密码"
                  :style="luxuryInputStyle"
                  class="w-full p-3 rounded-xl focus:outline-none transition-all duration-300"
                  maxlength="8"
                />
              </div>
              <div>
                <label class="block text-sm font-medium mb-2" :style="softGoldText">🔐 确认密码</label>
                <input
                  v-model="registerForm.confirmPassword"
                  type="password"
                  placeholder="请再次输入密码"
                  :style="luxuryInputStyle"
                  class="w-full p-3 rounded-xl focus:outline-none transition-all duration-300"
                  maxlength="8"
                />
              </div>
              <div class="flex items-center space-x-2">
                <button
                  @click="hasInviteCode = !hasInviteCode"
                  :style="miniGoldButtonStyle"
                  class="text-xs px-3 py-1.5 rounded-md font-medium transition-all duration-300"
                >
                  {{ hasInviteCode ? '❌ 取消使用邀请码' : '✉️ 有邀请码？' }}
                </button>
              </div>
              <div v-if="hasInviteCode">
                <input
                  v-model="inviteCode"
                  type="text"
                  placeholder="请输入6位邀请码"
                  :style="luxuryInputStyle"
                  class="w-full p-3 rounded-xl focus:outline-none transition-all duration-300 text-center tracking-widest"
                  maxlength="6"
                />
              </div>
            </div>

            <div v-else class="space-y-3">
              <div>
                <label class="block text-sm font-medium mb-2" :style="softGoldText">👤 用户名</label>
                <input
                  v-model="loginForm.username"
                  type="text"
                  placeholder="请输入用户名（首次使用直接输入）"
                  :style="luxuryInputStyle"
                  class="w-full p-3 rounded-xl focus:outline-none transition-all duration-300"
                />
              </div>

              <div class="grid grid-cols-3 gap-2">
                <div
                  v-for="(digit, index) in 8"
                  :key="index"
                  class="h-12 rounded-lg flex items-center justify-center"
                  :style="getPasswordBoxStyle(index)"
                >
                  <span v-if="loginForm.password[index]" class="text-2xl" :style="goldTextGlow">●</span>
                </div>
              </div>

              <div v-if="errorMessage" class="text-center py-2 rounded-lg" :style="errorBoxStyle">
                <p class="text-sm">{{ errorMessage }}</p>
              </div>

              <div class="grid grid-cols-3 gap-2 mt-4">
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
            </div>

            <div class="mt-4">
              <button
                @click="handleSubmit"
                :disabled="isSubmitDisabled || isLoading"
                :style="getSubmitButtonStyle"
                class="w-full h-14 rounded-xl font-bold text-lg transition-all duration-300 active:scale-95"
              >
                {{ isLoading ? '🔐 处理中...' : (showRegister ? '✨ 创建账户' : '🔓 解锁财富') }}
              </button>
            </div>

            <div class="flex justify-center mt-4 space-x-4">
              <button
                @click="toggleMode"
                class="text-sm opacity-60 hover:opacity-100 transition-opacity"
                :style="softGoldText"
              >
                {{ showRegister ? '← 已有账户？去登录' : '📝 注册新账户' }}
              </button>
            </div>

            <div v-if="!showRegister && showChangePassword" class="mt-6 pt-4 border-t" :style="goldBorderStyle">
              <h3 class="text-center font-semibold mb-4" :style="goldTextGlow">🔑 修改密码</h3>
              <div class="space-y-3">
                <input
                  v-model="changePasswordForm.oldPassword"
                  type="password"
                  placeholder="原密码"
                  :style="luxuryInputStyle"
                  class="w-full p-3 rounded-xl focus:outline-none transition-all duration-300"
                />
                <input
                  v-model="changePasswordForm.newPassword"
                  type="password"
                  placeholder="新密码（最多8位）"
                  :style="luxuryInputStyle"
                  class="w-full p-3 rounded-xl focus:outline-none transition-all duration-300"
                  maxlength="8"
                />
                <input
                  v-model="changePasswordForm.confirmPassword"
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

            <div v-if="!showRegister && !showChangePassword" class="flex justify-center">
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

      <div class="text-center mt-6 space-y-3">
        <p class="text-xs opacity-40" :style="softGoldText">
          默认密码: 88888888 · 家庭共享记账
        </p>
        <button
          @click="handleGenerateMockData"
          :style="miniGoldButtonStyle"
          class="text-xs px-4 py-2 rounded-md font-medium transition-all duration-300"
        >
          📊 生成模拟数据（测试用）
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { 
  login, 
  loginUser,
  registerUser,
  joinFamily,
  changePassword, 
  initDatabase, 
  DEFAULT_PASSWORD,
  getCurrentUser,
  isLoggedIn,
  generateMockData
} from '../utils/database'

const emit = defineEmits(['loginSuccess'])

const showRegister = ref(false)
const hasInviteCode = ref(false)
const inviteCode = ref('')
const errorMessage = ref('')
const isLoading = ref(false)

const loginForm = ref({
  username: '',
  password: ''
})

const registerForm = ref({
  username: '',
  displayName: '',
  password: '',
  confirmPassword: ''
})

const showChangePassword = ref(false)
const changePasswordForm = ref({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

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

const miniGoldButtonStyle = {
  background: 'linear-gradient(135deg, rgba(255, 215, 0, 0.2) 0%, rgba(255, 165, 0, 0.2) 100%)',
  color: '#FFD700',
  border: '1px solid rgba(255, 215, 0, 0.3)'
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
  if (loginForm.value.password[index]) {
    return activePasswordBoxStyle
  }
  return emptyPasswordBoxStyle
}

function inputPassword(digit) {
  if (loginForm.value.password.length >= 8) return
  loginForm.value.password += digit
  errorMessage.value = ''
}

function deleteLastDigit() {
  if (loginForm.value.password.length > 0) {
    loginForm.value.password = loginForm.value.password.slice(0, -1)
    errorMessage.value = ''
  }
}

function clearPassword() {
  loginForm.value.password = ''
  errorMessage.value = ''
}

function toggleMode() {
  showRegister.value = !showRegister.value
  errorMessage.value = ''
  hasInviteCode.value = false
  inviteCode.value = ''
  clearPassword()
}

const isSubmitDisabled = computed(() => {
  if (showRegister.value) {
    return !registerForm.value.username || 
           !registerForm.value.displayName ||
           !registerForm.value.password ||
           !registerForm.value.confirmPassword
  }
  return !loginForm.value.username || loginForm.value.password.length < 4
})

const getSubmitButtonStyle = computed(() => {
  if (!isSubmitDisabled.value && !isLoading.value) {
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

async function handleSubmit() {
  isLoading.value = true
  errorMessage.value = ''
  
  try {
    await initDatabase()
    
    if (showRegister.value) {
      await handleRegister()
    } else {
      await handleLogin()
    }
  } catch (e) {
    errorMessage.value = '系统错误，请刷新重试'
    clearPassword()
  } finally {
    isLoading.value = false
  }
}

async function handleLogin() {
  let result = loginUser(loginForm.value.username, loginForm.value.password)
  
  if (!result.success) {
    result = login(loginForm.value.username, loginForm.value.password)
  }
  
  if (result.success) {
    emit('loginSuccess')
  } else {
    errorMessage.value = result.message || '用户名或密码错误，请重试'
    setTimeout(clearPassword, 500)
  }
}

async function handleRegister() {
  if (registerForm.value.password.length < 4) {
    errorMessage.value = '密码至少4位'
    return
  }
  if (registerForm.value.password.length > 8) {
    errorMessage.value = '密码最多8位'
    return
  }
  if (registerForm.value.password !== registerForm.value.confirmPassword) {
    errorMessage.value = '两次输入的密码不一致'
    return
  }
  
  const result = registerUser(
    registerForm.value.username,
    registerForm.value.password,
    registerForm.value.displayName
  )
  
  if (result.success) {
    if (hasInviteCode.value && inviteCode.value.trim()) {
      const joinResult = joinFamily(inviteCode.value.trim(), result.user.id)
      if (!joinResult.success) {
        errorMessage.value = '注册成功，但加入家庭失败：' + joinResult.message
        return
      }
    }
    
    const loginResult = loginUser(registerForm.value.username, registerForm.value.password)
    if (loginResult.success) {
      emit('loginSuccess')
    }
  } else {
    errorMessage.value = result.message
  }
}

async function handleChangePassword() {
  if (!changePasswordForm.value.oldPassword) {
    errorMessage.value = '请输入原密码'
    return
  }
  if (!changePasswordForm.value.newPassword || changePasswordForm.value.newPassword.length < 4) {
    errorMessage.value = '新密码至少4位'
    return
  }
  if (changePasswordForm.value.newPassword.length > 8) {
    errorMessage.value = '新密码最多8位'
    return
  }
  if (changePasswordForm.value.newPassword !== changePasswordForm.value.confirmPassword) {
    errorMessage.value = '两次输入的新密码不一致'
    return
  }

  try {
    await initDatabase()
    const result = changePassword(changePasswordForm.value.oldPassword, changePasswordForm.value.newPassword)
    
    if (result.success) {
      errorMessage.value = ''
      showChangePassword.value = false
      changePasswordForm.value = {
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
      }
      alert('密码修改成功！新密码: ' + changePasswordForm.value.newPassword)
    } else {
      errorMessage.value = result.message
    }
  } catch (e) {
    errorMessage.value = '修改失败，请重试'
  }
}

function handleGenerateMockData() {
  if (confirm('确定要生成模拟数据吗？这将清空所有现有数据！')) {
    const result = generateMockData()
    if (result.success) {
      alert(`模拟数据生成成功！\n\n📊 生成的数据统计:\n  👨‍👩‍👦 家庭: ${result.stats.families} 个\n  👤 用户: ${result.stats.users} 个\n  💳 账户: ${result.stats.accounts} 个\n  📝 交易记录: ${result.stats.transactions} 条\n  📊 预算: ${result.stats.budgets} 个\n\n🔐 登录信息:\n  用户名: father, mother, son\n  密码: 123456`)
    }
  }
}

onMounted(async () => {
  await initDatabase()
  
  if (isLoggedIn()) {
    emit('loginSuccess')
  }
})
</script>
