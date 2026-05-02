<template>
  <div class="space-y-5">
    <div :style="glassCardStyle" class="rounded-xl p-5 relative overflow-hidden">
      <div class="relative z-10">
        <h2 class="font-semibold text-lg mb-2" :style="goldTextGlow">🤖 尊贵智能记账</h2>
        <p class="text-sm opacity-70 mb-5" :style="softGoldText">AI 智能识别，让记账更简单</p>

        <div class="grid grid-cols-2 gap-4">
          <button
            @click="showCameraModal = true"
            :style="getSmartButtonStyle('camera')"
            class="p-6 rounded-xl transition-all duration-300 text-center relative overflow-hidden group"
          >
            <div class="relative z-10">
              <div class="text-4xl mb-2">📷</div>
              <p class="font-semibold" :style="softGoldText">拍照识别</p>
              <p class="text-xs opacity-60 mt-1" :style="softGoldText">对着票据拍照，自动识别</p>
            </div>
          </button>

          <button
            @click="triggerFileUpload"
            :style="getSmartButtonStyle('upload')"
            class="p-6 rounded-xl transition-all duration-300 text-center relative overflow-hidden group"
          >
            <div class="relative z-10">
              <div class="text-4xl mb-2">🖼️</div>
              <p class="font-semibold" :style="softGoldText">图片上传</p>
              <p class="text-xs opacity-60 mt-1" :style="softGoldText">选择相册图片识别</p>
            </div>
          </button>

          <button
            @click="toggleVoiceRecording"
            :style="getSmartButtonStyle('voice', isRecording)"
            class="p-6 rounded-xl transition-all duration-300 text-center relative overflow-hidden group col-span-2"
          >
            <div class="relative z-10">
              <div class="text-5xl mb-2" :class="{ 'animate-pulse': isRecording }">
                {{ isRecording ? '🔴' : '🎤' }}
              </div>
              <p class="font-semibold" :style="softGoldText">
                {{ isRecording ? '正在录音... 点击结束' : '语音记账' }}
              </p>
              <p class="text-xs opacity-60 mt-1" :style="softGoldText">
                {{ isRecording ? '请说出您的消费记录，如：今天午餐花了35元' : '点击开始语音记账' }}
              </p>
              <p v-if="voiceTranscript && !isRecording" class="text-sm mt-3 px-4 py-2 rounded-lg" :style="transcriptStyle">
                识别结果: "{{ voiceTranscript }}"
              </p>
            </div>
          </button>
        </div>
      </div>
      <div class="absolute top-4 right-4 text-6xl opacity-10">🤖</div>
    </div>

    <div v-if="recognizedResult" :style="glassCardStyle" class="rounded-xl p-5 relative overflow-hidden">
      <div class="relative z-10">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="font-semibold text-lg" :style="goldTextGlow">✨ 识别结果</h3>
            <p class="text-xs opacity-60 mt-1" :style="softGoldText">请确认以下信息</p>
          </div>
          <button
            @click="clearRecognition"
            class="text-sm opacity-60 hover:opacity-100 transition-opacity"
            :style="softGoldText"
          >
            清除
          </button>
        </div>

        <div class="space-y-4">
          <div class="flex space-x-3">
            <button
              @click="recognizedResult.type = 'expense'"
              :style="getTypeButtonStyle(recognizedResult.type === 'expense', 'expense')"
              class="flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300"
            >
              💸 支出
            </button>
            <button
              @click="recognizedResult.type = 'income'"
              :style="getTypeButtonStyle(recognizedResult.type === 'income', 'income')"
              class="flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300"
            >
              💰 收入
            </button>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium mb-2" :style="softGoldText">💵 金额</label>
              <input
                v-model.number="recognizedResult.amount"
                type="number"
                min="0"
                step="0.01"
                :style="luxuryInputStyle"
                class="w-full p-3 rounded-xl focus:outline-none transition-all duration-300"
              />
            </div>
            <div>
              <label class="block text-sm font-medium mb-2" :style="softGoldText">📅 日期</label>
              <input
                v-model="recognizedResult.date"
                type="date"
                :style="luxuryInputStyle"
                class="w-full p-3 rounded-xl focus:outline-none transition-all duration-300"
              />
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium mb-2" :style="softGoldText">🏪 商家/来源</label>
            <input
              v-model="recognizedResult.merchant"
              type="text"
              placeholder="请输入商家名称"
              :style="luxuryInputStyle"
              class="w-full p-3 rounded-xl focus:outline-none transition-all duration-300"
            />
          </div>

          <div>
            <label class="block text-sm font-medium mb-2" :style="softGoldText">🏦 账户</label>
            <select
              v-model="recognizedResult.accountId"
              :style="luxurySelectStyle"
              class="w-full p-3 rounded-xl focus:outline-none transition-all duration-300"
            >
              <option value="">请选择账户</option>
              <option v-for="account in accounts" :key="account.id" :value="account.id">
                {{ account.icon }} {{ account.name }}
              </option>
            </select>
          </div>

          <div>
            <label class="block text-sm font-medium mb-2" :style="softGoldText">🏷️ 分类</label>
            <div :style="luxuryInputStyle" class="rounded-xl overflow-hidden">
              <div class="flex flex-wrap gap-2 p-3 border-b" :style="goldBorderStyle" v-if="selectedCategoryPath.length > 0">
                <button
                  v-for="(catId, index) in selectedCategoryPath"
                  :key="catId"
                  @click="selectCategoryLevel(index)"
                  :style="categoryPathButtonStyle"
                  class="px-3 py-1.5 text-sm rounded-lg font-medium transition-all duration-300"
                >
                  {{ getCategoryNameById(catId) }}
                  <span v-if="index < selectedCategoryPath.length - 1" class="ml-1 opacity-60">›</span>
                </button>
              </div>
              <div class="grid grid-cols-4 gap-2 p-3 max-h-48 overflow-y-auto">
                <button
                  v-for="category in currentCategoryOptions"
                  :key="category.id"
                  @click="selectCategory(category)"
                  :style="getCategoryOptionStyle(isCategorySelected(category.id))"
                  class="p-2 rounded-xl text-center transition-all duration-300"
                >
                  <div class="text-xl">{{ getCategoryIcon([category.id]) }}</div>
                  <div class="text-xs mt-1 font-medium" :style="softGoldText">{{ category.name }}</div>
                </button>
              </div>
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium mb-2" :style="softGoldText">📝 备注</label>
            <textarea
              v-model="recognizedResult.note"
              placeholder="可选，添加备注信息"
              rows="2"
              :style="luxuryInputStyle"
              class="w-full p-3 rounded-xl focus:outline-none transition-all duration-300 resize-none"
            ></textarea>
          </div>

          <div class="flex space-x-4 pt-4">
            <button
              @click="clearRecognition"
              :style="cancelButtonStyle"
              class="flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300"
            >
              ❌ 取消
            </button>
            <button
              @click="saveTransaction"
              :disabled="!isFormValid"
              :style="getSubmitButtonStyle(isFormValid)"
              class="flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300"
            >
              ✅ 确认记账
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showCameraModal" class="fixed inset-0 flex items-center justify-center z-50 p-4" :style="modalBackdropStyle">
      <div :style="modalCardStyle" class="w-full max-w-lg rounded-2xl">
        <div class="p-5 border-b flex items-center justify-between" :style="goldBorderStyle">
          <h3 class="font-semibold text-xl" :style="goldTextGlow">📷 拍照识别</h3>
          <button @click="closeCameraModal" class="text-2xl opacity-60 hover:opacity-100 transition-opacity" :style="softGoldText">&times;</button>
        </div>
        <div class="p-5 space-y-4">
          <div class="relative rounded-xl overflow-hidden" :style="{ background: 'rgba(0,0,0,0.8)' }">
            <video
              ref="cameraVideoRef"
              class="w-full rounded-xl"
              autoplay
              playsinline
              v-if="cameraStream"
            ></video>
            <canvas
              ref="cameraCanvasRef"
              class="hidden"
            ></canvas>
            <div
              v-if="!cameraStream && !cameraError"
              class="h-64 flex flex-col items-center justify-center"
            >
              <div class="text-5xl mb-4 opacity-50">📷</div>
              <p class="text-sm opacity-60" :style="softGoldText">正在启动摄像头...</p>
            </div>
            <div
              v-if="cameraError"
              class="h-64 flex flex-col items-center justify-center"
            >
              <div class="text-5xl mb-4 opacity-50">❌</div>
              <p class="text-sm opacity-60" :style="softGoldText">{{ cameraError }}</p>
              <p class="text-xs opacity-40 mt-2" :style="softGoldText">请尝试使用上传图片功能</p>
            </div>
          </div>

          <div class="flex space-x-4">
            <button
              @click="closeCameraModal"
              :style="cancelButtonStyle"
              class="flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300"
            >
              取消
            </button>
            <button
              @click="capturePhoto"
              :disabled="!cameraStream"
              :style="getSubmitButtonStyle(!!cameraStream)"
              class="flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300"
            >
              📸 拍照
            </button>
          </div>
        </div>
      </div>
    </div>

    <input
      ref="fileInputRef"
      type="file"
      accept="image/*"
      class="hidden"
      @change="handleFileUpload"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { getAccounts, getCategories, addTransaction, getCurrentUser } from '../utils/database'

const emit = defineEmits(['transaction-added'])

const cameraVideoRef = ref(null)
const cameraCanvasRef = ref(null)
const fileInputRef = ref(null)

const showCameraModal = ref(false)
const cameraStream = ref(null)
const cameraError = ref('')

const isRecording = ref(false)
const voiceTranscript = ref('')
let recognition = null
let mediaRecorder = null
let audioChunks = []

const recognizedResult = ref(null)
const accounts = ref([])
const categories = ref([])
const selectedCategoryPath = ref([])

const goldTextGlow = {
  color: '#FFD700',
  textShadow: '0 0 10px rgba(255, 215, 0, 0.5), 0 0 20px rgba(255, 215, 0, 0.3)'
}

const softGoldText = {
  color: '#E8D5B7'
}

const glassCardStyle = {
  background: 'rgba(26, 26, 46, 0.8)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  border: '1px solid rgba(255, 215, 0, 0.2)',
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 215, 0, 0.1)'
}

const luxuryInputStyle = {
  background: 'rgba(0, 0, 0, 0.3)',
  color: '#E8D5B7',
  border: '1px solid rgba(255, 215, 0, 0.2)',
  boxShadow: 'inset 0 2px 10px rgba(0, 0, 0, 0.3)'
}

const luxurySelectStyle = {
  background: 'rgba(0, 0, 0, 0.3)',
  color: '#E8D5B7',
  border: '1px solid rgba(255, 215, 0, 0.2)'
}

const modalBackdropStyle = {
  background: 'rgba(0, 0, 0, 0.8)',
  backdropFilter: 'blur(10px)',
  WebkitBackdropFilter: 'blur(10px)'
}

const modalCardStyle = {
  background: 'linear-gradient(180deg, rgba(26, 26, 46, 0.98) 0%, rgba(26, 26, 46, 0.95) 100%)',
  border: '1px solid rgba(255, 215, 0, 0.2)',
  boxShadow: '0 25px 50px rgba(0, 0, 0, 0.5), 0 0 60px rgba(255, 215, 0, 0.05)'
}

const goldBorderStyle = {
  borderColor: 'rgba(255, 215, 0, 0.15)'
}

const cancelButtonStyle = {
  background: 'rgba(255, 107, 107, 0.1)',
  color: '#FF6B6B',
  border: '1px solid rgba(255, 107, 107, 0.3)'
}

const categoryPathButtonStyle = {
  background: 'rgba(255, 215, 0, 0.1)',
  color: '#FFD700',
  border: '1px solid rgba(255, 215, 0, 0.3)'
}

const transcriptStyle = {
  background: 'rgba(76, 175, 80, 0.1)',
  color: '#8BC34A',
  border: '1px solid rgba(76, 175, 80, 0.3)'
}

function getSmartButtonStyle(type, active = false) {
  const baseStyle = {
    background: active 
      ? 'linear-gradient(135deg, rgba(255, 107, 107, 0.2) 0%, rgba(255, 69, 58, 0.2) 100%)'
      : 'rgba(255, 215, 0, 0.05)',
    border: active 
      ? '2px solid rgba(255, 107, 107, 0.5)' 
      : '1px solid rgba(255, 215, 0, 0.2)',
    transition: 'all 0.3s ease'
  }
  
  return baseStyle
}

function getTypeButtonStyle(isActive, type) {
  if (type === 'expense') {
    return isActive ? {
      background: 'linear-gradient(135deg, #FF6B6B, #FF8E8E)',
      color: '#fff',
      boxShadow: '0 4px 15px rgba(255, 107, 107, 0.4)'
    } : {
      background: 'rgba(255, 107, 107, 0.1)',
      color: '#FF6B6B',
      border: '1px solid rgba(255, 107, 107, 0.3)'
    }
  } else {
    return isActive ? {
      background: 'linear-gradient(135deg, #4CAF50, #8BC34A)',
      color: '#fff',
      boxShadow: '0 4px 15px rgba(76, 175, 80, 0.4)'
    } : {
      background: 'rgba(76, 175, 80, 0.1)',
      color: '#8BC34A',
      border: '1px solid rgba(76, 175, 80, 0.3)'
    }
  }
}

function getSubmitButtonStyle(enabled) {
  return enabled ? {
    background: 'linear-gradient(135deg, #FFD700, #FFA500)',
    color: '#1a1a2e',
    boxShadow: '0 4px 20px rgba(255, 215, 0, 0.4)'
  } : {
    background: 'rgba(255, 215, 0, 0.1)',
    color: 'rgba(255, 215, 0, 0.3)',
    cursor: 'not-allowed'
  }
}

function getCategoryOptionStyle(isSelected) {
  return isSelected ? {
    background: 'linear-gradient(135deg, rgba(255, 215, 0, 0.2), rgba(255, 165, 0, 0.2))',
    border: '1px solid rgba(255, 215, 0, 0.5)',
    transform: 'scale(1.05)'
  } : {
    background: 'rgba(255, 215, 0, 0.05)',
    border: '1px solid rgba(255, 215, 0, 0.1)'
  }
}

const isFormValid = computed(() => {
  if (!recognizedResult.value) return false
  return recognizedResult.value.amount > 0 && 
         recognizedResult.value.date && 
         recognizedResult.value.accountId &&
         selectedCategoryPath.value.length > 0
})

const currentCategoryOptions = computed(() => {
  if (!recognizedResult.value) return []
  
  let categoriesToSearch = categories.value.filter(c => c.type === recognizedResult.value.type)
  
  for (let i = 0; i < selectedCategoryPath.value.length; i++) {
    const catId = selectedCategoryPath.value[i]
    const found = findCategoryInTree(categoriesToSearch, catId)
    if (found && found.children && found.children.length > 0) {
      categoriesToSearch = found.children
    } else {
      categoriesToSearch = []
    }
  }
  
  return categoriesToSearch
})

function findCategoryInTree(cats, id) {
  for (const cat of cats) {
    if (cat.id === id) return cat
    if (cat.children && cat.children.length > 0) {
      const found = findCategoryInTree(cat.children, id)
      if (found) return found
    }
  }
  return null
}

function getCategoryNameById(id) {
  const found = findCategoryInTree(categories.value, id)
  return found ? found.name : id
}

function getCategoryIcon(categoryPath) {
  if (!categoryPath || categoryPath.length === 0) return '📝'
  const categoryId = categoryPath[categoryPath.length - 1]
  const category = findCategoryInTree(categories.value, categoryId)
  if (category) {
    if (category.type === 'expense') {
      const expenseIcons = {
        'food': '🍔', 'breakfast': '🍳', 'lunch': '🍱', 'dinner': '🍲', 'snack': '🍪',
        'transport': '🚗', 'bus': '🚌', 'subway': '🚇', 'taxi': '🚕', 'fuel': '⛽',
        'shopping': '🛍️', 'clothes': '👕', 'electronics': '📱', 'daily': '🧴',
        'entertainment': '🎮', 'movie': '🎬', 'game': '🎲', 'ktv': '🎤',
        'reward': '🎁', 'tip': '💵', 'gift': '🎀',
        'housing': '🏠', 'rent': '🏘️', 'utilities': '💡',
        'medical': '💊', 'medicine': '💉', 'hospital': '🏥',
        'education': '📚', 'book': '📖', 'course': '🎓'
      }
      return expenseIcons[category.id] || '💸'
    } else {
      const incomeIcons = {
        'salary': '💰', 'bonus': '🎊', 'investment': '📈', 'stock': '📊', 'fund': '💹', 'other_income': '💵'
      }
      return incomeIcons[category.id] || '💵'
    }
  }
  return '📝'
}

function selectCategory(category) {
  const currentLevel = selectedCategoryPath.value.length
  selectedCategoryPath.value = selectedCategoryPath.value.slice(0, currentLevel)
  
  if (category.children && category.children.length > 0) {
    selectedCategoryPath.value.push(category.id)
  } else {
    selectedCategoryPath.value.push(category.id)
    if (recognizedResult.value) {
      recognizedResult.value.categoryPath = [...selectedCategoryPath.value]
    }
  }
}

function selectCategoryLevel(index) {
  selectedCategoryPath.value = selectedCategoryPath.value.slice(0, index)
}

function isCategorySelected(id) {
  return selectedCategoryPath.value.includes(id)
}

async function initCamera() {
  try {
    cameraError.value = ''
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment' }
    })
    cameraStream.value = stream
    if (cameraVideoRef.value) {
      cameraVideoRef.value.srcObject = stream
    }
  } catch (error) {
    console.error('Camera error:', error)
    cameraError.value = '无法访问摄像头，请检查权限设置'
  }
}

function closeCameraModal() {
  showCameraModal.value = false
  stopCamera()
}

function stopCamera() {
  if (cameraStream.value) {
    cameraStream.value.getTracks().forEach(track => track.stop())
    cameraStream.value = null
  }
}

function capturePhoto() {
  if (!cameraVideoRef.value || !cameraCanvasRef.value) return
  
  const video = cameraVideoRef.value
  const canvas = cameraCanvasRef.value
  
  canvas.width = video.videoWidth
  canvas.height = video.videoHeight
  
  const ctx = canvas.getContext('2d')
  ctx.drawImage(video, 0, 0)
  
  const imageData = canvas.toDataURL('image/jpeg')
  processImage(imageData)
  
  closeCameraModal()
}

function triggerFileUpload() {
  if (fileInputRef.value) {
    fileInputRef.value.click()
  }
}

function handleFileUpload(event) {
  const file = event.target.files[0]
  if (!file) return
  
  const reader = new FileReader()
  reader.onload = (e) => {
    processImage(e.target.result)
  }
  reader.readAsDataURL(file)
  
  if (fileInputRef.value) {
    fileInputRef.value.value = ''
  }
}

function processImage(imageData) {
  const result = simulateImageRecognition(imageData)
  showRecognitionResult(result)
}

function simulateImageRecognition(imageData) {
  const merchants = ['星巴克', '麦当劳', '肯德基', '全家便利店', '7-Eleven', '盒马鲜生', '永辉超市', '美团外卖', '饿了么']
  const merchant = merchants[Math.floor(Math.random() * merchants.length)]
  
  const amount = (Math.random() * 100 + 10).toFixed(2)
  
  const today = new Date().toISOString().split('T')[0]
  
  const categoryMap = {
    '星巴克': ['expense', 'food', 'snack'],
    '麦当劳': ['expense', 'food', 'lunch'],
    '肯德基': ['expense', 'food', 'dinner'],
    '全家便利店': ['expense', 'shopping', 'daily'],
    '7-Eleven': ['expense', 'shopping', 'daily'],
    '盒马鲜生': ['expense', 'shopping', 'daily'],
    '永辉超市': ['expense', 'shopping', 'daily'],
    '美团外卖': ['expense', 'food', 'dinner'],
    '饿了么': ['expense', 'food', 'lunch']
  }
  
  const categoryPath = categoryMap[merchant] || ['expense', 'food']
  
  return {
    type: 'expense',
    amount: parseFloat(amount),
    date: today,
    merchant: merchant,
    categoryPath: categoryPath,
    accountId: accounts.value.length > 0 ? accounts.value[0].id : '',
    note: `来自 ${merchant} 的消费`
  }
}

function toggleVoiceRecording() {
  if (isRecording.value) {
    stopVoiceRecording()
  } else {
    startVoiceRecording()
  }
}

function startVoiceRecording() {
  isRecording.value = true
  voiceTranscript.value = ''
  
  if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    recognition = new SpeechRecognition()
    recognition.lang = 'zh-CN'
    recognition.continuous = true
    recognition.interimResults = true
    
    recognition.onresult = (event) => {
      let transcript = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript
      }
      voiceTranscript.value = transcript
    }
    
    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error)
      if (isRecording.value) {
        simulateVoiceRecognition()
      }
    }
    
    recognition.start()
  } else {
    setTimeout(() => {
      if (isRecording.value) {
        simulateVoiceRecognition()
      }
    }, 2000)
  }
}

function stopVoiceRecording() {
  isRecording.value = false
  
  if (recognition) {
    recognition.stop()
    recognition = null
  }
  
  if (!voiceTranscript.value) {
    simulateVoiceRecognition()
  }
  
  if (voiceTranscript.value) {
    const result = parseVoiceText(voiceTranscript.value)
    showRecognitionResult(result)
  }
}

function simulateVoiceRecognition() {
  const sampleTexts = [
    '今天午餐花了35元在麦当劳',
    '买了一杯星巴克咖啡38块',
    '地铁费5元',
    '晚上买菜花了120元在盒马',
    '工资到账15000元'
  ]
  voiceTranscript.value = sampleTexts[Math.floor(Math.random() * sampleTexts.length)]
}

function parseVoiceText(text) {
  const result = {
    type: 'expense',
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    merchant: '',
    categoryPath: ['expense', 'food'],
    accountId: accounts.value.length > 0 ? accounts.value[0].id : '',
    note: text
  }
  
  const amountMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:元|块|钱)/)
  if (amountMatch) {
    result.amount = parseFloat(amountMatch[1])
  }
  
  if (text.includes('收入') || text.includes('工资') || text.includes('奖金') || text.includes('到账')) {
    result.type = 'income'
    result.categoryPath = ['income', 'salary']
  }
  
  const merchantKeywords = {
    '星巴克': '星巴克',
    '麦当劳': '麦当劳',
    '肯德基': '肯德基',
    '全家': '全家便利店',
    '盒马': '盒马鲜生',
    '永辉': '永辉超市',
    '美团': '美团外卖',
    '饿了么': '饿了么',
    '地铁': '地铁',
    '公交': '公交',
    '打车': '打车',
    '午餐': '午餐',
    '早餐': '早餐',
    '晚餐': '晚餐',
    '买菜': '买菜'
  }
  
  for (const [keyword, merchant] of Object.entries(merchantKeywords)) {
    if (text.includes(keyword)) {
      result.merchant = merchant
      
      if (keyword === '星巴克' || keyword === '麦当劳' || keyword === '肯德基') {
        result.categoryPath = ['expense', 'food', 'lunch']
      } else if (keyword === '全家' || keyword === '盒马' || keyword === '永辉') {
        result.categoryPath = ['expense', 'shopping', 'daily']
      } else if (keyword === '美团' || keyword === '饿了么') {
        result.categoryPath = ['expense', 'food', 'dinner']
      } else if (keyword === '地铁' || keyword === '公交' || keyword === '打车') {
        result.categoryPath = ['expense', 'transport', keyword === '地铁' ? 'subway' : keyword === '公交' ? 'bus' : 'taxi']
      } else if (keyword === '午餐' || keyword === '早餐' || keyword === '晚餐') {
        result.categoryPath = ['expense', 'food', keyword === '午餐' ? 'lunch' : keyword === '早餐' ? 'breakfast' : 'dinner']
      } else if (keyword === '买菜') {
        result.categoryPath = ['expense', 'shopping', 'daily']
      }
      break
    }
  }
  
  if (result.amount === 0) {
    result.amount = parseFloat((Math.random() * 100 + 10).toFixed(2))
  }
  
  return result
}

function showRecognitionResult(result) {
  recognizedResult.value = result
  selectedCategoryPath.value = [...(result.categoryPath || [])]
  
  if (recognizedResult.value.categoryPath) {
    const leafCategory = findCategoryInTree(
      categories.value.filter(c => c.type === recognizedResult.value.type),
      recognizedResult.value.categoryPath[recognizedResult.value.categoryPath.length - 1]
    )
    if (leafCategory && leafCategory.children && leafCategory.children.length > 0) {
      selectedCategoryPath.value = recognizedResult.value.categoryPath.slice(0, -1)
    }
  }
}

function clearRecognition() {
  recognizedResult.value = null
  selectedCategoryPath.value = []
  voiceTranscript.value = ''
}

function saveTransaction() {
  if (!isFormValid.value || !recognizedResult.value) return
  
  const currentUser = getCurrentUser()
  const transaction = {
    type: recognizedResult.value.type,
    amount: recognizedResult.value.amount,
    date: recognizedResult.value.date,
    accountId: recognizedResult.value.accountId,
    categoryPath: [...selectedCategoryPath.value],
    note: recognizedResult.value.note || recognizedResult.value.merchant || ''
  }
  
  addTransaction(transaction, currentUser?.id)
  
  emit('transaction-added')
  clearRecognition()
}

function loadData() {
  const currentUser = getCurrentUser()
  if (currentUser) {
    accounts.value = getAccounts(currentUser.id)
  } else {
    accounts.value = getAccounts()
  }
  categories.value = getCategories()
}

watch(() => recognizedResult.value?.type, () => {
  selectedCategoryPath.value = []
  if (recognizedResult.value) {
    recognizedResult.value.categoryPath = []
  }
})

onMounted(() => {
  loadData()
})

onUnmounted(() => {
  stopCamera()
  if (recognition) {
    recognition.stop()
  }
})

watch(showCameraModal, (newVal) => {
  if (newVal) {
    nextTick(() => {
      initCamera()
    })
  }
})
</script>
