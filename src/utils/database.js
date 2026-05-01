const DEFAULT_PASSWORD = '88888888'
const VIP_USERNAME = 'tycoon'

let currentUser = null
let isVip = false
let isInitialized = false

const STORAGE_KEYS = {
  DB_PASSWORD_HASH: 'bookkeeping_db_password',
  VIP_STATUS: 'bookkeeping_vip_status',
  CURRENT_USER: 'bookkeeping_current_user',
  TRANSACTIONS: 'bookkeeping_transactions',
  ACCOUNTS: 'bookkeeping_accounts',
  CATEGORIES: 'bookkeeping_categories',
  TEMPLATES: 'bookkeeping_templates'
}

function hashPasswordOld(password) {
  let hash = 0
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return hash.toString(36)
}

function hashPassword(password) {
  let hash = 5381
  for (let i = 0; i < password.length; i++) {
    hash = ((hash << 5) + hash) + password.charCodeAt(i)
  }
  return 'h_' + Math.abs(hash).toString(36)
}

function verifyPassword(password) {
  if (password === DEFAULT_PASSWORD) {
    return true
  }
  
  const storedHash = localStorage.getItem(STORAGE_KEYS.DB_PASSWORD_HASH)
  if (!storedHash) {
    return password === DEFAULT_PASSWORD
  }
  
  if (storedHash.startsWith('h_')) {
    return hashPassword(password) === storedHash
  }
  
  const newHash = hashPassword(password)
  const oldHash = hashPasswordOld(password)
  
  if (oldHash === storedHash) {
    setPassword(password)
    return true
  }
  
  return newHash === storedHash
}

function setPassword(password) {
  localStorage.setItem(STORAGE_KEYS.DB_PASSWORD_HASH, hashPassword(password))
}

function getVipStatus() {
  return localStorage.getItem(STORAGE_KEYS.VIP_STATUS) === 'true'
}

function setVipStatus(status) {
  localStorage.setItem(STORAGE_KEYS.VIP_STATUS, status ? 'true' : 'false')
  isVip = status
}

function initDefaultData() {
  if (!localStorage.getItem(STORAGE_KEYS.ACCOUNTS)) {
    const defaultAccounts = [
      { id: '1', name: '现金', icon: '💵', color: '#22c55e' },
      { id: '2', name: '微信', icon: '💬', color: '#07c160' },
      { id: '3', name: '支付宝', icon: '💳', color: '#1677ff' },
      { id: '4', name: '银行卡', icon: '🏦', color: '#64748b' }
    ]
    localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(defaultAccounts))
  }

  if (!localStorage.getItem(STORAGE_KEYS.CATEGORIES)) {
    const defaultCategories = [
      {
        id: 'expense',
        name: '支出',
        type: 'expense',
        children: [
          {
            id: 'food',
            name: '餐饮',
            type: 'expense',
            children: [
              { id: 'breakfast', name: '早餐', type: 'expense', children: [] },
              { id: 'lunch', name: '午餐', type: 'expense', children: [] },
              { id: 'dinner', name: '晚餐', type: 'expense', children: [] },
              { id: 'snack', name: '零食', type: 'expense', children: [] }
            ]
          },
          {
            id: 'transport',
            name: '交通',
            type: 'expense',
            children: [
              { id: 'bus', name: '公交', type: 'expense', children: [] },
              { id: 'subway', name: '地铁', type: 'expense', children: [] },
              { id: 'taxi', name: '打车', type: 'expense', children: [] },
              { id: 'fuel', name: '加油', type: 'expense', children: [] }
            ]
          },
          {
            id: 'shopping',
            name: '购物',
            type: 'expense',
            children: [
              { id: 'clothes', name: '衣服', type: 'expense', children: [] },
              { id: 'electronics', name: '数码', type: 'expense', children: [] },
              { id: 'daily', name: '日用品', type: 'expense', children: [] }
            ]
          },
          {
            id: 'entertainment',
            name: '娱乐',
            type: 'expense',
            children: [
              { id: 'movie', name: '电影', type: 'expense', children: [] },
              { id: 'game', name: '游戏', type: 'expense', children: [] },
              { id: 'ktv', name: 'KTV', type: 'expense', children: [] }
            ]
          },
          {
            id: 'reward',
            name: '打赏',
            type: 'expense',
            children: [
              { id: 'tip', name: '小费', type: 'expense', children: [] },
              { id: 'gift', name: '礼物', type: 'expense', children: [] }
            ]
          },
          {
            id: 'housing',
            name: '住房',
            type: 'expense',
            children: [
              { id: 'rent', name: '房租', type: 'expense', children: [] },
              { id: 'utilities', name: '水电', type: 'expense', children: [] }
            ]
          },
          {
            id: 'medical',
            name: '医疗',
            type: 'expense',
            children: [
              { id: 'medicine', name: '药品', type: 'expense', children: [] },
              { id: 'hospital', name: '医院', type: 'expense', children: [] }
            ]
          },
          {
            id: 'education',
            name: '教育',
            type: 'expense',
            children: [
              { id: 'book', name: '书籍', type: 'expense', children: [] },
              { id: 'course', name: '课程', type: 'expense', children: [] }
            ]
          }
        ]
      },
      {
        id: 'income',
        name: '收入',
        type: 'income',
        children: [
          {
            id: 'salary',
            name: '工资',
            type: 'income',
            children: []
          },
          {
            id: 'bonus',
            name: '奖金',
            type: 'income',
            children: []
          },
          {
            id: 'investment',
            name: '投资',
            type: 'income',
            children: [
              { id: 'stock', name: '股票', type: 'income', children: [] },
              { id: 'fund', name: '基金', type: 'income', children: [] }
            ]
          },
          {
            id: 'other_income',
            name: '其他',
            type: 'income',
            children: []
          }
        ]
      }
    ]
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(defaultCategories))
  }

  if (!localStorage.getItem(STORAGE_KEYS.TEMPLATES)) {
    const defaultTemplates = [
      { 
        id: '1', 
        name: '早餐', 
        type: 'expense', 
        amount: 15, 
        accountId: '1', 
        categoryPath: ['expense', 'food', 'breakfast'],
        note: ''
      },
      { 
        id: '2', 
        name: '午餐', 
        type: 'expense', 
        amount: 30, 
        accountId: '2', 
        categoryPath: ['expense', 'food', 'lunch'],
        note: '公司附近'
      },
      { 
        id: '3', 
        name: '晚餐', 
        type: 'expense', 
        amount: 40, 
        accountId: '1', 
        categoryPath: ['expense', 'food', 'dinner'],
        note: ''
      },
      { 
        id: '4', 
        name: '地铁', 
        type: 'expense', 
        amount: 5, 
        accountId: '2', 
        categoryPath: ['expense', 'transport', 'subway'],
        note: '上下班'
      },
      { 
        id: '5', 
        name: '工资', 
        type: 'income', 
        amount: 0, 
        accountId: '4', 
        categoryPath: ['income', 'salary'],
        note: '月薪'
      }
    ]
    localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(defaultTemplates))
  }

  if (!localStorage.getItem(STORAGE_KEYS.VIP_STATUS)) {
    setVipStatus(true)
  }
}

async function initDatabase() {
  if (isInitialized) {
    return true
  }
  
  initDefaultData()
  isInitialized = true
  return true
}

function login(username, password) {
  if (verifyPassword(password)) {
    currentUser = {
      username: username || VIP_USERNAME,
      isVip: true
    }
    isVip = true
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(currentUser))
    return { success: true, user: currentUser }
  }
  return { success: false, message: '用户名或密码错误' }
}

function logout() {
  currentUser = null
  localStorage.removeItem(STORAGE_KEYS.CURRENT_USER)
}

function changePassword(oldPassword, newPassword) {
  if (!verifyPassword(oldPassword)) {
    return { success: false, message: '原密码错误' }
  }
  setPassword(newPassword)
  return { success: true, message: '密码修改成功' }
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

function getData(key) {
  const data = localStorage.getItem(key)
  return data ? JSON.parse(data) : null
}

function saveData(key, data) {
  localStorage.setItem(key, JSON.stringify(data))
}

function getTransactions() {
  return getData(STORAGE_KEYS.TRANSACTIONS) || []
}

function addTransaction(transaction) {
  const transactions = getTransactions()
  const newTransaction = {
    id: generateId(),
    ...transaction,
    createdAt: new Date().toISOString()
  }
  transactions.unshift(newTransaction)
  saveData(STORAGE_KEYS.TRANSACTIONS, transactions)
  return newTransaction
}

function updateTransaction(id, updates) {
  const transactions = getTransactions()
  const index = transactions.findIndex(t => t.id === id)
  if (index !== -1) {
    transactions[index] = { ...transactions[index], ...updates }
    saveData(STORAGE_KEYS.TRANSACTIONS, transactions)
    return transactions[index]
  }
  return null
}

function deleteTransaction(id) {
  const transactions = getTransactions()
  const filtered = transactions.filter(t => t.id !== id)
  saveData(STORAGE_KEYS.TRANSACTIONS, filtered)
}

function getAccounts() {
  return getData(STORAGE_KEYS.ACCOUNTS) || []
}

function addAccount(account) {
  const accounts = getAccounts()
  const newAccount = {
    id: generateId(),
    ...account
  }
  accounts.push(newAccount)
  saveData(STORAGE_KEYS.ACCOUNTS, accounts)
  return newAccount
}

function updateAccount(id, updates) {
  const accounts = getAccounts()
  const index = accounts.findIndex(a => a.id === id)
  if (index !== -1) {
    accounts[index] = { ...accounts[index], ...updates }
    saveData(STORAGE_KEYS.ACCOUNTS, accounts)
    return accounts[index]
  }
  return null
}

function deleteAccount(id) {
  const accounts = getAccounts()
  const filtered = accounts.filter(a => a.id !== id)
  saveData(STORAGE_KEYS.ACCOUNTS, filtered)
}

function getCategories() {
  return getData(STORAGE_KEYS.CATEGORIES) || []
}

function findCategory(categories, id) {
  for (const category of categories) {
    if (category.id === id) return category
    if (category.children && category.children.length > 0) {
      const found = findCategory(category.children, id)
      if (found) return found
    }
  }
  return null
}

function addCategory(parentId, category) {
  const categories = getCategories()
  const newCategory = {
    id: generateId(),
    ...category,
    children: []
  }

  if (parentId === null || parentId === undefined) {
    categories.push(newCategory)
  } else {
    const parent = findCategory(categories, parentId)
    if (parent) {
      if (!parent.children) parent.children = []
      parent.children.push(newCategory)
    }
  }

  saveData(STORAGE_KEYS.CATEGORIES, categories)
  return newCategory
}

function updateCategory(id, updates) {
  const categories = getCategories()
  
  function update(cats) {
    for (let i = 0; i < cats.length; i++) {
      if (cats[i].id === id) {
        cats[i] = { ...cats[i], ...updates }
        return cats[i]
      }
      if (cats[i].children && cats[i].children.length > 0) {
        const updated = update(cats[i].children)
        if (updated) return updated
      }
    }
    return null
  }

  const result = update(categories)
  if (result) saveData(STORAGE_KEYS.CATEGORIES, categories)
  return result
}

function deleteCategory(id) {
  const categories = getCategories()
  
  function remove(cats) {
    for (let i = 0; i < cats.length; i++) {
      if (cats[i].id === id) {
        cats.splice(i, 1)
        return true
      }
      if (cats[i].children && cats[i].children.length > 0) {
        const removed = remove(cats[i].children)
        if (removed) return true
      }
    }
    return false
  }

  const result = remove(categories)
  if (result) saveData(STORAGE_KEYS.CATEGORIES, categories)
  return result
}

function getTemplates() {
  return getData(STORAGE_KEYS.TEMPLATES) || []
}

function addTemplate(template) {
  const templates = getTemplates()
  const newTemplate = {
    id: generateId(),
    ...template
  }
  templates.push(newTemplate)
  saveData(STORAGE_KEYS.TEMPLATES, templates)
  return newTemplate
}

function updateTemplate(id, updates) {
  const templates = getTemplates()
  const index = templates.findIndex(t => t.id === id)
  if (index !== -1) {
    templates[index] = { ...templates[index], ...updates }
    saveData(STORAGE_KEYS.TEMPLATES, templates)
    return templates[index]
  }
  return null
}

function deleteTemplate(id) {
  const templates = getTemplates()
  const filtered = templates.filter(t => t.id !== id)
  saveData(STORAGE_KEYS.TEMPLATES, filtered)
}

function useTemplate(templateId) {
  const templates = getTemplates()
  const template = templates.find(t => t.id === templateId)
  
  if (template) {
    const transaction = {
      type: template.type,
      amount: template.amount,
      accountId: template.accountId,
      categoryPath: template.categoryPath,
      note: template.note,
      date: new Date().toISOString().split('T')[0]
    }
    return addTransaction(transaction)
  }
  return null
}

function getCurrentUser() {
  if (currentUser) return currentUser
  const saved = localStorage.getItem(STORAGE_KEYS.CURRENT_USER)
  if (saved) {
    currentUser = JSON.parse(saved)
    isVip = currentUser.isVip
    return currentUser
  }
  return null
}

function isLoggedIn() {
  return !!getCurrentUser()
}

export {
  initDatabase,
  login,
  logout,
  verifyPassword,
  changePassword,
  getCurrentUser,
  isLoggedIn,
  getVipStatus,
  setVipStatus,
  DEFAULT_PASSWORD,
  VIP_USERNAME,
  isVip,
  getTransactions,
  addTransaction,
  updateTransaction,
  deleteTransaction,
  getAccounts,
  addAccount,
  updateAccount,
  deleteAccount,
  getCategories,
  findCategory,
  addCategory,
  updateCategory,
  deleteCategory,
  getTemplates,
  addTemplate,
  updateTemplate,
  deleteTemplate,
  useTemplate
}
