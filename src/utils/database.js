const DEFAULT_PASSWORD = '88888888'
const VIP_USERNAME = 'tycoon'

let currentUser = null
let isVip = false
let isInitialized = false

const STORAGE_KEYS = {
  DB_PASSWORD_HASH: 'bookkeeping_db_password',
  VIP_STATUS: 'bookkeeping_vip_status',
  CURRENT_USER: 'bookkeeping_current_user',
  USERS: 'bookkeeping_users',
  FAMILIES: 'bookkeeping_families',
  FAMILY_INVITATIONS: 'bookkeeping_family_invitations',
  TRANSACTIONS: 'bookkeeping_transactions',
  ACCOUNTS: 'bookkeeping_accounts',
  CATEGORIES: 'bookkeeping_categories',
  TEMPLATES: 'bookkeeping_templates',
  BUDGETS: 'bookkeeping_budgets'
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

function getUsers() {
  return getData(STORAGE_KEYS.USERS) || []
}

function saveUsers(users) {
  saveData(STORAGE_KEYS.USERS, users)
}

function registerUser(username, password, displayName = username) {
  const users = getUsers()
  
  if (users.find(u => u.username === username)) {
    return { success: false, message: '用户名已存在' }
  }
  
  const newUser = {
    id: generateId(),
    username,
    passwordHash: hashPassword(password),
    displayName,
    isVip: true,
    familyId: null,
    familyRole: null,
    createdAt: new Date().toISOString()
  }
  
  users.push(newUser)
  saveUsers(users)
  
  return { 
    success: true, 
    user: {
      id: newUser.id,
      username: newUser.username,
      displayName: newUser.displayName,
      isVip: newUser.isVip,
      familyId: newUser.familyId,
      familyRole: newUser.familyRole
    }
  }
}

function migrateUserData(userId) {
  const transactions = getTransactions()
  let hasMigration = false
  
  const migratedTransactions = transactions.map(t => {
    if (!t.userId) {
      hasMigration = true
      return { ...t, userId }
    }
    return t
  })
  if (hasMigration) {
    saveData(STORAGE_KEYS.TRANSACTIONS, migratedTransactions)
  }
  
  const accounts = getAccounts()
  hasMigration = false
  const migratedAccounts = accounts.map(a => {
    if (!a.userId) {
      hasMigration = true
      return { ...a, userId }
    }
    return a
  })
  if (hasMigration) {
    saveData(STORAGE_KEYS.ACCOUNTS, migratedAccounts)
  }
  
  const categories = getCategories()
  hasMigration = false
  const migratedCategories = categories.map(c => {
    if (!c.userId) {
      hasMigration = true
      return { ...c, userId }
    }
    return c
  })
  if (hasMigration) {
    saveData(STORAGE_KEYS.CATEGORIES, migratedCategories)
  }
  
  const templates = getTemplates()
  hasMigration = false
  const migratedTemplates = templates.map(t => {
    if (!t.userId) {
      hasMigration = true
      return { ...t, userId }
    }
    return t
  })
  if (hasMigration) {
    saveData(STORAGE_KEYS.TEMPLATES, migratedTemplates)
  }
}

function loginUser(username, password) {
  const users = getUsers()
  const passwordHash = hashPassword(password)
  
  const user = users.find(u => u.username === username && u.passwordHash === passwordHash)
  
  if (user) {
    migrateUserData(user.id)
    
    currentUser = {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      isVip: user.isVip,
      familyId: user.familyId,
      familyRole: user.familyRole
    }
    isVip = user.isVip
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(currentUser))
    return { success: true, user: currentUser }
  }
  
  if (verifyPassword(password)) {
    if (users.length === 0) {
      const result = registerUser(username || VIP_USERNAME, password, '户主')
      if (result.success) {
        return loginUser(username || VIP_USERNAME, password)
      }
    }
  }
  
  return { success: false, message: '用户名或密码错误' }
}

function getFamilies() {
  return getData(STORAGE_KEYS.FAMILIES) || []
}

function saveFamilies(families) {
  saveData(STORAGE_KEYS.FAMILIES, families)
}

function getFamilyInvitations() {
  return getData(STORAGE_KEYS.FAMILY_INVITATIONS) || []
}

function saveFamilyInvitations(invitations) {
  saveData(STORAGE_KEYS.FAMILY_INVITATIONS, invitations)
}

function createFamily(familyName, ownerId) {
  const families = getFamilies()
  const users = getUsers()
  
  const user = users.find(u => u.id === ownerId)
  if (!user) {
    return { success: false, message: '用户不存在' }
  }
  
  if (user.familyId) {
    return { success: false, message: '您已加入家庭，请先退出当前家庭' }
  }
  
  const newFamily = {
    id: generateId(),
    name: familyName,
    ownerId,
    members: [
      {
        userId: ownerId,
        username: user.username,
        displayName: user.displayName,
        role: 'owner',
        joinedAt: new Date().toISOString()
      }
    ],
    createdAt: new Date().toISOString()
  }
  
  families.push(newFamily)
  saveFamilies(families)
  
  user.familyId = newFamily.id
  user.familyRole = 'owner'
  saveUsers(users)
  
  if (currentUser && currentUser.id === ownerId) {
    currentUser.familyId = newFamily.id
    currentUser.familyRole = 'owner'
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(currentUser))
  }
  
  return { success: true, family: newFamily }
}

function generateInviteCode(familyId) {
  const code = Math.random().toString(36).substring(2, 8).toUpperCase()
  const invitations = getFamilyInvitations()
  
  const newInvitation = {
    id: generateId(),
    code,
    familyId,
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    used: false
  }
  
  invitations.push(newInvitation)
  saveFamilyInvitations(invitations)
  
  return { success: true, code }
}

function joinFamily(inviteCode, userId) {
  const invitations = getFamilyInvitations()
  const families = getFamilies()
  const users = getUsers()
  
  const invitation = invitations.find(i => i.code === inviteCode.toUpperCase() && !i.used)
  
  if (!invitation) {
    return { success: false, message: '邀请码无效或已使用' }
  }
  
  if (new Date(invitation.expiresAt) < new Date()) {
    return { success: false, message: '邀请码已过期' }
  }
  
  const user = users.find(u => u.id === userId)
  if (!user) {
    return { success: false, message: '用户不存在' }
  }
  
  if (user.familyId) {
    return { success: false, message: '您已加入家庭，请先退出当前家庭' }
  }
  
  const family = families.find(f => f.id === invitation.familyId)
  if (!family) {
    return { success: false, message: '家庭不存在' }
  }
  
  const member = {
    userId,
    username: user.username,
    displayName: user.displayName,
    role: 'member',
    joinedAt: new Date().toISOString()
  }
  
  family.members.push(member)
  saveFamilies(families)
  
  invitation.used = true
  invitation.usedBy = userId
  invitation.usedAt = new Date().toISOString()
  saveFamilyInvitations(invitations)
  
  user.familyId = family.id
  user.familyRole = 'member'
  saveUsers(users)
  
  if (currentUser && currentUser.id === userId) {
    currentUser.familyId = family.id
    currentUser.familyRole = 'member'
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(currentUser))
  }
  
  return { success: true, family }
}

function getFamilyMembers(familyId) {
  const families = getFamilies()
  const family = families.find(f => f.id === familyId)
  return family ? family.members : []
}

function getUserById(userId) {
  const users = getUsers()
  return users.find(u => u.id === userId)
}

function updateUserDisplayName(userId, displayName) {
  const users = getUsers()
  const user = users.find(u => u.id === userId)
  
  if (!user) {
    return { success: false, message: '用户不存在' }
  }
  
  user.displayName = displayName
  saveUsers(users)
  
  if (currentUser && currentUser.id === userId) {
    currentUser.displayName = displayName
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(currentUser))
  }
  
  const families = getFamilies()
  const family = families.find(f => f.id === user.familyId)
  if (family) {
    const member = family.members.find(m => m.userId === userId)
    if (member) {
      member.displayName = displayName
      saveFamilies(families)
    }
  }
  
  return { success: true }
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

function getTransactions(userId = null) {
  const allTransactions = getData(STORAGE_KEYS.TRANSACTIONS) || []
  if (userId) {
    return allTransactions.filter(t => t.userId === userId)
  }
  return allTransactions
}

function getFamilyTransactions(familyId) {
  const members = getFamilyMembers(familyId)
  const memberIds = members.map(m => m.userId)
  const allTransactions = getData(STORAGE_KEYS.TRANSACTIONS) || []
  return allTransactions.filter(t => memberIds.includes(t.userId))
}

function addTransaction(transaction, userId) {
  const transactions = getTransactions()
  const newTransaction = {
    id: generateId(),
    ...transaction,
    userId,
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

function getAccounts(userId = null) {
  const allAccounts = getData(STORAGE_KEYS.ACCOUNTS) || []
  if (userId) {
    return allAccounts.filter(a => a.userId === userId)
  }
  return allAccounts
}

function addAccount(account, userId) {
  const accounts = getAccounts()
  const newAccount = {
    id: generateId(),
    ...account,
    userId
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

function getCategories(userId = null) {
  const allCategories = getData(STORAGE_KEYS.CATEGORIES) || []
  if (userId) {
    return allCategories.filter(c => c.userId === userId)
  }
  return allCategories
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

function addCategory(parentId, category, userId) {
  const categories = getCategories()
  const newCategory = {
    id: generateId(),
    ...category,
    userId,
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

function getTemplates(userId = null) {
  const allTemplates = getData(STORAGE_KEYS.TEMPLATES) || []
  if (userId) {
    return allTemplates.filter(t => t.userId === userId)
  }
  return allTemplates
}

function addTemplate(template, userId) {
  const templates = getTemplates()
  const newTemplate = {
    id: generateId(),
    ...template,
    userId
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

function useTemplate(templateId, userId) {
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
    return addTransaction(transaction, userId)
  }
  return null
}

function getBudgets(userId = null) {
  const allBudgets = getData(STORAGE_KEYS.BUDGETS) || []
  if (userId) {
    return allBudgets.filter(b => b.userId === userId)
  }
  return allBudgets
}

function getFamilyBudgets(familyId) {
  const members = getFamilyMembers(familyId)
  const memberIds = members.map(m => m.userId)
  const allBudgets = getData(STORAGE_KEYS.BUDGETS) || []
  return allBudgets.filter(b => memberIds.includes(b.userId))
}

function addBudget(budget, userId) {
  const budgets = getBudgets()
  const newBudget = {
    id: generateId(),
    ...budget,
    userId,
    createdAt: new Date().toISOString()
  }
  budgets.push(newBudget)
  saveData(STORAGE_KEYS.BUDGETS, budgets)
  return newBudget
}

function updateBudget(id, updates) {
  const budgets = getBudgets()
  const index = budgets.findIndex(b => b.id === id)
  if (index !== -1) {
    budgets[index] = { ...budgets[index], ...updates }
    saveData(STORAGE_KEYS.BUDGETS, budgets)
    return budgets[index]
  }
  return null
}

function deleteBudget(id) {
  const budgets = getBudgets()
  const filtered = budgets.filter(b => b.id !== id)
  saveData(STORAGE_KEYS.BUDGETS, filtered)
}

function getPeriodDateRange(period, customStartDate = null, customEndDate = null) {
  const now = new Date()
  let startDate, endDate

  switch (period) {
    case 'day':
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59)
      break
    case 'week':
      const dayOfWeek = now.getDay()
      const diff = now.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1)
      startDate = new Date(now.getFullYear(), now.getMonth(), diff)
      endDate = new Date(startDate)
      endDate.setDate(endDate.getDate() + 6)
      endDate.setHours(23, 59, 59)
      break
    case 'month':
      startDate = new Date(now.getFullYear(), now.getMonth(), 1)
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59)
      break
    case 'year':
      startDate = new Date(now.getFullYear(), 0, 1)
      endDate = new Date(now.getFullYear(), 11, 31, 23, 59, 59)
      break
    case 'custom':
      if (customStartDate && customEndDate) {
        startDate = new Date(customStartDate)
        endDate = new Date(customEndDate)
        endDate.setHours(23, 59, 59)
      } else {
        return null
      }
      break
    default:
      startDate = new Date(now.getFullYear(), now.getMonth(), 1)
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59)
  }

  return {
    startDate: startDate.toISOString().split('T')[0],
    endDate: endDate.toISOString().split('T')[0]
  }
}

function calculateBudgetSpent(budget, transactions) {
  const dateRange = getPeriodDateRange(budget.period, budget.customStartDate, budget.customEndDate)
  if (!dateRange) return 0

  let filteredTransactions = transactions.filter(t => {
    const transactionDate = t.date
    return t.type === 'expense' &&
           transactionDate >= dateRange.startDate &&
           transactionDate <= dateRange.endDate
  })

  if (budget.categoryPath && budget.categoryPath.length > 0) {
    filteredTransactions = filteredTransactions.filter(t => {
      if (!t.categoryPath) return false
      return t.categoryPath.join('/').startsWith(budget.categoryPath.join('/'))
    })
  }

  return filteredTransactions.reduce((sum, t) => sum + t.amount, 0)
}

function checkBudgetAlert(budget, spentAmount) {
  const percentage = (spentAmount / budget.amount) * 100
  const alertThreshold = budget.alertThreshold || 80

  if (spentAmount >= budget.amount) {
    return {
      type: 'exceeded',
      message: `预算 "${budget.name}" 已超出！已使用 ¥${spentAmount.toFixed(2)}，预算 ¥${budget.amount.toFixed(2)}`,
      percentage,
      spent: spentAmount,
      budget: budget.amount
    }
  } else if (percentage >= alertThreshold) {
    return {
      type: 'warning',
      message: `预算 "${budget.name}" 已使用 ${percentage.toFixed(0)}%，接近预算上限！已使用 ¥${spentAmount.toFixed(2)}，预算 ¥${budget.amount.toFixed(2)}`,
      percentage,
      spent: spentAmount,
      budget: budget.amount
    }
  }

  return null
}

function checkAllBudgets(budgets, transactions) {
  const alerts = []
  
  for (const budget of budgets) {
    if (!budget.isEnabled) continue
    
    const spent = calculateBudgetSpent(budget, transactions)
    const alert = checkBudgetAlert(budget, spent)
    
    if (alert) {
      alerts.push({
        ...alert,
        budgetId: budget.id,
        budgetName: budget.name,
        period: budget.period
      })
    }
  }
  
  return alerts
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
  loginUser,
  logout,
  registerUser,
  verifyPassword,
  changePassword,
  getCurrentUser,
  isLoggedIn,
  getVipStatus,
  setVipStatus,
  DEFAULT_PASSWORD,
  VIP_USERNAME,
  isVip,
  getUsers,
  getUserById,
  updateUserDisplayName,
  getFamilies,
  createFamily,
  generateInviteCode,
  joinFamily,
  getFamilyMembers,
  getTransactions,
  getFamilyTransactions,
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
  useTemplate,
  getBudgets,
  getFamilyBudgets,
  addBudget,
  updateBudget,
  deleteBudget,
  getPeriodDateRange,
  calculateBudgetSpent,
  checkBudgetAlert,
  checkAllBudgets
}
