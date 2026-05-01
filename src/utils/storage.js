// 存储工具函数
const STORAGE_KEYS = {
  TRANSACTIONS: 'bookkeeping_transactions',
  ACCOUNTS: 'bookkeeping_accounts',
  CATEGORIES: 'bookkeeping_categories',
  TEMPLATES: 'bookkeeping_templates'
}

// 初始化默认数据
function initDefaultData() {
  // 默认账户
  if (!localStorage.getItem(STORAGE_KEYS.ACCOUNTS)) {
    const defaultAccounts = [
      { id: '1', name: '现金', icon: '💵', color: '#22c55e' },
      { id: '2', name: '微信', icon: '💬', color: '#07c160' },
      { id: '3', name: '支付宝', icon: '💳', color: '#1677ff' },
      { id: '4', name: '银行卡', icon: '🏦', color: '#64748b' }
    ]
    localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(defaultAccounts))
  }

  // 默认分类（支持无限级）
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

  // 默认模板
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
}

// 获取数据
function getData(key) {
  const data = localStorage.getItem(key)
  return data ? JSON.parse(data) : null
}

// 保存数据
function saveData(key, data) {
  localStorage.setItem(key, JSON.stringify(data))
}

// 生成唯一ID
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

// 交易记录相关操作
function getTransactions() {
  return getData(STORAGE_KEYS.TRANSACTIONS) || []
}

function saveTransactions(transactions) {
  saveData(STORAGE_KEYS.TRANSACTIONS, transactions)
}

function addTransaction(transaction) {
  const transactions = getTransactions()
  const newTransaction = {
    id: generateId(),
    ...transaction,
    createdAt: new Date().toISOString()
  }
  transactions.unshift(newTransaction)
  saveTransactions(transactions)
  return newTransaction
}

function updateTransaction(id, updates) {
  const transactions = getTransactions()
  const index = transactions.findIndex(t => t.id === id)
  if (index !== -1) {
    transactions[index] = { ...transactions[index], ...updates }
    saveTransactions(transactions)
    return transactions[index]
  }
  return null
}

function deleteTransaction(id) {
  const transactions = getTransactions()
  const filtered = transactions.filter(t => t.id !== id)
  saveTransactions(filtered)
}

// 账户相关操作
function getAccounts() {
  return getData(STORAGE_KEYS.ACCOUNTS) || []
}

function saveAccounts(accounts) {
  saveData(STORAGE_KEYS.ACCOUNTS, accounts)
}

function addAccount(account) {
  const accounts = getAccounts()
  const newAccount = {
    id: generateId(),
    ...account
  }
  accounts.push(newAccount)
  saveAccounts(accounts)
  return newAccount
}

function updateAccount(id, updates) {
  const accounts = getAccounts()
  const index = accounts.findIndex(a => a.id === id)
  if (index !== -1) {
    accounts[index] = { ...accounts[index], ...updates }
    saveAccounts(accounts)
    return accounts[index]
  }
  return null
}

function deleteAccount(id) {
  const accounts = getAccounts()
  const filtered = accounts.filter(a => a.id !== id)
  saveAccounts(filtered)
}

// 分类相关操作（支持无限级）
function getCategories() {
  return getData(STORAGE_KEYS.CATEGORIES) || []
}

function saveCategories(categories) {
  saveData(STORAGE_KEYS.CATEGORIES, categories)
}

// 递归查找分类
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

// 递归添加子分类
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

  saveCategories(categories)
  return newCategory
}

// 递归更新分类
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
  if (result) saveCategories(categories)
  return result
}

// 递归删除分类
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
  if (result) saveCategories(categories)
  return result
}

// 获取分类路径（用于显示）
function getCategoryPath(categories, id) {
  const path = []
  
  function findPath(cats, targetId, currentPath = []) {
    for (const cat of cats) {
      const newPath = [...currentPath, cat.id]
      if (cat.id === targetId) {
        path.push(...newPath)
        return true
      }
      if (cat.children && cat.children.length > 0) {
        if (findPath(cat.children, targetId, newPath)) {
          return true
        }
      }
    }
    return false
  }

  findPath(categories, id)
  return path
}

// 模板相关操作
function getTemplates() {
  return getData(STORAGE_KEYS.TEMPLATES) || []
}

function saveTemplates(templates) {
  saveData(STORAGE_KEYS.TEMPLATES, templates)
}

function addTemplate(template) {
  const templates = getTemplates()
  const newTemplate = {
    id: generateId(),
    ...template
  }
  templates.push(newTemplate)
  saveTemplates(templates)
  return newTemplate
}

function updateTemplate(id, updates) {
  const templates = getTemplates()
  const index = templates.findIndex(t => t.id === id)
  if (index !== -1) {
    templates[index] = { ...templates[index], ...updates }
    saveTemplates(templates)
    return templates[index]
  }
  return null
}

function deleteTemplate(id) {
  const templates = getTemplates()
  const filtered = templates.filter(t => t.id !== id)
  saveTemplates(filtered)
}

// 使用模板创建交易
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

export {
  initDefaultData,
  // 交易记录
  getTransactions,
  addTransaction,
  updateTransaction,
  deleteTransaction,
  // 账户
  getAccounts,
  addAccount,
  updateAccount,
  deleteAccount,
  // 分类
  getCategories,
  findCategory,
  addCategory,
  updateCategory,
  deleteCategory,
  getCategoryPath,
  // 模板
  getTemplates,
  addTemplate,
  updateTemplate,
  deleteTemplate,
  useTemplate
}
