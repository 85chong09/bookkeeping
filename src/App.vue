<template>
  <div class="min-h-screen bg-gray-50">
    <!-- 头部 -->
    <header class="bg-gradient-to-r from-blue-600 to-blue-700 text-white py-6 px-4 shadow-lg">
      <div class="max-w-4xl mx-auto">
        <h1 class="text-2xl font-bold mb-2">💰 记账本</h1>
        <p class="text-blue-100 text-sm">简单、好用、灵活的个人财务管理工具</p>
      </div>
    </header>

    <!-- 导航标签 -->
    <nav class="bg-white shadow-sm sticky top-0 z-10">
      <div class="max-w-4xl mx-auto flex">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          @click="activeTab = tab.id"
          :class="[
            'flex-1 py-3 px-4 text-center font-medium transition-colors',
            activeTab === tab.id
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
          ]"
        >
          {{ tab.name }}
        </button>
      </div>
    </nav>

    <!-- 主要内容 -->
    <main class="max-w-4xl mx-auto p-4">
      <!-- 流水记录 -->
      <div v-if="activeTab === 'transactions'" class="space-y-4">
        <!-- 统计卡片 -->
        <div class="grid grid-cols-2 gap-4">
          <div class="bg-white rounded-lg p-4 shadow">
            <p class="text-gray-500 text-sm">本月支出</p>
            <p class="text-2xl font-bold text-red-500">-¥{{ monthlyExpense.toFixed(2) }}</p>
          </div>
          <div class="bg-white rounded-lg p-4 shadow">
            <p class="text-gray-500 text-sm">本月收入</p>
            <p class="text-2xl font-bold text-green-500">+¥{{ monthlyIncome.toFixed(2) }}</p>
          </div>
        </div>

        <!-- 添加记录按钮 -->
        <button
          @click="showAddModal = true"
          class="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg shadow transition-colors flex items-center justify-center space-x-2"
        >
          <span class="text-xl">+</span>
          <span>添加记录</span>
        </button>

        <!-- 记录列表 -->
        <div class="bg-white rounded-lg shadow overflow-hidden">
          <div class="p-4 border-b">
            <h2 class="font-semibold text-gray-800">交易记录</h2>
          </div>
          <div v-if="transactions.length === 0" class="p-8 text-center text-gray-400">
            <p class="text-4xl mb-2">📝</p>
            <p>暂无记录，点击上方按钮开始记账</p>
          </div>
          <div v-else class="divide-y">
            <div
              v-for="transaction in transactions"
              :key="transaction.id"
              class="p-4 hover:bg-gray-50 transition-colors"
            >
              <div class="flex items-center justify-between">
                <div class="flex items-center space-x-3">
                  <div
                    :class="[
                      'w-10 h-10 rounded-full flex items-center justify-center text-lg',
                      transaction.type === 'expense' ? 'bg-red-100' : 'bg-green-100'
                    ]"
                  >
                    {{ getCategoryIcon(transaction.categoryPath) }}
                  </div>
                  <div>
                    <p class="font-medium text-gray-800">
                      {{ getCategoryName(transaction.categoryPath) }}
                    </p>
                    <p class="text-sm text-gray-500">
                      {{ transaction.date }} · {{ getAccountName(transaction.accountId) }}
                    </p>
                    <p v-if="transaction.note" class="text-xs text-gray-400 mt-1">
                      {{ transaction.note }}
                    </p>
                  </div>
                </div>
                <div class="text-right">
                  <p
                    :class="[
                      'font-bold text-lg',
                      transaction.type === 'expense' ? 'text-red-500' : 'text-green-500'
                    ]"
                  >
                    {{ transaction.type === 'expense' ? '-' : '+' }}¥{{ transaction.amount.toFixed(2) }}
                  </p>
                  <div class="flex space-x-2 mt-1">
                    <button
                      @click="editTransaction(transaction)"
                      class="text-xs text-blue-500 hover:text-blue-700"
                    >
                      编辑
                    </button>
                    <button
                      @click="deleteTransaction(transaction.id)"
                      class="text-xs text-red-500 hover:text-red-700"
                    >
                      删除
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 快速记账 -->
      <div v-if="activeTab === 'quick'" class="space-y-4">
        <div class="bg-white rounded-lg p-4 shadow">
          <h2 class="font-semibold text-gray-800 mb-4">⚡ 快速记账</h2>
          <p class="text-gray-500 text-sm mb-4">点击下方模板即可快速记账</p>
          
          <!-- 常用模板网格 -->
          <div class="grid grid-cols-3 gap-3">
            <button
              v-for="template in templates"
              :key="template.id"
              @click="quickAdd(template)"
              class="p-4 bg-gray-50 hover:bg-blue-50 rounded-lg transition-colors text-center border-2 border-transparent hover:border-blue-300"
            >
              <div class="text-2xl mb-1">{{ getCategoryIcon(template.categoryPath) }}</div>
              <p class="font-medium text-gray-800 text-sm">{{ template.name }}</p>
              <p
                :class="[
                  'text-sm font-bold',
                  template.type === 'expense' ? 'text-red-500' : 'text-green-500'
                ]"
              >
                {{ template.type === 'expense' ? '-' : '+' }}¥{{ template.amount.toFixed(2) }}
              </p>
            </button>
          </div>
        </div>

        <!-- 最近快速记录 -->
        <div class="bg-white rounded-lg shadow overflow-hidden">
          <div class="p-4 border-b">
            <h2 class="font-semibold text-gray-800">最近记录</h2>
          </div>
          <div v-if="recentTransactions.length === 0" class="p-8 text-center text-gray-400">
            <p class="text-4xl mb-2">📋</p>
            <p>暂无快速记账记录</p>
          </div>
          <div v-else class="divide-y">
            <div
              v-for="transaction in recentTransactions"
              :key="transaction.id"
              class="p-4 hover:bg-gray-50 transition-colors"
            >
              <div class="flex items-center justify-between">
                <div class="flex items-center space-x-3">
                  <div
                    :class="[
                      'w-10 h-10 rounded-full flex items-center justify-center text-lg',
                      transaction.type === 'expense' ? 'bg-red-100' : 'bg-green-100'
                    ]"
                  >
                    {{ getCategoryIcon(transaction.categoryPath) }}
                  </div>
                  <div>
                    <p class="font-medium text-gray-800">
                      {{ getCategoryName(transaction.categoryPath) }}
                    </p>
                    <p class="text-sm text-gray-500">
                      {{ transaction.date }}
                    </p>
                  </div>
                </div>
                <p
                  :class="[
                    'font-bold text-lg',
                    transaction.type === 'expense' ? 'text-red-500' : 'text-green-500'
                  ]"
                >
                  {{ transaction.type === 'expense' ? '-' : '+' }}¥{{ transaction.amount.toFixed(2) }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 记账模板 -->
      <div v-if="activeTab === 'templates'" class="space-y-4">
        <div class="bg-white rounded-lg p-4 shadow">
          <div class="flex items-center justify-between mb-4">
            <h2 class="font-semibold text-gray-800">📋 记账模板</h2>
            <button
              @click="showAddTemplateModal = true"
              class="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2 px-4 rounded-lg transition-colors"
            >
              + 添加模板
            </button>
          </div>
          <p class="text-gray-500 text-sm mb-4">管理你的常用记账模板，支持一键复用</p>
          
          <div v-if="templates.length === 0" class="p-8 text-center text-gray-400">
            <p class="text-4xl mb-2">📝</p>
            <p>暂无模板，点击上方按钮添加</p>
          </div>
          <div v-else class="space-y-2">
            <div
              v-for="template in templates"
              :key="template.id"
              class="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div class="flex items-center justify-between">
                <div class="flex items-center space-x-3">
                  <div
                    :class="[
                      'w-10 h-10 rounded-full flex items-center justify-center text-lg',
                      template.type === 'expense' ? 'bg-red-100' : 'bg-green-100'
                    ]"
                  >
                    {{ getCategoryIcon(template.categoryPath) }}
                  </div>
                  <div>
                    <p class="font-medium text-gray-800">{{ template.name }}</p>
                    <p class="text-sm text-gray-500">
                      {{ getCategoryName(template.categoryPath) }} · {{ getAccountName(template.accountId) }}
                    </p>
                    <p v-if="template.note" class="text-xs text-gray-400 mt-1">
                      {{ template.note }}
                    </p>
                  </div>
                </div>
                <div class="text-right">
                  <p
                    :class="[
                      'font-bold text-lg',
                      template.type === 'expense' ? 'text-red-500' : 'text-green-500'
                    ]"
                  >
                    {{ template.type === 'expense' ? '-' : '+' }}¥{{ template.amount.toFixed(2) }}
                  </p>
                  <div class="flex space-x-2 mt-1">
                    <button
                      @click="quickAdd(template)"
                      class="text-xs text-blue-500 hover:text-blue-700"
                    >
                      记账
                    </button>
                    <button
                      @click="editTemplate(template)"
                      class="text-xs text-gray-500 hover:text-gray-700"
                    >
                      编辑
                    </button>
                    <button
                      @click="deleteTemplate(template.id)"
                      class="text-xs text-red-500 hover:text-red-700"
                    >
                      删除
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 分类管理 -->
      <div v-if="activeTab === 'categories'" class="space-y-4">
        <div class="bg-white rounded-lg p-4 shadow">
          <div class="flex items-center justify-between mb-4">
            <h2 class="font-semibold text-gray-800">🏷️ 分类管理</h2>
            <button
              @click="showAddCategoryModal = true; categoryParentId = null"
              class="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2 px-4 rounded-lg transition-colors"
            >
              + 添加一级分类
            </button>
          </div>
          <p class="text-gray-500 text-sm mb-4">支持无限级创建个性化分类</p>
          
          <!-- 支出分类 -->
          <div class="mb-6">
            <h3 class="font-medium text-gray-700 mb-3 flex items-center">
              <span class="w-3 h-3 bg-red-500 rounded-full mr-2"></span>
              支出分类
            </h3>
            <div class="space-y-2">
              <template v-for="category in expenseCategories" :key="category.id">
                <CategoryItem
                  :category="category"
                  :level="0"
                  @add-child="addChildCategory"
                  @edit="editCategory"
                  @delete="deleteCategory"
                />
              </template>
            </div>
          </div>

          <!-- 收入分类 -->
          <div>
            <h3 class="font-medium text-gray-700 mb-3 flex items-center">
              <span class="w-3 h-3 bg-green-500 rounded-full mr-2"></span>
              收入分类
            </h3>
            <div class="space-y-2">
              <template v-for="category in incomeCategories" :key="category.id">
                <CategoryItem
                  :category="category"
                  :level="0"
                  @add-child="addChildCategory"
                  @edit="editCategory"
                  @delete="deleteCategory"
                />
              </template>
            </div>
          </div>
        </div>

        <!-- 账户管理 -->
        <div class="bg-white rounded-lg p-4 shadow">
          <div class="flex items-center justify-between mb-4">
            <h2 class="font-semibold text-gray-800">💳 账户管理</h2>
            <button
              @click="showAddAccountModal = true"
              class="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2 px-4 rounded-lg transition-colors"
            >
              + 添加账户
            </button>
          </div>
          
          <div v-if="accounts.length === 0" class="p-8 text-center text-gray-400">
            <p class="text-4xl mb-2">💳</p>
            <p>暂无账户，点击上方按钮添加</p>
          </div>
          <div v-else class="grid grid-cols-2 gap-3">
            <div
              v-for="account in accounts"
              :key="account.id"
              class="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div class="flex items-center justify-between">
                <div class="flex items-center space-x-3">
                  <div
                    class="w-10 h-10 rounded-full flex items-center justify-center text-lg"
                    :style="{ backgroundColor: account.color + '20', color: account.color }"
                  >
                    {{ account.icon }}
                  </div>
                  <div>
                    <p class="font-medium text-gray-800">{{ account.name }}</p>
                  </div>
                </div>
                <div class="flex space-x-2">
                  <button
                    @click="editAccount(account)"
                    class="text-xs text-gray-500 hover:text-gray-700"
                  >
                    编辑
                  </button>
                  <button
                    @click="deleteAccount(account.id)"
                    class="text-xs text-red-500 hover:text-red-700"
                  >
                    删除
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- 添加/编辑记录弹窗 -->
    <div v-if="showAddModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div class="p-4 border-b flex items-center justify-between">
          <h3 class="font-semibold text-lg">{{ editingTransaction ? '编辑记录' : '添加记录' }}</h3>
          <button @click="closeAddModal" class="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
        </div>
        <div class="p-4 space-y-4">
          <!-- 类型切换 -->
          <div class="flex space-x-2">
            <button
              @click="formData.type = 'expense'"
              :class="[
                'flex-1 py-2 px-4 rounded-lg font-medium transition-colors',
                formData.type === 'expense'
                  ? 'bg-red-500 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              ]"
            >
              支出
            </button>
            <button
              @click="formData.type = 'income'"
              :class="[
                'flex-1 py-2 px-4 rounded-lg font-medium transition-colors',
                formData.type === 'income'
                  ? 'bg-green-500 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              ]"
            >
              收入
            </button>
          </div>

          <!-- 金额 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">金额</label>
            <input
              v-model.number="formData.amount"
              type="number"
              min="0"
              step="0.01"
              placeholder="请输入金额"
              class="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <!-- 日期 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">日期</label>
            <input
              v-model="formData.date"
              type="date"
              class="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <!-- 账户 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">账户</label>
            <select
              v-model="formData.accountId"
              class="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">请选择账户</option>
              <option v-for="account in accounts" :key="account.id" :value="account.id">
                {{ account.icon }} {{ account.name }}
              </option>
            </select>
          </div>

          <!-- 分类选择器 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">分类</label>
            <div class="border border-gray-300 rounded-lg overflow-hidden">
              <!-- 分类层级选择 -->
              <div class="flex flex-wrap gap-1 p-2 bg-gray-50 border-b" v-if="selectedCategoryPath.length > 0">
                <button
                  v-for="(catId, index) in selectedCategoryPath"
                  :key="catId"
                  @click="selectCategoryLevel(index)"
                  class="px-2 py-1 text-sm rounded bg-white border hover:bg-blue-50"
                >
                  {{ getCategoryNameById(catId) }}
                  <span v-if="index < selectedCategoryPath.length - 1" class="ml-1 text-gray-400">›</span>
                </button>
              </div>
              <!-- 分类选项 -->
              <div class="grid grid-cols-4 gap-1 p-2 max-h-48 overflow-y-auto">
                <button
                  v-for="category in currentCategoryOptions"
                  :key="category.id"
                  @click="selectCategory(category)"
                  :class="[
                    'p-2 rounded text-center text-sm transition-colors',
                    isCategorySelected(category.id)
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-50 hover:bg-gray-100'
                  ]"
                >
                  <div class="text-lg">{{ getCategoryIcon([category.id]) }}</div>
                  <div class="text-xs">{{ category.name }}</div>
                </button>
              </div>
            </div>
          </div>

          <!-- 备注 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">备注</label>
            <textarea
              v-model="formData.note"
              placeholder="可选，添加备注信息"
              rows="2"
              class="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            ></textarea>
          </div>
        </div>
        <div class="p-4 border-t flex space-x-3">
          <button
            @click="closeAddModal"
            class="flex-1 py-2 px-4 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            取消
          </button>
          <button
            @click="saveTransaction"
            :disabled="!isFormValid"
            :class="[
              'flex-1 py-2 px-4 rounded-lg font-medium transition-colors',
              isFormValid
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            ]"
          >
            {{ editingTransaction ? '保存' : '添加' }}
          </button>
        </div>
      </div>
    </div>

    <!-- 添加/编辑模板弹窗 -->
    <div v-if="showAddTemplateModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div class="p-4 border-b flex items-center justify-between">
          <h3 class="font-semibold text-lg">{{ editingTemplate ? '编辑模板' : '添加模板' }}</h3>
          <button @click="closeAddTemplateModal" class="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
        </div>
        <div class="p-4 space-y-4">
          <!-- 模板名称 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">模板名称</label>
            <input
              v-model="templateFormData.name"
              type="text"
              placeholder="例如：早餐、地铁"
              class="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <!-- 类型切换 -->
          <div class="flex space-x-2">
            <button
              @click="templateFormData.type = 'expense'"
              :class="[
                'flex-1 py-2 px-4 rounded-lg font-medium transition-colors',
                templateFormData.type === 'expense'
                  ? 'bg-red-500 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              ]"
            >
              支出
            </button>
            <button
              @click="templateFormData.type = 'income'"
              :class="[
                'flex-1 py-2 px-4 rounded-lg font-medium transition-colors',
                templateFormData.type === 'income'
                  ? 'bg-green-500 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              ]"
            >
              收入
            </button>
          </div>

          <!-- 金额 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">默认金额</label>
            <input
              v-model.number="templateFormData.amount"
              type="number"
              min="0"
              step="0.01"
              placeholder="请输入默认金额"
              class="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <!-- 账户 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">默认账户</label>
            <select
              v-model="templateFormData.accountId"
              class="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">请选择账户</option>
              <option v-for="account in accounts" :key="account.id" :value="account.id">
                {{ account.icon }} {{ account.name }}
              </option>
            </select>
          </div>

          <!-- 分类选择器 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">分类</label>
            <div class="border border-gray-300 rounded-lg overflow-hidden">
              <div class="flex flex-wrap gap-1 p-2 bg-gray-50 border-b" v-if="templateSelectedCategoryPath.length > 0">
                <button
                  v-for="(catId, index) in templateSelectedCategoryPath"
                  :key="catId"
                  @click="selectTemplateCategoryLevel(index)"
                  class="px-2 py-1 text-sm rounded bg-white border hover:bg-blue-50"
                >
                  {{ getCategoryNameById(catId) }}
                  <span v-if="index < templateSelectedCategoryPath.length - 1" class="ml-1 text-gray-400">›</span>
                </button>
              </div>
              <div class="grid grid-cols-4 gap-1 p-2 max-h-48 overflow-y-auto">
                <button
                  v-for="category in templateCurrentCategoryOptions"
                  :key="category.id"
                  @click="selectTemplateCategory(category)"
                  :class="[
                    'p-2 rounded text-center text-sm transition-colors',
                    isTemplateCategorySelected(category.id)
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-50 hover:bg-gray-100'
                  ]"
                >
                  <div class="text-lg">{{ getCategoryIcon([category.id]) }}</div>
                  <div class="text-xs">{{ category.name }}</div>
                </button>
              </div>
            </div>
          </div>

          <!-- 备注 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">备注</label>
            <textarea
              v-model="templateFormData.note"
              placeholder="可选，添加备注信息"
              rows="2"
              class="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            ></textarea>
          </div>
        </div>
        <div class="p-4 border-t flex space-x-3">
          <button
            @click="closeAddTemplateModal"
            class="flex-1 py-2 px-4 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            取消
          </button>
          <button
            @click="saveTemplate"
            :disabled="!isTemplateFormValid"
            :class="[
              'flex-1 py-2 px-4 rounded-lg font-medium transition-colors',
              isTemplateFormValid
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            ]"
          >
            {{ editingTemplate ? '保存' : '添加' }}
          </button>
        </div>
      </div>
    </div>

    <!-- 添加/编辑分类弹窗 -->
    <div v-if="showAddCategoryModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-lg w-full max-w-md">
        <div class="p-4 border-b flex items-center justify-between">
          <h3 class="font-semibold text-lg">{{ editingCategory ? '编辑分类' : (categoryParentId ? '添加子分类' : '添加一级分类') }}</h3>
          <button @click="closeAddCategoryModal" class="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
        </div>
        <div class="p-4 space-y-4">
          <!-- 分类名称 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">分类名称</label>
            <input
              v-model="categoryFormData.name"
              type="text"
              placeholder="请输入分类名称"
              class="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <!-- 类型（仅一级分类可选择） -->
          <div v-if="!categoryParentId && !editingCategory" class="flex space-x-2">
            <button
              @click="categoryFormData.type = 'expense'"
              :class="[
                'flex-1 py-2 px-4 rounded-lg font-medium transition-colors',
                categoryFormData.type === 'expense'
                  ? 'bg-red-500 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              ]"
            >
              支出分类
            </button>
            <button
              @click="categoryFormData.type = 'income'"
              :class="[
                'flex-1 py-2 px-4 rounded-lg font-medium transition-colors',
                categoryFormData.type === 'income'
                  ? 'bg-green-500 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              ]"
            >
              收入分类
            </button>
          </div>
        </div>
        <div class="p-4 border-t flex space-x-3">
          <button
            @click="closeAddCategoryModal"
            class="flex-1 py-2 px-4 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            取消
          </button>
          <button
            @click="saveCategory"
            :disabled="!categoryFormData.name.trim()"
            :class="[
              'flex-1 py-2 px-4 rounded-lg font-medium transition-colors',
              categoryFormData.name.trim()
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            ]"
          >
            {{ editingCategory ? '保存' : '添加' }}
          </button>
        </div>
      </div>
    </div>

    <!-- 添加/编辑账户弹窗 -->
    <div v-if="showAddAccountModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-lg w-full max-w-md">
        <div class="p-4 border-b flex items-center justify-between">
          <h3 class="font-semibold text-lg">{{ editingAccount ? '编辑账户' : '添加账户' }}</h3>
          <button @click="closeAddAccountModal" class="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
        </div>
        <div class="p-4 space-y-4">
          <!-- 账户名称 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">账户名称</label>
            <input
              v-model="accountFormData.name"
              type="text"
              placeholder="例如：现金、微信、银行卡"
              class="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <!-- 图标 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">图标</label>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="icon in accountIcons"
                :key="icon"
                @click="accountFormData.icon = icon"
                :class="[
                  'w-10 h-10 rounded-lg text-xl flex items-center justify-center transition-colors',
                  accountFormData.icon === icon
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 hover:bg-gray-200'
                ]"
              >
                {{ icon }}
              </button>
            </div>
          </div>

          <!-- 颜色 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">颜色</label>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="color in accountColors"
                :key="color"
                @click="accountFormData.color = color"
                :class="[
                  'w-8 h-8 rounded-full transition-transform',
                  accountFormData.color === color ? 'ring-2 ring-offset-2 ring-blue-500 scale-110' : ''
                ]"
                :style="{ backgroundColor: color }"
              ></button>
            </div>
          </div>
        </div>
        <div class="p-4 border-t flex space-x-3">
          <button
            @click="closeAddAccountModal"
            class="flex-1 py-2 px-4 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            取消
          </button>
          <button
            @click="saveAccount"
            :disabled="!accountFormData.name.trim()"
            :class="[
              'flex-1 py-2 px-4 rounded-lg font-medium transition-colors',
              accountFormData.name.trim()
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            ]"
          >
            {{ editingAccount ? '保存' : '添加' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Toast 提示 -->
    <Transition name="fade">
      <div v-if="showToast" class="fixed top-20 left-1/2 transform -translate-x-1/2 z-50">
        <div class="bg-gray-800 text-white px-6 py-3 rounded-lg shadow-lg">
          {{ toastMessage }}
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import {
  initDefaultData,
  getTransactions,
  addTransaction,
  updateTransaction,
  deleteTransaction as deleteTransactionFromStorage,
  getAccounts,
  addAccount,
  updateAccount,
  deleteAccount as deleteAccountFromStorage,
  getCategories,
  findCategory,
  addCategory,
  updateCategory,
  deleteCategory as deleteCategoryFromStorage,
  getTemplates,
  addTemplate,
  updateTemplate,
  deleteTemplate as deleteTemplateFromStorage,
  useTemplate
} from './utils/storage'
import CategoryItem from './components/CategoryItem.vue'

// 导航标签
const tabs = [
  { id: 'transactions', name: '📝 流水' },
  { id: 'quick', name: '⚡ 快速' },
  { id: 'templates', name: '📋 模板' },
  { id: 'categories', name: '🏷️ 分类' }
]
const activeTab = ref('transactions')

// 数据
const transactions = ref([])
const accounts = ref([])
const categories = ref([])
const templates = ref([])

// 弹窗状态
const showAddModal = ref(false)
const showAddTemplateModal = ref(false)
const showAddCategoryModal = ref(false)
const showAddAccountModal = ref(false)

// 编辑状态
const editingTransaction = ref(null)
const editingTemplate = ref(null)
const editingCategory = ref(null)
const editingAccount = ref(null)

// Toast提示
const showToast = ref(false)
const toastMessage = ref('')

// 分类选择器状态
const selectedCategoryPath = ref([])
const templateSelectedCategoryPath = ref([])
const categoryParentId = ref(null)

// 表单数据
const formData = ref({
  type: 'expense',
  amount: 0,
  date: new Date().toISOString().split('T')[0],
  accountId: '',
  categoryPath: [],
  note: ''
})

const templateFormData = ref({
  name: '',
  type: 'expense',
  amount: 0,
  accountId: '',
  categoryPath: [],
  note: ''
})

const categoryFormData = ref({
  name: '',
  type: 'expense'
})

const accountFormData = ref({
  name: '',
  icon: '💳',
  color: '#3b82f6'
})

// 账户图标和颜色选项
const accountIcons = ['💵', '💳', '🏦', '💬', '📱', '💰', '💎', '🎁', '📦', '🛒']
const accountColors = [
  '#3b82f6', '#10b981', '#f59e0b', '#ef4444', 
  '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16',
  '#6366f1', '#f97316', '#14b8a6', '#a855f7'
]

// 计算属性
const expenseCategories = computed(() => {
  return categories.value.filter(cat => cat.type === 'expense')
})

const incomeCategories = computed(() => {
  return categories.value.filter(cat => cat.type === 'income')
})

const monthlyExpense = computed(() => {
  const now = new Date()
  const currentMonth = now.getMonth()
  const currentYear = now.getFullYear()
  
  return transactions.value
    .filter(t => {
      const date = new Date(t.date)
      return t.type === 'expense' && 
             date.getMonth() === currentMonth && 
             date.getFullYear() === currentYear
    })
    .reduce((sum, t) => sum + t.amount, 0)
})

const monthlyIncome = computed(() => {
  const now = new Date()
  const currentMonth = now.getMonth()
  const currentYear = now.getFullYear()
  
  return transactions.value
    .filter(t => {
      const date = new Date(t.date)
      return t.type === 'income' && 
             date.getMonth() === currentMonth && 
             date.getFullYear() === currentYear
    })
    .reduce((sum, t) => sum + t.amount, 0)
})

const recentTransactions = computed(() => {
  return transactions.value.slice(0, 10)
})

const isFormValid = computed(() => {
  return formData.value.amount > 0 && 
         formData.value.accountId && 
         formData.value.categoryPath.length > 0
})

const isTemplateFormValid = computed(() => {
  return templateFormData.value.name.trim() && 
         templateFormData.value.accountId && 
         templateFormData.value.categoryPath.length > 0
})

// 分类选择器计算属性
const currentCategoryOptions = computed(() => {
  if (selectedCategoryPath.value.length === 0) {
    const rootCategories = formData.value.type === 'expense' ? expenseCategories.value : incomeCategories.value
    return rootCategories
  }
  
  const lastCatId = selectedCategoryPath.value[selectedCategoryPath.value.length - 1]
  const category = findCategoryInTree(categories.value, lastCatId)
  return category?.children || []
})

const templateCurrentCategoryOptions = computed(() => {
  if (templateSelectedCategoryPath.value.length === 0) {
    const rootCategories = templateFormData.value.type === 'expense' ? expenseCategories.value : incomeCategories.value
    return rootCategories
  }
  
  const lastCatId = templateSelectedCategoryPath.value[templateSelectedCategoryPath.value.length - 1]
  const category = findCategoryInTree(categories.value, lastCatId)
  return category?.children || []
})

// 辅助函数
function findCategoryInTree(categories, id) {
  for (const cat of categories) {
    if (cat.id === id) return cat
    if (cat.children && cat.children.length > 0) {
      const found = findCategoryInTree(cat.children, id)
      if (found) return found
    }
  }
  return null
}

function getCategoryIcon(categoryPath) {
  if (!categoryPath || categoryPath.length === 0) return '📝'
  const categoryId = categoryPath[categoryPath.length - 1]
  const category = findCategoryInTree(categories.value, categoryId)
  if (category) {
    if (category.type === 'expense') {
      const expenseIcons = {
        'food': '🍔',
        'breakfast': '🍳',
        'lunch': '🍱',
        'dinner': '🍲',
        'snack': '🍪',
        'transport': '🚗',
        'bus': '🚌',
        'subway': '🚇',
        'taxi': '🚕',
        'fuel': '⛽',
        'shopping': '🛍️',
        'clothes': '👕',
        'electronics': '📱',
        'daily': '🧴',
        'entertainment': '🎮',
        'movie': '🎬',
        'game': '🎲',
        'ktv': '🎤',
        'reward': '🎁',
        'tip': '💵',
        'gift': '🎀',
        'housing': '🏠',
        'rent': '🏘️',
        'utilities': '💡',
        'medical': '💊',
        'medicine': '💉',
        'hospital': '🏥',
        'education': '📚',
        'book': '📖',
        'course': '🎓'
      }
      return expenseIcons[category.id] || '💸'
    } else {
      const incomeIcons = {
        'salary': '💰',
        'bonus': '🎊',
        'investment': '📈',
        'stock': '📊',
        'fund': '💹',
        'other_income': '💵'
      }
      return incomeIcons[category.id] || '💵'
    }
  }
  return '📝'
}

function getCategoryName(categoryPath) {
  if (!categoryPath || categoryPath.length === 0) return '未分类'
  const names = categoryPath.map(id => {
    const cat = findCategoryInTree(categories.value, id)
    return cat ? cat.name : id
  })
  return names.join(' - ')
}

function getCategoryNameById(id) {
  const cat = findCategoryInTree(categories.value, id)
  return cat ? cat.name : id
}

function getAccountName(accountId) {
  const account = accounts.value.find(a => a.id === accountId)
  return account ? account.name : '未知账户'
}

function isCategorySelected(categoryId) {
  return selectedCategoryPath.value.includes(categoryId)
}

function isTemplateCategorySelected(categoryId) {
  return templateSelectedCategoryPath.value.includes(categoryId)
}

function selectCategory(category) {
  const currentLevel = selectedCategoryPath.value.length
  
  if (category.children && category.children.length > 0) {
    // 有子分类，进入下一级
    selectedCategoryPath.value = [...selectedCategoryPath.value.slice(0, currentLevel), category.id]
    formData.value.categoryPath = [...selectedCategoryPath.value]
  } else {
    // 没有子分类，选择当前分类
    selectedCategoryPath.value = [...selectedCategoryPath.value.slice(0, currentLevel), category.id]
    formData.value.categoryPath = [...selectedCategoryPath.value]
  }
}

function selectCategoryLevel(level) {
  selectedCategoryPath.value = selectedCategoryPath.value.slice(0, level + 1)
  formData.value.categoryPath = [...selectedCategoryPath.value]
}

function selectTemplateCategory(category) {
  const currentLevel = templateSelectedCategoryPath.value.length
  
  if (category.children && category.children.length > 0) {
    templateSelectedCategoryPath.value = [...templateSelectedCategoryPath.value.slice(0, currentLevel), category.id]
    templateFormData.value.categoryPath = [...templateSelectedCategoryPath.value]
  } else {
    templateSelectedCategoryPath.value = [...templateSelectedCategoryPath.value.slice(0, currentLevel), category.id]
    templateFormData.value.categoryPath = [...templateSelectedCategoryPath.value]
  }
}

function selectTemplateCategoryLevel(level) {
  templateSelectedCategoryPath.value = templateSelectedCategoryPath.value.slice(0, level + 1)
  templateFormData.value.categoryPath = [...templateSelectedCategoryPath.value]
}

// 方法
function loadData() {
  transactions.value = getTransactions()
  accounts.value = getAccounts()
  categories.value = getCategories()
  templates.value = getTemplates()
}

function showToastMessage(message) {
  toastMessage.value = message
  showToast.value = true
  setTimeout(() => {
    showToast.value = false
  }, 2000)
}

// 记录相关
function editTransaction(transaction) {
  editingTransaction.value = { ...transaction }
  formData.value = {
    type: transaction.type,
    amount: transaction.amount,
    date: transaction.date,
    accountId: transaction.accountId,
    categoryPath: [...transaction.categoryPath],
    note: transaction.note || ''
  }
  selectedCategoryPath.value = [...transaction.categoryPath]
  showAddModal.value = true
}

function saveTransaction() {
  if (!isFormValid.value) return
  
  if (editingTransaction.value) {
    updateTransaction(editingTransaction.value.id, formData.value)
    showToastMessage('记录已更新')
  } else {
    addTransaction(formData.value)
    showToastMessage('记录已添加')
  }
  
  loadData()
  closeAddModal()
}

function closeAddModal() {
  showAddModal.value = false
  editingTransaction.value = null
  formData.value = {
    type: 'expense',
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    accountId: '',
    categoryPath: [],
    note: ''
  }
  selectedCategoryPath.value = []
}

function deleteTransaction(id) {
  if (confirm('确定要删除这条记录吗？')) {
    deleteTransactionFromStorage(id)
    loadData()
    showToastMessage('记录已删除')
  }
}

// 快速记账
function quickAdd(template) {
  useTemplate(template.id)
  loadData()
  showToastMessage(`已记账：${template.name}`)
}

// 模板相关
function editTemplate(template) {
  editingTemplate.value = { ...template }
  templateFormData.value = {
    name: template.name,
    type: template.type,
    amount: template.amount,
    accountId: template.accountId,
    categoryPath: [...template.categoryPath],
    note: template.note || ''
  }
  templateSelectedCategoryPath.value = [...template.categoryPath]
  showAddTemplateModal.value = true
}

function saveTemplate() {
  if (!isTemplateFormValid.value) return
  
  if (editingTemplate.value) {
    updateTemplate(editingTemplate.value.id, templateFormData.value)
    showToastMessage('模板已更新')
  } else {
    addTemplate(templateFormData.value)
    showToastMessage('模板已添加')
  }
  
  loadData()
  closeAddTemplateModal()
}

function closeAddTemplateModal() {
  showAddTemplateModal.value = false
  editingTemplate.value = null
  templateFormData.value = {
    name: '',
    type: 'expense',
    amount: 0,
    accountId: '',
    categoryPath: [],
    note: ''
  }
  templateSelectedCategoryPath.value = []
}

function deleteTemplate(id) {
  if (confirm('确定要删除这个模板吗？')) {
    deleteTemplateFromStorage(id)
    loadData()
    showToastMessage('模板已删除')
  }
}

// 分类相关
function addChildCategory(parentId) {
  categoryParentId.value = parentId
  editingCategory.value = null
  categoryFormData.value = {
    name: '',
    type: ''
  }
  showAddCategoryModal.value = true
}

function editCategory(category) {
  editingCategory.value = { ...category }
  categoryFormData.value = {
    name: category.name,
    type: category.type
  }
  showAddCategoryModal.value = true
}

function saveCategory() {
  if (!categoryFormData.value.name.trim()) return
  
  if (editingCategory.value) {
    updateCategory(editingCategory.value.id, { name: categoryFormData.value.name })
    showToastMessage('分类已更新')
  } else {
    const parentCategory = categoryParentId.value ? findCategoryInTree(categories.value, categoryParentId.value) : null
    const type = parentCategory ? parentCategory.type : categoryFormData.value.type
    
    addCategory(categoryParentId.value, {
      name: categoryFormData.value.name,
      type: type
    })
    showToastMessage('分类已添加')
  }
  
  loadData()
  closeAddCategoryModal()
}

function closeAddCategoryModal() {
  showAddCategoryModal.value = false
  editingCategory.value = null
  categoryParentId.value = null
  categoryFormData.value = {
    name: '',
    type: 'expense'
  }
}

function deleteCategory(category) {
  if (confirm(`确定要删除分类"${category.name}"吗？子分类也会被删除。`)) {
    deleteCategoryFromStorage(category.id)
    loadData()
    showToastMessage('分类已删除')
  }
}

// 账户相关
function editAccount(account) {
  editingAccount.value = { ...account }
  accountFormData.value = {
    name: account.name,
    icon: account.icon,
    color: account.color
  }
  showAddAccountModal.value = true
}

function saveAccount() {
  if (!accountFormData.value.name.trim()) return
  
  if (editingAccount.value) {
    updateAccount(editingAccount.value.id, accountFormData.value)
    showToastMessage('账户已更新')
  } else {
    addAccount(accountFormData.value)
    showToastMessage('账户已添加')
  }
  
  loadData()
  closeAddAccountModal()
}

function closeAddAccountModal() {
  showAddAccountModal.value = false
  editingAccount.value = null
  accountFormData.value = {
    name: '',
    icon: '💳',
    color: '#3b82f6'
  }
}

function deleteAccount(id) {
  if (confirm('确定要删除这个账户吗？')) {
    deleteAccountFromStorage(id)
    loadData()
    showToastMessage('账户已删除')
  }
}

// 监听类型变化，重置分类选择
watch(() => formData.value.type, () => {
  selectedCategoryPath.value = []
  formData.value.categoryPath = []
})

watch(() => templateFormData.value.type, () => {
  templateSelectedCategoryPath.value = []
  templateFormData.value.categoryPath = []
})

// 生命周期
onMounted(() => {
  initDefaultData()
  loadData()
})
</script>
