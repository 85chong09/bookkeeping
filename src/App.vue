<template>
  <div>
    <Login v-if="!isLoggedIn" @login-success="handleLoginSuccess" />
    
    <div v-else class="min-h-screen" :style="globalBackground">
      <header :style="luxuryHeaderStyle">
        <div class="max-w-4xl mx-auto relative z-10">
          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-4">
              <div>
                <h1 class="text-3xl font-bold mb-1" :style="goldTextGlow">
                  💰 尊贵记账
                </h1>
                <p class="text-sm opacity-80" :style="softGoldText">
                  {{ currentUser ? '👤 ' + currentUser.displayName : '家庭共享记账' }}
                  {{ currentUser?.familyId ? ' · 👨‍👩‍👦 家庭账户' : '' }}
                </p>
              </div>
              <div class="px-3 py-1 rounded-full text-xs font-bold flex items-center space-x-1" :style="vipBadgeStyle">
                <span>👑</span>
                <span>VIP</span>
              </div>
            </div>
            <div class="text-right">
              <p class="text-xs opacity-60 mb-1" :style="softGoldText">
                {{ viewMemberFilter ? getMemberDisplayName(viewMemberFilter) + ' 的流水' : (currentUser?.familyId ? '家庭总流水' : '总资产') }}
              </p>
              <p class="text-2xl font-bold" :style="goldTextGlow">
                ¥{{ totalAssets.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}
              </p>
              <div class="flex justify-end space-x-3 mt-2">
                <button
                  @click="openUserSettings"
                  class="text-xs opacity-60 hover:opacity-100 transition-opacity"
                  :style="softGoldText"
                >
                  ⚙️ 设置
                </button>
                <button
                  @click="showChangePasswordModal = true"
                  class="text-xs opacity-60 hover:opacity-100 transition-opacity"
                  :style="softGoldText"
                >
                  🔧 密码
                </button>
                <button
                  @click="handleLogout"
                  class="text-xs opacity-60 hover:opacity-100 transition-opacity"
                  :style="softGoldText"
                >
                  🚪 退出
                </button>
              </div>
            </div>
          </div>
        </div>
        <div class="absolute top-0 left-1/4 w-96 h-96 rounded-full opacity-20" 
             :style="{ background: 'radial-gradient(circle, #FFD700 0%, transparent 70%)', filter: 'blur(40px)' }"></div>
        <div class="absolute bottom-0 right-1/4 w-64 h-64 rounded-full opacity-15" 
             :style="{ background: 'radial-gradient(circle, #FFA500 0%, transparent 70%)', filter: 'blur(30px)' }"></div>
      </header>

      <nav :style="luxuryNavStyle" class="sticky top-0 z-10">
        <div class="max-w-4xl mx-auto flex">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            @click="activeTab = tab.id"
            :style="getTabStyle(activeTab === tab.id)"
            class="flex-1 py-4 px-4 text-center font-semibold transition-all duration-300 relative overflow-hidden"
          >
            <span class="relative z-10">{{ tab.name }}</span>
            <div 
              v-if="activeTab === tab.id"
              class="absolute bottom-0 left-1/4 right-1/4 h-0.5"
              :style="{ background: 'linear-gradient(to right, transparent, #FFD700, transparent)' }"
            ></div>
          </button>
        </div>
      </nav>

      <main class="max-w-4xl mx-auto p-4 relative z-10">
        <div v-if="activeTab === 'transactions'" class="space-y-5">
          <div v-if="currentUser?.familyId" :style="glassCardStyle" class="rounded-xl p-4 relative overflow-hidden">
            <div class="flex items-center justify-between">
              <div class="flex items-center space-x-3">
                <span class="text-2xl">👨‍👩‍👦</span>
                <div>
                  <p class="font-medium" :style="goldTextGlow">
                    {{ viewMemberFilter ? '👤 正在查看: ' + getMemberDisplayName(viewMemberFilter) : '📊 家庭总流水' }}
                  </p>
                  <p class="text-xs opacity-60" :style="softGoldText">
                    {{ viewMemberFilter ? '只显示该成员的交易记录' : '显示所有家庭成员的交易记录' }}
                  </p>
                </div>
              </div>
              <div class="flex space-x-2">
                <button
                  v-if="viewMemberFilter"
                  @click="viewMemberFilter = null; loadTransactions()"
                  :style="miniGoldButtonStyle"
                  class="text-xs px-3 py-1.5 rounded-md font-medium transition-all duration-300"
                >
                  🔄 查看全部
                </button>
                <button
                  @click="activeTab = 'family'"
                  :style="cancelButtonStyle"
                  class="text-xs px-3 py-1.5 rounded-md font-medium transition-all duration-300"
                >
                  👨‍👩‍👦 家庭成员
                </button>
              </div>
            </div>
            <div class="absolute top-0 right-0 text-6xl opacity-5">👨‍👩‍👦</div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div :style="glassCardStyle" class="rounded-xl p-5 relative overflow-hidden">
              <div class="relative z-10">
                <p class="text-sm opacity-70 mb-1" :style="softGoldText">本月支出</p>
                <p class="text-2xl font-bold" :style="expenseGlowText">
                  -¥{{ monthlyExpense.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}
                </p>
                <p class="text-xs opacity-50 mt-2" :style="softGoldText">为尊贵生活买单</p>
              </div>
              <div class="absolute top-2 right-2 text-3xl opacity-30">💎</div>
              <div class="absolute -bottom-4 -right-4 w-20 h-20 rounded-full opacity-10"
                   :style="{ background: 'radial-gradient(circle, #FFD700 0%, transparent 70%)' }"></div>
            </div>
            <div :style="glassCardStyle" class="rounded-xl p-5 relative overflow-hidden">
              <div class="relative z-10">
                <p class="text-sm opacity-70 mb-1" :style="softGoldText">本月收入</p>
                <p class="text-2xl font-bold" :style="incomeGlowText">
                  +¥{{ monthlyIncome.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}
                </p>
                <p class="text-xs opacity-50 mt-2" :style="softGoldText">财富持续增长</p>
              </div>
              <div class="absolute top-2 right-2 text-3xl opacity-30">💰</div>
              <div class="absolute -bottom-4 -right-4 w-20 h-20 rounded-full opacity-10"
                   :style="{ background: 'radial-gradient(circle, #00FF00 0%, transparent 70%)' }"></div>
            </div>
          </div>

          <button
            @click="showAddModal = true"
            :style="luxuryButtonStyle"
            class="w-full font-semibold py-4 px-6 rounded-xl shadow-lg transition-all duration-300 flex items-center justify-center space-x-3 relative overflow-hidden group"
          >
            <span class="text-2xl">+</span>
            <span class="text-lg">尊贵记账</span>
            <div class="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                 :style="{ background: 'radial-gradient(circle at center, rgba(255,215,0,0.3) 0%, transparent 70%)' }"></div>
          </button>

          <div :style="glassCardStyle" class="rounded-xl overflow-hidden">
            <div class="p-5 border-b" :style="goldBorderStyle">
              <h2 class="font-semibold text-lg" :style="goldTextGlow">📜 尊贵交易记录</h2>
              <p class="text-xs opacity-60 mt-1" :style="softGoldText">每一笔都是您的财富足迹</p>
            </div>
            <div v-if="transactions.length === 0" class="p-10 text-center">
              <p class="text-5xl mb-4 opacity-30">👑</p>
              <p class="text-lg opacity-70" :style="softGoldText">暂无记录</p>
              <p class="text-sm opacity-50 mt-2" :style="softGoldText">点击上方按钮开始您的第一笔尊贵记账</p>
            </div>
            <div v-else class="divide-y" :style="goldDivideStyle">
              <div
                v-for="transaction in transactions"
                :key="transaction.id"
                class="p-5 transition-all duration-300 hover:scale-[1.01] cursor-pointer"
                :style="transactionHoverStyle"
              >
                <div class="flex items-center justify-between">
                  <div class="flex items-center space-x-4">
                    <div
                      class="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-lg"
                      :style="getCategoryIconStyle(transaction.type)"
                    >
                      {{ getCategoryIcon(transaction.categoryPath) }}
                    </div>
                    <div>
                      <p class="font-semibold" :style="softGoldText">
                        {{ getCategoryName(transaction.categoryPath) }}
                      </p>
                      <p class="text-sm opacity-60" :style="softGoldText">
                        {{ transaction.date }} · {{ getAccountName(transaction.accountId) }}
                      </p>
                      <p v-if="transaction.note" class="text-xs opacity-40 mt-1" :style="softGoldText">
                        {{ transaction.note }}
                      </p>
                    </div>
                  </div>
                  <div class="text-right">
                    <p
                      class="font-bold text-xl"
                      :style="getAmountStyle(transaction.type)"
                    >
                      {{ transaction.type === 'expense' ? '-' : '+' }}¥{{ transaction.amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}
                    </p>
                    <div class="flex space-x-4 mt-2 justify-end">
                      <button
                        @click="editTransaction(transaction)"
                        class="text-sm opacity-70 hover:opacity-100 transition-opacity"
                        :style="softGoldText"
                      >
                        ✏️ 编辑
                      </button>
                      <button
                        @click="deleteTransaction(transaction.id)"
                        class="text-sm opacity-70 hover:opacity-100 transition-opacity"
                        :style="dangerTextStyle"
                      >
                        🗑️ 删除
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-if="activeTab === 'quick'" class="space-y-5">
          <div :style="glassCardStyle" class="rounded-xl p-5 relative overflow-hidden">
            <div class="relative z-10">
              <h2 class="font-semibold text-lg mb-2" :style="goldTextGlow">⚡ 尊贵快速记账</h2>
              <p class="text-sm opacity-70 mb-5" :style="softGoldText">一键记账，彰显尊贵品味</p>
              
              <div class="grid grid-cols-3 gap-4">
                <button
                  v-for="template in templates"
                  :key="template.id"
                  @click="quickAdd(template)"
                  :style="getQuickTemplateStyle(template.type)"
                  class="p-5 rounded-xl transition-all duration-300 text-center relative overflow-hidden group"
                >
                  <div class="relative z-10">
                    <div class="text-3xl mb-2">{{ getCategoryIcon(template.categoryPath) }}</div>
                    <p class="font-semibold" :style="softGoldText">{{ template.name }}</p>
                    <p
                      class="text-lg font-bold mt-1"
                      :style="getAmountStyle(template.type)"
                    >
                      {{ template.type === 'expense' ? '-' : '+' }}¥{{ template.amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}
                    </p>
                  </div>
                  <div class="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                       :style="{ background: 'radial-gradient(circle at center, rgba(255,215,0,0.2) 0%, transparent 70%)' }"></div>
                </button>
              </div>
            </div>
            <div class="absolute top-4 right-4 text-4xl opacity-20">✨</div>
          </div>

          <div :style="glassCardStyle" class="rounded-xl overflow-hidden">
            <div class="p-5 border-b" :style="goldBorderStyle">
              <h2 class="font-semibold text-lg" :style="goldTextGlow">📋 最近尊贵记录</h2>
            </div>
            <div v-if="recentTransactions.length === 0" class="p-10 text-center">
              <p class="text-5xl mb-4 opacity-30">💫</p>
              <p class="opacity-70" :style="softGoldText">暂无快速记账记录</p>
            </div>
            <div v-else class="divide-y" :style="goldDivideStyle">
              <div
                v-for="transaction in recentTransactions"
                :key="transaction.id"
                class="p-4 transition-all duration-300"
                :style="transactionHoverStyle"
              >
                <div class="flex items-center justify-between">
                  <div class="flex items-center space-x-3">
                    <div
                      class="w-10 h-10 rounded-lg flex items-center justify-center text-xl"
                      :style="getCategoryIconStyle(transaction.type)"
                    >
                      {{ getCategoryIcon(transaction.categoryPath) }}
                    </div>
                    <div>
                      <p class="font-medium" :style="softGoldText">
                        {{ getCategoryName(transaction.categoryPath) }}
                      </p>
                      <p class="text-sm opacity-60" :style="softGoldText">
                        {{ transaction.date }}
                      </p>
                    </div>
                  </div>
                  <p
                    class="font-bold text-lg"
                    :style="getAmountStyle(transaction.type)"
                  >
                    {{ transaction.type === 'expense' ? '-' : '+' }}¥{{ transaction.amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-if="activeTab === 'templates'" class="space-y-5">
          <div :style="glassCardStyle" class="rounded-xl p-5 relative overflow-hidden">
            <div class="relative z-10">
              <div class="flex items-center justify-between mb-5">
                <div>
                  <h2 class="font-semibold text-lg" :style="goldTextGlow">📋 尊贵记账模板</h2>
                  <p class="text-sm opacity-60 mt-1" :style="softGoldText">管理您的专属记账模板</p>
                </div>
                <button
                  @click="showAddTemplateModal = true"
                  :style="smallLuxuryButtonStyle"
                  class="font-medium py-2 px-5 rounded-lg transition-all duration-300 relative overflow-hidden group"
                >
                  <span class="relative z-10">+ 添加模板</span>
                </button>
              </div>
              
              <div v-if="templates.length === 0" class="p-10 text-center">
                <p class="text-5xl mb-4 opacity-30">📝</p>
                <p class="opacity-70" :style="softGoldText">暂无模板</p>
                <p class="text-sm opacity-50 mt-2" :style="softGoldText">点击上方按钮添加您的第一个尊贵模板</p>
              </div>
              <div v-else class="space-y-4">
                <div
                  v-for="template in templates"
                  :key="template.id"
                  class="p-5 rounded-xl transition-all duration-300"
                  :style="templateCardStyle"
                >
                  <div class="flex items-center justify-between">
                    <div class="flex items-center space-x-4">
                      <div
                        class="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-lg"
                        :style="getCategoryIconStyle(template.type)"
                      >
                        {{ getCategoryIcon(template.categoryPath) }}
                      </div>
                      <div>
                        <p class="font-semibold" :style="softGoldText">{{ template.name }}</p>
                        <p class="text-sm opacity-60" :style="softGoldText">
                          {{ getCategoryName(template.categoryPath) }} · {{ getAccountName(template.accountId) }}
                        </p>
                        <p v-if="template.note" class="text-xs opacity-40 mt-1" :style="softGoldText">
                          {{ template.note }}
                        </p>
                      </div>
                    </div>
                    <div class="text-right">
                      <p
                        class="font-bold text-xl"
                        :style="getAmountStyle(template.type)"
                      >
                        {{ template.type === 'expense' ? '-' : '+' }}¥{{ template.amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}
                      </p>
                      <div class="flex space-x-3 mt-2 justify-end">
                        <button
                          @click="quickAdd(template)"
                          :style="miniGoldButtonStyle"
                          class="text-xs px-3 py-1.5 rounded-md font-medium transition-all duration-300"
                        >
                          ✨ 记账
                        </button>
                        <button
                          @click="editTemplate(template)"
                          class="text-xs opacity-70 hover:opacity-100 transition-opacity"
                          :style="softGoldText"
                        >
                          编辑
                        </button>
                        <button
                          @click="deleteTemplate(template.id)"
                          class="text-xs opacity-70 hover:opacity-100 transition-opacity"
                          :style="dangerTextStyle"
                        >
                          删除
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div class="absolute top-4 right-4 text-4xl opacity-20">👑</div>
          </div>
        </div>

        <div v-if="activeTab === 'family'" class="space-y-5">
          <div v-if="!currentUser?.familyId" :style="glassCardStyle" class="rounded-xl p-5 relative overflow-hidden">
            <div class="relative z-10">
              <div class="text-center mb-6">
                <div class="text-5xl mb-3">👨‍👩‍👦</div>
                <h2 class="font-semibold text-xl mb-2" :style="goldTextGlow">创建或加入家庭</h2>
                <p class="text-sm opacity-60" :style="softGoldText">
                  创建家庭后，可以邀请家人加入，共享记账数据
                </p>
              </div>
              
              <div class="grid grid-cols-2 gap-4">
                <button
                  @click="showCreateFamilyModal = true"
                  :style="luxuryButtonStyle"
                  class="py-4 px-6 rounded-xl font-semibold transition-all duration-300"
                >
                  🏠 创建家庭
                </button>
                <button
                  @click="showJoinFamilyModal = true"
                  :style="smallLuxuryButtonStyle"
                  class="py-4 px-6 rounded-xl font-semibold transition-all duration-300"
                >
                  ✉️ 加入家庭
                </button>
              </div>
            </div>
            <div class="absolute top-4 right-4 text-6xl opacity-10">💎</div>
          </div>

          <div v-else :style="glassCardStyle" class="rounded-xl p-5 relative overflow-hidden">
            <div class="relative z-10">
              <div class="flex items-center justify-between mb-5">
                <div>
                  <h2 class="font-semibold text-lg" :style="goldTextGlow">👨‍👩‍👦 家庭成员</h2>
                  <p class="text-sm opacity-60 mt-1" :style="softGoldText">
                    共 {{ familyMembers.length }} 位家庭成员
                  </p>
                </div>
                <button
                  v-if="isFamilyOwner()"
                  @click="showInviteModal = true; handleGenerateInviteCode()"
                  :style="miniGoldButtonStyle"
                  class="text-xs px-4 py-2 rounded-md font-medium transition-all duration-300"
                >
                  ✉️ 生成邀请码
                </button>
              </div>
              
              <div v-if="familyMembers.length === 0" class="p-10 text-center">
                <p class="text-5xl mb-4 opacity-30">👤</p>
                <p class="opacity-70" :style="softGoldText">暂无家庭成员</p>
              </div>
              <div v-else class="space-y-3">
                <div
                  v-for="member in familyMembers"
                  :key="member.userId"
                  class="p-4 rounded-xl transition-all duration-300 flex items-center justify-between"
                  :style="viewMemberFilter === member.userId ? 
                    { background: 'rgba(255, 215, 0, 0.1)', border: '1px solid rgba(255, 215, 0, 0.3)' } : 
                    templateCardStyle"
                >
                  <div class="flex items-center space-x-4">
                    <div 
                      class="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-lg"
                      :style="getCategoryIconStyle(member.role === 'owner' ? 'income' : 'expense')"
                    >
                      {{ member.role === 'owner' ? '👑' : '👤' }}
                    </div>
                    <div>
                      <p class="font-semibold" :style="softGoldText">
                        {{ member.displayName }}
                        <span 
                          v-if="member.role === 'owner'" 
                          class="ml-2 text-xs px-2 py-0.5 rounded-full"
                          :style="vipBadgeStyle"
                        >
                          户主
                        </span>
                      </p>
                      <p class="text-xs opacity-60" :style="softGoldText">
                        用户名: {{ member.username }}
                      </p>
                      <p class="text-xs opacity-40 mt-1" :style="softGoldText">
                        加入时间: {{ new Date(member.joinedAt).toLocaleDateString('zh-CN') }}
                      </p>
                    </div>
                  </div>
                  <div class="flex items-center space-x-3">
                    <button
                      @click="filterByMember(member)"
                      :style="viewMemberFilter === member.userId ? luxuryButtonStyle : miniGoldButtonStyle"
                      class="text-xs px-3 py-1.5 rounded-md font-medium transition-all duration-300"
                    >
                      {{ viewMemberFilter === member.userId ? '✅ 查看中' : '📊 查看流水' }}
                    </button>
                  </div>
                </div>
              </div>

              <div v-if="viewMemberFilter" class="mt-4 pt-4 border-t" :style="goldBorderStyle">
                <button
                  @click="viewMemberFilter = null; loadTransactions()"
                  :style="cancelButtonStyle"
                  class="w-full py-3 rounded-xl font-semibold transition-all duration-300"
                >
                  🔄 查看全部家庭流水
                </button>
              </div>
            </div>
            <div class="absolute top-4 right-4 text-6xl opacity-10">👨‍👩‍👦</div>
          </div>
        </div>

        <div v-if="activeTab === 'stats'" class="space-y-5">
          <Stats ref="statsRef" :viewMemberFilter="viewMemberFilter" />
        </div>

        <div v-if="activeTab === 'budget'" class="space-y-5">
          <div :style="glassCardStyle" class="rounded-xl p-5 relative overflow-hidden">
            <div class="relative z-10">
              <div class="flex items-center justify-between mb-5">
                <div>
                  <h2 class="font-semibold text-lg" :style="goldTextGlow">💰 尊贵预算管理</h2>
                  <p class="text-sm opacity-60 mt-1" :style="softGoldText">设置预算，掌控开支，彰显财富智慧</p>
                </div>
                <button
                  @click="showAddBudgetModal = true"
                  :style="smallLuxuryButtonStyle"
                  class="font-medium py-2 px-5 rounded-lg transition-all duration-300"
                >
                  + 添加预算
                </button>
              </div>
              
              <div v-if="budgets.length === 0" class="p-10 text-center">
                <p class="text-5xl mb-4 opacity-30">📊</p>
                <p class="opacity-70" :style="softGoldText">暂无预算</p>
                <p class="text-sm opacity-50 mt-2" :style="softGoldText">点击上方按钮添加您的第一个尊贵预算</p>
              </div>
              <div v-else class="space-y-4">
                <div
                  v-for="budget in budgets"
                  :key="budget.id"
                  class="p-5 rounded-xl transition-all duration-300"
                  :style="templateCardStyle"
                >
                  <div class="flex items-center justify-between mb-3">
                    <div class="flex items-center space-x-3">
                      <div
                        class="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-lg"
                        :style="getCategoryIconStyle('expense')"
                      >
                        {{ budget.categoryPath && budget.categoryPath.length > 0 ? getCategoryIcon(budget.categoryPath) : '💰' }}
                      </div>
                      <div>
                        <p class="font-semibold" :style="softGoldText">{{ budget.name }}</p>
                        <p class="text-xs opacity-60" :style="softGoldText">
                          {{ getPeriodName(budget.period) }}
                          <span v-if="budget.categoryPath && budget.categoryPath.length > 0">
                            · {{ getCategoryName(budget.categoryPath) }}
                          </span>
                          <span v-else>
                            · 全部支出
                          </span>
                          <span v-if="!budget.isEnabled" class="ml-2 px-2 py-0.5 rounded text-xs" :style="{ background: 'rgba(255,107,107,0.2)', color: '#FF6B6B' }">
                            已禁用
                          </span>
                        </p>
                      </div>
                    </div>
                    <div class="text-right">
                      <span
                        class="text-xs px-2 py-1 rounded-full"
                        :style="{
                          background: getBudgetStatus(budget).type === 'exceeded' ? 'rgba(255,107,107,0.2)' :
                                     getBudgetStatus(budget).type === 'warning' ? 'rgba(255,165,0,0.2)' :
                                     'rgba(76,175,80,0.2)',
                          color: getBudgetStatus(budget).color
                        }"
                      >
                        {{ getBudgetStatus(budget).text }}
                      </span>
                    </div>
                  </div>
                  
                  <div class="mb-2">
                    <div class="flex justify-between text-sm mb-1">
                      <span :style="softGoldText">
                        已使用: ¥{{ getBudgetSpent(budget).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}
                      </span>
                      <span :style="softGoldText">
                        预算: ¥{{ budget.amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}
                      </span>
                    </div>
                    <div class="h-3 rounded-full overflow-hidden" :style="{ background: 'rgba(255,215,0,0.1)' }">
                      <div
                        class="h-full rounded-full transition-all duration-500"
                        :style="{
                          width: getBudgetPercentage(budget) + '%',
                          background: getBudgetStatus(budget).type === 'exceeded' ? 
                            'linear-gradient(90deg, #FF6B6B, #FF8E8E)' :
                            getBudgetStatus(budget).type === 'warning' ?
                            'linear-gradient(90deg, #FFA500, #FFC107)' :
                            'linear-gradient(90deg, #FFD700, #FFA500)'
                        }"
                      ></div>
                    </div>
                    <p class="text-xs mt-1 text-right" :style="softGoldText">
                      {{ getBudgetPercentage(budget).toFixed(1) }}%
                    </p>
                  </div>
                  
                  <div class="flex justify-end space-x-3">
                    <button
                      @click="editBudget(budget)"
                      :style="miniGoldButtonStyle"
                      class="text-xs px-3 py-1.5 rounded-md font-medium transition-all duration-300"
                    >
                      ✏️ 编辑
                    </button>
                    <button
                      @click="deleteBudget(budget.id)"
                      class="text-xs opacity-70 hover:opacity-100 transition-opacity"
                      :style="dangerTextStyle"
                    >
                      🗑️ 删除
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <div class="absolute top-4 right-4 text-4xl opacity-20">📊</div>
          </div>
        </div>

        <div v-if="activeTab === 'categories'" class="space-y-5">
          <div :style="glassCardStyle" class="rounded-xl p-5 relative overflow-hidden">
            <div class="relative z-10">
              <div class="flex items-center justify-between mb-5">
                <div>
                  <h2 class="font-semibold text-lg" :style="goldTextGlow">🏷️ 尊贵分类管理</h2>
                  <p class="text-sm opacity-60 mt-1" :style="softGoldText">支持无限级创建个性化分类</p>
                </div>
                <button
                  @click="showAddCategoryModal = true; categoryParentId = null"
                  :style="smallLuxuryButtonStyle"
                  class="font-medium py-2 px-5 rounded-lg transition-all duration-300"
                >
                  + 添加一级分类
                </button>
              </div>
              
              <div class="mb-6">
                <h3 class="font-medium mb-3 flex items-center" :style="softGoldText">
                  <span class="w-3 h-3 rounded-full mr-2" :style="{ background: 'linear-gradient(135deg, #FF6B6B, #FF8E8E)' }"></span>
                  💸 支出分类
                </h3>
                <div class="space-y-2">
                  <template v-for="category in expenseCategories" :key="category.id">
                    <CategoryItem
                      :category="category"
                      :level="0"
                      @add-child="addChildCategory"
                      @edit="editCategory"
                      @delete="deleteCategory"
                      :style-props="{
                        goldBorderStyle,
                        softGoldText,
                        goldTextGlow,
                        dangerTextStyle,
                        miniGoldButtonStyle
                      }"
                    />
                  </template>
                </div>
              </div>

              <div>
                <h3 class="font-medium mb-3 flex items-center" :style="softGoldText">
                  <span class="w-3 h-3 rounded-full mr-2" :style="{ background: 'linear-gradient(135deg, #4CAF50, #8BC34A)' }"></span>
                  💰 收入分类
                </h3>
                <div class="space-y-2">
                  <template v-for="category in incomeCategories" :key="category.id">
                    <CategoryItem
                      :category="category"
                      :level="0"
                      @add-child="addChildCategory"
                      @edit="editCategory"
                      @delete="deleteCategory"
                      :style-props="{
                        goldBorderStyle,
                        softGoldText,
                        goldTextGlow,
                        dangerTextStyle,
                        miniGoldButtonStyle
                      }"
                    />
                  </template>
                </div>
              </div>
            </div>
          </div>

          <div :style="glassCardStyle" class="rounded-xl p-5 relative overflow-hidden">
            <div class="relative z-10">
              <div class="flex items-center justify-between mb-5">
                <div>
                  <h2 class="font-semibold text-lg" :style="goldTextGlow">💳 尊贵账户管理</h2>
                  <p class="text-sm opacity-60 mt-1" :style="softGoldText">管理您的多个资金账户</p>
                </div>
                <button
                  @click="showAddAccountModal = true"
                  :style="smallLuxuryButtonStyle"
                  class="font-medium py-2 px-5 rounded-lg transition-all duration-300"
                >
                  + 添加账户
                </button>
              </div>
              
              <div v-if="accounts.length === 0" class="p-10 text-center">
                <p class="text-5xl mb-4 opacity-30">💳</p>
                <p class="opacity-70" :style="softGoldText">暂无账户</p>
              </div>
              <div v-else class="grid grid-cols-2 gap-4">
                <div
                  v-for="account in accounts"
                  :key="account.id"
                  class="p-5 rounded-xl transition-all duration-300"
                  :style="getAccountCardStyle(account.color)"
                >
                  <div class="flex items-center justify-between">
                    <div class="flex items-center space-x-3">
                      <div
                        class="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-lg"
                        :style="getAccountIconStyle(account.color)"
                      >
                        {{ account.icon }}
                      </div>
                      <div>
                        <p class="font-semibold" :style="softGoldText">{{ account.name }}</p>
                      </div>
                    </div>
                    <div class="flex space-x-2">
                      <button
                        @click="editAccount(account)"
                        class="text-xs opacity-70 hover:opacity-100 transition-opacity"
                        :style="softGoldText"
                      >
                        编辑
                      </button>
                      <button
                        @click="deleteAccount(account.id)"
                        class="text-xs opacity-70 hover:opacity-100 transition-opacity"
                        :style="dangerTextStyle"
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

        <div v-if="activeTab === 'smart'" class="space-y-5">
          <SmartBookkeeping @transaction-added="handleSmartTransactionAdded" />
        </div>
      </main>

      <div v-if="showAddModal" class="fixed inset-0 flex items-center justify-center z-50 p-4" :style="modalBackdropStyle">
        <div :style="modalCardStyle" class="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl">
          <div class="p-5 border-b flex items-center justify-between" :style="goldBorderStyle">
            <h3 class="font-semibold text-xl" :style="goldTextGlow">{{ editingTransaction ? '✏️ 编辑尊贵记录' : '➕ 添加尊贵记录' }}</h3>
            <button @click="closeAddModal" class="text-2xl opacity-60 hover:opacity-100 transition-opacity" :style="softGoldText">&times;</button>
          </div>
          <div class="p-5 space-y-5">
            <div class="flex space-x-3">
              <button
                @click="formData.type = 'expense'"
                :style="getTypeButtonStyle(formData.type === 'expense', 'expense')"
                class="flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300"
              >
                💸 支出
              </button>
              <button
                @click="formData.type = 'income'"
                :style="getTypeButtonStyle(formData.type === 'income', 'income')"
                class="flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300"
              >
                💰 收入
              </button>
            </div>

            <div>
              <label class="block text-sm font-medium mb-2" :style="softGoldText">💵 金额</label>
              <input
                v-model.number="formData.amount"
                type="number"
                min="0"
                step="0.01"
                placeholder="请输入金额"
                :style="luxuryInputStyle"
                class="w-full p-4 rounded-xl focus:outline-none transition-all duration-300 font-medium text-lg"
              />
            </div>

            <div>
              <label class="block text-sm font-medium mb-2" :style="softGoldText">📅 日期</label>
              <input
                v-model="formData.date"
                type="date"
                :style="luxuryInputStyle"
                class="w-full p-4 rounded-xl focus:outline-none transition-all duration-300"
              />
            </div>

            <div>
              <label class="block text-sm font-medium mb-2" :style="softGoldText">🏦 账户</label>
              <select
                v-model="formData.accountId"
                :style="luxurySelectStyle"
                class="w-full p-4 rounded-xl focus:outline-none transition-all duration-300"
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
                    class="p-3 rounded-xl text-center transition-all duration-300"
                  >
                    <div class="text-2xl">{{ getCategoryIcon([category.id]) }}</div>
                    <div class="text-xs mt-1 font-medium" :style="softGoldText">{{ category.name }}</div>
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium mb-2" :style="softGoldText">📝 备注</label>
              <textarea
                v-model="formData.note"
                placeholder="可选，添加备注信息"
                rows="2"
                :style="luxuryInputStyle"
                class="w-full p-4 rounded-xl focus:outline-none transition-all duration-300 resize-none"
              ></textarea>
            </div>
          </div>
          <div class="p-5 border-t flex space-x-4" :style="goldBorderStyle">
            <button
              @click="closeAddModal"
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
              {{ editingTransaction ? '💾 保存' : '✅ 添加' }}
            </button>
          </div>
        </div>
      </div>

      <div v-if="showAddTemplateModal" class="fixed inset-0 flex items-center justify-center z-50 p-4" :style="modalBackdropStyle">
        <div :style="modalCardStyle" class="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl">
          <div class="p-5 border-b flex items-center justify-between" :style="goldBorderStyle">
            <h3 class="font-semibold text-xl" :style="goldTextGlow">{{ editingTemplate ? '✏️ 编辑尊贵模板' : '➕ 添加尊贵模板' }}</h3>
            <button @click="closeAddTemplateModal" class="text-2xl opacity-60 hover:opacity-100 transition-opacity" :style="softGoldText">&times;</button>
          </div>
          <div class="p-5 space-y-5">
            <div>
              <label class="block text-sm font-medium mb-2" :style="softGoldText">📛 模板名称</label>
              <input
                v-model="templateFormData.name"
                type="text"
                placeholder="例如：早餐、地铁"
                :style="luxuryInputStyle"
                class="w-full p-4 rounded-xl focus:outline-none transition-all duration-300"
              />
            </div>

            <div class="flex space-x-3">
              <button
                @click="templateFormData.type = 'expense'"
                :style="getTypeButtonStyle(templateFormData.type === 'expense', 'expense')"
                class="flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300"
              >
                💸 支出
              </button>
              <button
                @click="templateFormData.type = 'income'"
                :style="getTypeButtonStyle(templateFormData.type === 'income', 'income')"
                class="flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300"
              >
                💰 收入
              </button>
            </div>

            <div>
              <label class="block text-sm font-medium mb-2" :style="softGoldText">💵 默认金额</label>
              <input
                v-model.number="templateFormData.amount"
                type="number"
                min="0"
                step="0.01"
                placeholder="请输入默认金额"
                :style="luxuryInputStyle"
                class="w-full p-4 rounded-xl focus:outline-none transition-all duration-300 font-medium"
              />
            </div>

            <div>
              <label class="block text-sm font-medium mb-2" :style="softGoldText">🏦 默认账户</label>
              <select
                v-model="templateFormData.accountId"
                :style="luxurySelectStyle"
                class="w-full p-4 rounded-xl focus:outline-none transition-all duration-300"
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
                <div class="flex flex-wrap gap-2 p-3 border-b" :style="goldBorderStyle" v-if="templateSelectedCategoryPath.length > 0">
                  <button
                    v-for="(catId, index) in templateSelectedCategoryPath"
                    :key="catId"
                    @click="selectTemplateCategoryLevel(index)"
                    :style="categoryPathButtonStyle"
                    class="px-3 py-1.5 text-sm rounded-lg font-medium transition-all duration-300"
                  >
                    {{ getCategoryNameById(catId) }}
                    <span v-if="index < templateSelectedCategoryPath.length - 1" class="ml-1 opacity-60">›</span>
                  </button>
                </div>
                <div class="grid grid-cols-4 gap-2 p-3 max-h-48 overflow-y-auto">
                  <button
                    v-for="category in templateCurrentCategoryOptions"
                    :key="category.id"
                    @click="selectTemplateCategory(category)"
                    :style="getCategoryOptionStyle(isTemplateCategorySelected(category.id))"
                    class="p-3 rounded-xl text-center transition-all duration-300"
                  >
                    <div class="text-2xl">{{ getCategoryIcon([category.id]) }}</div>
                    <div class="text-xs mt-1 font-medium" :style="softGoldText">{{ category.name }}</div>
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium mb-2" :style="softGoldText">📝 备注</label>
              <textarea
                v-model="templateFormData.note"
                placeholder="可选，添加备注信息"
                rows="2"
                :style="luxuryInputStyle"
                class="w-full p-4 rounded-xl focus:outline-none transition-all duration-300 resize-none"
              ></textarea>
            </div>
          </div>
          <div class="p-5 border-t flex space-x-4" :style="goldBorderStyle">
            <button
              @click="closeAddTemplateModal"
              :style="cancelButtonStyle"
              class="flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300"
            >
              ❌ 取消
            </button>
            <button
              @click="saveTemplate"
              :disabled="!isTemplateFormValid"
              :style="getSubmitButtonStyle(isTemplateFormValid)"
              class="flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300"
            >
              {{ editingTemplate ? '💾 保存' : '✅ 添加' }}
            </button>
          </div>
        </div>
      </div>

      <div v-if="showAddCategoryModal" class="fixed inset-0 flex items-center justify-center z-50 p-4" :style="modalBackdropStyle">
        <div :style="modalCardStyle" class="w-full max-w-md rounded-2xl">
          <div class="p-5 border-b flex items-center justify-between" :style="goldBorderStyle">
            <h3 class="font-semibold text-xl" :style="goldTextGlow">{{ editingCategory ? '✏️ 编辑分类' : (categoryParentId ? '➕ 添加子分类' : '➕ 添加一级分类') }}</h3>
            <button @click="closeAddCategoryModal" class="text-2xl opacity-60 hover:opacity-100 transition-opacity" :style="softGoldText">&times;</button>
          </div>
          <div class="p-5 space-y-5">
            <div>
              <label class="block text-sm font-medium mb-2" :style="softGoldText">📛 分类名称</label>
              <input
                v-model="categoryFormData.name"
                type="text"
                placeholder="请输入分类名称"
                :style="luxuryInputStyle"
                class="w-full p-4 rounded-xl focus:outline-none transition-all duration-300"
              />
            </div>

            <div v-if="!categoryParentId && !editingCategory" class="flex space-x-3">
              <button
                @click="categoryFormData.type = 'expense'"
                :style="getTypeButtonStyle(categoryFormData.type === 'expense', 'expense')"
                class="flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300"
              >
                💸 支出分类
              </button>
              <button
                @click="categoryFormData.type = 'income'"
                :style="getTypeButtonStyle(categoryFormData.type === 'income', 'income')"
                class="flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300"
              >
                💰 收入分类
              </button>
            </div>
          </div>
          <div class="p-5 border-t flex space-x-4" :style="goldBorderStyle">
            <button
              @click="closeAddCategoryModal"
              :style="cancelButtonStyle"
              class="flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300"
            >
              ❌ 取消
            </button>
            <button
              @click="saveCategory"
              :disabled="!categoryFormData.name.trim()"
              :style="getSubmitButtonStyle(!!categoryFormData.name.trim())"
              class="flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300"
            >
              {{ editingCategory ? '💾 保存' : '✅ 添加' }}
            </button>
          </div>
        </div>
      </div>

      <div v-if="showAddAccountModal" class="fixed inset-0 flex items-center justify-center z-50 p-4" :style="modalBackdropStyle">
        <div :style="modalCardStyle" class="w-full max-w-md rounded-2xl">
          <div class="p-5 border-b flex items-center justify-between" :style="goldBorderStyle">
            <h3 class="font-semibold text-xl" :style="goldTextGlow">{{ editingAccount ? '✏️ 编辑尊贵账户' : '➕ 添加尊贵账户' }}</h3>
            <button @click="closeAddAccountModal" class="text-2xl opacity-60 hover:opacity-100 transition-opacity" :style="softGoldText">&times;</button>
          </div>
          <div class="p-5 space-y-5">
            <div>
              <label class="block text-sm font-medium mb-2" :style="softGoldText">📛 账户名称</label>
              <input
                v-model="accountFormData.name"
                type="text"
                placeholder="例如：现金、微信、银行卡"
                :style="luxuryInputStyle"
                class="w-full p-4 rounded-xl focus:outline-none transition-all duration-300"
              />
            </div>

            <div>
              <label class="block text-sm font-medium mb-3" :style="softGoldText">🎨 图标</label>
              <div class="flex flex-wrap gap-2">
                <button
                  v-for="icon in accountIcons"
                  :key="icon"
                  @click="accountFormData.icon = icon"
                  :style="getIconButtonStyle(accountFormData.icon === icon)"
                  class="w-12 h-12 rounded-xl text-2xl flex items-center justify-center transition-all duration-300"
                >
                  {{ icon }}
                </button>
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium mb-3" :style="softGoldText">🌈 颜色</label>
              <div class="flex flex-wrap gap-3">
                <button
                  v-for="color in accountColors"
                  :key="color"
                  @click="accountFormData.color = color"
                  :style="getColorButtonStyle(accountFormData.color === color, color)"
                  class="w-10 h-10 rounded-full transition-all duration-300"
                ></button>
              </div>
            </div>
          </div>
          <div class="p-5 border-t flex space-x-4" :style="goldBorderStyle">
            <button
              @click="closeAddAccountModal"
              :style="cancelButtonStyle"
              class="flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300"
            >
              ❌ 取消
            </button>
            <button
              @click="saveAccount"
              :disabled="!accountFormData.name.trim()"
              :style="getSubmitButtonStyle(!!accountFormData.name.trim())"
              class="flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300"
            >
              {{ editingAccount ? '💾 保存' : '✅ 添加' }}
            </button>
          </div>
        </div>
      </div>

      <div v-if="showChangePasswordModal" class="fixed inset-0 flex items-center justify-center z-50 p-4" :style="modalBackdropStyle">
        <div :style="modalCardStyle" class="w-full max-w-md rounded-2xl">
          <div class="p-5 border-b flex items-center justify-between" :style="goldBorderStyle">
            <h3 class="font-semibold text-xl" :style="goldTextGlow">🔑 修改密码</h3>
            <button @click="closeChangePasswordModal" class="text-2xl opacity-60 hover:opacity-100 transition-opacity" :style="softGoldText">&times;</button>
          </div>
          <div class="p-5 space-y-4">
            <div>
              <label class="block text-sm font-medium mb-2" :style="softGoldText">原密码</label>
              <input
                v-model="changePasswordForm.oldPassword"
                type="password"
                placeholder="请输入原密码"
                :style="luxuryInputStyle"
                class="w-full p-4 rounded-xl focus:outline-none transition-all duration-300"
              />
            </div>
            <div>
              <label class="block text-sm font-medium mb-2" :style="softGoldText">新密码（最多8位）</label>
              <input
                v-model="changePasswordForm.newPassword"
                type="password"
                placeholder="请输入新密码"
                :style="luxuryInputStyle"
                class="w-full p-4 rounded-xl focus:outline-none transition-all duration-300"
                maxlength="8"
              />
            </div>
            <div>
              <label class="block text-sm font-medium mb-2" :style="softGoldText">确认新密码</label>
              <input
                v-model="changePasswordForm.confirmPassword"
                type="password"
                placeholder="请再次输入新密码"
                :style="luxuryInputStyle"
                class="w-full p-4 rounded-xl focus:outline-none transition-all duration-300"
                maxlength="8"
              />
            </div>
            <div v-if="changePasswordError" class="text-center py-2 rounded-lg" :style="errorBoxStyle">
              <p class="text-sm">{{ changePasswordError }}</p>
            </div>
          </div>
          <div class="p-5 border-t flex space-x-4" :style="goldBorderStyle">
            <button
              @click="closeChangePasswordModal"
              :style="cancelButtonStyle"
              class="flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300"
            >
              ❌ 取消
            </button>
            <button
              @click="handleChangePassword"
              :style="luxuryButtonStyle"
              class="flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300"
            >
              💾 确认修改
            </button>
          </div>
        </div>
      </div>

      <div v-if="showCreateFamilyModal" class="fixed inset-0 flex items-center justify-center z-50 p-4" :style="modalBackdropStyle">
        <div :style="modalCardStyle" class="w-full max-w-md rounded-2xl">
          <div class="p-5 border-b flex items-center justify-between" :style="goldBorderStyle">
            <h3 class="font-semibold text-xl" :style="goldTextGlow">🏠 创建家庭</h3>
            <button @click="showCreateFamilyModal = false" class="text-2xl opacity-60 hover:opacity-100 transition-opacity" :style="softGoldText">&times;</button>
          </div>
          <div class="p-5 space-y-5">
            <div>
              <label class="block text-sm font-medium mb-2" :style="softGoldText">👨‍👩‍👦 家庭名称</label>
              <input
                v-model="familyForm.name"
                type="text"
                placeholder="例如：幸福之家"
                :style="luxuryInputStyle"
                class="w-full p-4 rounded-xl focus:outline-none transition-all duration-300"
              />
            </div>
          </div>
          <div class="p-5 border-t flex space-x-4" :style="goldBorderStyle">
            <button
              @click="showCreateFamilyModal = false; familyForm = { name: '' }"
              :style="cancelButtonStyle"
              class="flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300"
            >
              ❌ 取消
            </button>
            <button
              @click="handleCreateFamily"
              :disabled="!familyForm.name.trim()"
              :style="getSubmitButtonStyle(!!familyForm.name.trim())"
              class="flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300"
            >
              ✨ 创建家庭
            </button>
          </div>
        </div>
      </div>

      <div v-if="showJoinFamilyModal" class="fixed inset-0 flex items-center justify-center z-50 p-4" :style="modalBackdropStyle">
        <div :style="modalCardStyle" class="w-full max-w-md rounded-2xl">
          <div class="p-5 border-b flex items-center justify-between" :style="goldBorderStyle">
            <h3 class="font-semibold text-xl" :style="goldTextGlow">✉️ 加入家庭</h3>
            <button @click="showJoinFamilyModal = false" class="text-2xl opacity-60 hover:opacity-100 transition-opacity" :style="softGoldText">&times;</button>
          </div>
          <div class="p-5 space-y-5">
            <div>
              <label class="block text-sm font-medium mb-2" :style="softGoldText">🔑 邀请码</label>
              <input
                v-model="joinInviteCode"
                type="text"
                placeholder="请输入6位邀请码"
                :style="luxuryInputStyle"
                class="w-full p-4 rounded-xl focus:outline-none transition-all duration-300 text-center tracking-widest text-2xl font-bold"
                maxlength="6"
              />
            </div>
            <p class="text-sm opacity-60 text-center" :style="softGoldText">
              请向家庭户主索要邀请码
            </p>
          </div>
          <div class="p-5 border-t flex space-x-4" :style="goldBorderStyle">
            <button
              @click="showJoinFamilyModal = false; joinInviteCode = ''"
              :style="cancelButtonStyle"
              class="flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300"
            >
              ❌ 取消
            </button>
            <button
              @click="handleJoinFamily"
              :disabled="!joinInviteCode.trim()"
              :style="getSubmitButtonStyle(!!joinInviteCode.trim())"
              class="flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300"
            >
              ✨ 加入家庭
            </button>
          </div>
        </div>
      </div>

      <div v-if="showInviteModal" class="fixed inset-0 flex items-center justify-center z-50 p-4" :style="modalBackdropStyle">
        <div :style="modalCardStyle" class="w-full max-w-md rounded-2xl">
          <div class="p-5 border-b flex items-center justify-between" :style="goldBorderStyle">
            <h3 class="font-semibold text-xl" :style="goldTextGlow">✉️ 邀请码</h3>
            <button @click="showInviteModal = false" class="text-2xl opacity-60 hover:opacity-100 transition-opacity" :style="softGoldText">&times;</button>
          </div>
          <div class="p-5 space-y-5">
            <div class="text-center">
              <p class="text-sm opacity-60 mb-3" :style="softGoldText">
                以下邀请码可用于邀请家庭成员加入您的家庭
              </p>
              <div 
                class="p-6 rounded-xl text-center"
                :style="{ background: 'rgba(255, 215, 0, 0.1)', border: '2px dashed rgba(255, 215, 0, 0.3)' }"
              >
                <span class="text-4xl font-bold tracking-widest" :style="goldTextGlow">
                  {{ currentInviteCode || '生成中...' }}
                </span>
              </div>
              <p class="text-xs opacity-50 mt-3" :style="softGoldText">
                邀请码有效期：24小时
              </p>
            </div>
          </div>
          <div class="p-5 border-t flex space-x-4" :style="goldBorderStyle">
            <button
              @click="handleGenerateInviteCode"
              :style="miniGoldButtonStyle"
              class="flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300"
            >
              🔄 重新生成
            </button>
            <button
              @click="showInviteModal = false"
              :style="luxuryButtonStyle"
              class="flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300"
            >
              完成
            </button>
          </div>
        </div>
      </div>

      <div v-if="showUserSettingsModal" class="fixed inset-0 flex items-center justify-center z-50 p-4" :style="modalBackdropStyle">
        <div :style="modalCardStyle" class="w-full max-w-md rounded-2xl">
          <div class="p-5 border-b flex items-center justify-between" :style="goldBorderStyle">
            <h3 class="font-semibold text-xl" :style="goldTextGlow">⚙️ 用户设置</h3>
            <button @click="showUserSettingsModal = false" class="text-2xl opacity-60 hover:opacity-100 transition-opacity" :style="softGoldText">&times;</button>
          </div>
          <div class="p-5 space-y-5">
            <div>
              <label class="block text-sm font-medium mb-2" :style="softGoldText">👤 用户名</label>
              <input
                :value="currentUser?.username"
                type="text"
                disabled
                :style="{ ...luxuryInputStyle, opacity: 0.5 }"
                class="w-full p-4 rounded-xl focus:outline-none transition-all duration-300"
              />
              <p class="text-xs opacity-50 mt-1" :style="softGoldText">用户名不可修改</p>
            </div>
            <div>
              <label class="block text-sm font-medium mb-2" :style="softGoldText">📛 显示名称</label>
              <input
                v-model="userSettingsForm.displayName"
                type="text"
                placeholder="例如：爸爸、妈妈、儿子"
                :style="luxuryInputStyle"
                class="w-full p-4 rounded-xl focus:outline-none transition-all duration-300"
              />
            </div>
            <div v-if="currentUser?.familyId" class="p-4 rounded-xl" :style="templateCardStyle">
              <p class="text-sm font-medium mb-1" :style="softGoldText">家庭信息</p>
              <p class="text-xs opacity-60" :style="softGoldText">
                角色：{{ currentUser.familyRole === 'owner' ? '👑 户主' : '👤 成员' }}
              </p>
            </div>
          </div>
          <div class="p-5 border-t flex space-x-4" :style="goldBorderStyle">
            <button
              @click="showUserSettingsModal = false"
              :style="cancelButtonStyle"
              class="flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300"
            >
              ❌ 取消
            </button>
            <button
              @click="saveUserSettings"
              :disabled="!userSettingsForm.displayName.trim()"
              :style="getSubmitButtonStyle(!!userSettingsForm.displayName.trim())"
              class="flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300"
            >
              💾 保存
            </button>
          </div>
        </div>
      </div>

      <div v-if="showAddBudgetModal" class="fixed inset-0 flex items-center justify-center z-50 p-4" :style="modalBackdropStyle">
        <div :style="modalCardStyle" class="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl">
          <div class="p-5 border-b flex items-center justify-between" :style="goldBorderStyle">
            <h3 class="font-semibold text-xl" :style="goldTextGlow">{{ editingBudget ? '✏️ 编辑尊贵预算' : '➕ 添加尊贵预算' }}</h3>
            <button @click="closeAddBudgetModal" class="text-2xl opacity-60 hover:opacity-100 transition-opacity" :style="softGoldText">&times;</button>
          </div>
          <div class="p-5 space-y-5">
            <div>
              <label class="block text-sm font-medium mb-2" :style="softGoldText">📛 预算名称</label>
              <input
                v-model="budgetFormData.name"
                type="text"
                placeholder="例如：月度生活费、餐饮预算"
                :style="luxuryInputStyle"
                class="w-full p-4 rounded-xl focus:outline-none transition-all duration-300"
              />
            </div>

            <div>
              <label class="block text-sm font-medium mb-2" :style="softGoldText">💵 预算金额</label>
              <input
                v-model.number="budgetFormData.amount"
                type="number"
                min="0"
                step="0.01"
                placeholder="请输入预算金额"
                :style="luxuryInputStyle"
                class="w-full p-4 rounded-xl focus:outline-none transition-all duration-300 font-medium text-lg"
              />
            </div>

            <div>
              <label class="block text-sm font-medium mb-2" :style="softGoldText">📅 周期类型</label>
              <select
                v-model="budgetFormData.period"
                :style="luxurySelectStyle"
                class="w-full p-4 rounded-xl focus:outline-none transition-all duration-300"
              >
                <option value="day">每日</option>
                <option value="week">每周</option>
                <option value="month">每月</option>
                <option value="year">每年</option>
                <option value="custom">自定义周期</option>
              </select>
            </div>

            <div v-if="budgetFormData.period === 'custom'" class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium mb-2" :style="softGoldText">开始日期</label>
                <input
                  v-model="budgetFormData.customStartDate"
                  type="date"
                  :style="luxuryInputStyle"
                  class="w-full p-4 rounded-xl focus:outline-none transition-all duration-300"
                />
              </div>
              <div>
                <label class="block text-sm font-medium mb-2" :style="softGoldText">结束日期</label>
                <input
                  v-model="budgetFormData.customEndDate"
                  type="date"
                  :style="luxuryInputStyle"
                  class="w-full p-4 rounded-xl focus:outline-none transition-all duration-300"
                />
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium mb-2" :style="softGoldText">🏷️ 适用分类（可选）</label>
              <p class="text-xs opacity-50 mb-2" :style="softGoldText">不选择则适用于所有支出</p>
              <div :style="luxuryInputStyle" class="rounded-xl overflow-hidden">
                <div class="flex flex-wrap gap-2 p-3 border-b" :style="goldBorderStyle" v-if="budgetSelectedCategoryPath.length > 0">
                  <button
                    v-for="(catId, index) in budgetSelectedCategoryPath"
                    :key="catId"
                    @click="selectBudgetCategoryLevel(index)"
                    :style="categoryPathButtonStyle"
                    class="px-3 py-1.5 text-sm rounded-lg font-medium transition-all duration-300"
                  >
                    {{ getCategoryNameById(catId) }}
                    <span v-if="index < budgetSelectedCategoryPath.length - 1" class="ml-1 opacity-60">›</span>
                  </button>
                  <button
                    @click="budgetSelectedCategoryPath = []; budgetFormData.categoryPath = []"
                    class="px-3 py-1.5 text-sm rounded-lg font-medium transition-all duration-300"
                    :style="cancelButtonStyle"
                  >
                    清除
                  </button>
                </div>
                <div class="grid grid-cols-4 gap-2 p-3 max-h-48 overflow-y-auto">
                  <button
                    v-for="category in budgetCurrentCategoryOptions"
                    :key="category.id"
                    @click="selectBudgetCategory(category)"
                    :style="getCategoryOptionStyle(isBudgetCategorySelected(category.id))"
                    class="p-3 rounded-xl text-center transition-all duration-300"
                  >
                    <div class="text-2xl">{{ getCategoryIcon([category.id]) }}</div>
                    <div class="text-xs mt-1 font-medium" :style="softGoldText">{{ category.name }}</div>
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium mb-2" :style="softGoldText">⚠️ 预警阈值</label>
              <p class="text-xs opacity-50 mb-2" :style="softGoldText">当支出达到预算的该百分比时触发预警</p>
              <input
                v-model.number="budgetFormData.alertThreshold"
                type="number"
                min="1"
                max="99"
                placeholder="80"
                :style="luxuryInputStyle"
                class="w-full p-4 rounded-xl focus:outline-none transition-all duration-300"
              />
              <p class="text-xs opacity-40 mt-1" :style="softGoldText">
                建议值：80%（即支出达到预算的80%时预警）
              </p>
            </div>

            <div class="flex items-center space-x-3">
              <input
                type="checkbox"
                v-model="budgetFormData.isEnabled"
                id="budgetEnabled"
                class="w-5 h-5 rounded"
              />
              <label for="budgetEnabled" class="text-sm font-medium" :style="softGoldText">
                启用该预算
              </label>
            </div>
          </div>
          <div class="p-5 border-t flex space-x-4" :style="goldBorderStyle">
            <button
              @click="closeAddBudgetModal"
              :style="cancelButtonStyle"
              class="flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300"
            >
              ❌ 取消
            </button>
            <button
              @click="saveBudget"
              :disabled="!isBudgetFormValid"
              :style="getSubmitButtonStyle(isBudgetFormValid)"
              class="flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300"
            >
              {{ editingBudget ? '💾 保存' : '✅ 添加' }}
            </button>
          </div>
        </div>
      </div>

      <div v-if="showBudgetAlertModal" class="fixed inset-0 flex items-center justify-center z-50 p-4" :style="modalBackdropStyle">
        <div :style="modalCardStyle" class="w-full max-w-md rounded-2xl">
          <div class="p-5 border-b flex items-center justify-between" :style="goldBorderStyle">
            <h3 class="font-semibold text-xl" :style="goldTextGlow">
              {{ budgetAlerts.some(a => a.type === 'exceeded') ? '🚨 预算已超出' : '⚠️ 预算预警' }}
            </h3>
            <button @click="showBudgetAlertModal = false; budgetAlerts = []" class="text-2xl opacity-60 hover:opacity-100 transition-opacity" :style="softGoldText">&times;</button>
          </div>
          <div class="p-5 space-y-4">
            <p class="text-sm opacity-70" :style="softGoldText">
              以下预算需要您的关注：
            </p>
            <div class="space-y-3">
              <div
                v-for="(alert, index) in budgetAlerts"
                :key="index"
                class="p-4 rounded-xl"
                :style="{
                  background: alert.type === 'exceeded' ? 'rgba(255,107,107,0.1)' : 'rgba(255,165,0,0.1)',
                  border: alert.type === 'exceeded' ? '1px solid rgba(255,107,107,0.3)' : '1px solid rgba(255,165,0,0.3)'
                }"
              >
                <div class="flex items-center space-x-2 mb-2">
                  <span class="text-xl">{{ alert.type === 'exceeded' ? '🚨' : '⚠️' }}</span>
                  <span class="font-semibold" :style="alert.type === 'exceeded' ? dangerTextStyle : softGoldText">
                    {{ alert.budgetName }}
                  </span>
                </div>
                <p class="text-sm opacity-80" :style="softGoldText">{{ alert.message }}</p>
                <div class="mt-2 flex items-center justify-between text-xs">
                  <span :style="softGoldText">
                    已使用: ¥{{ alert.spent.toFixed(2) }} / ¥{{ alert.budget.toFixed(2) }}
                  </span>
                  <span
                    class="font-bold"
                    :style="{
                      color: alert.type === 'exceeded' ? '#FF6B6B' : '#FFA500'
                    }"
                  >
                    {{ alert.percentage.toFixed(0) }}%
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div class="p-5 border-t" :style="goldBorderStyle">
            <button
              @click="showBudgetAlertModal = false; budgetAlerts = []; activeTab = 'budget'"
              :style="luxuryButtonStyle"
              class="w-full py-3 px-4 rounded-xl font-semibold transition-all duration-300"
            >
              📊 查看预算详情
            </button>
          </div>
        </div>
      </div>

      <Transition name="fade">
        <div v-if="showToast" class="fixed top-24 left-1/2 transform -translate-x-1/2 z-50">
          <div :style="toastStyle" class="px-8 py-4 rounded-xl shadow-2xl font-semibold">
            ✨ {{ toastMessage }}
          </div>
        </div>
      </Transition>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import {
  initDatabase,
  login,
  loginUser,
  logout,
  changePassword,
  isLoggedIn as checkIsLoggedIn,
  getVipStatus,
  getCurrentUser,
  getTransactions,
  getFamilyTransactions,
  addTransaction,
  updateTransaction,
  deleteTransaction as deleteTransactionFromStorage,
  getAccounts,
  getFamilyAccounts,
  addAccount,
  updateAccount,
  deleteAccount as deleteAccountFromStorage,
  getCategories,
  getFamilyCategories,
  addCategory,
  updateCategory,
  deleteCategory as deleteCategoryFromStorage,
  getTemplates,
  getFamilyTemplates,
  addTemplate,
  updateTemplate,
  deleteTemplate as deleteTemplateFromStorage,
  useTemplate,
  createFamily,
  generateInviteCode,
  joinFamily,
  getFamilyMembers,
  updateUserDisplayName,
  getBudgets,
  getFamilyBudgets,
  addBudget,
  updateBudget,
  deleteBudget as deleteBudgetFromStorage,
  getPeriodDateRange,
  calculateBudgetSpent,
  checkAllBudgets
} from './utils/database'
import CategoryItem from './components/CategoryItem.vue'
import Login from './components/Login.vue'
import Stats from './components/Stats.vue'
import SmartBookkeeping from './components/SmartBookkeeping.vue'

const isLoggedIn = ref(false)
const currentUser = ref(null)

const tabs = [
  { id: 'transactions', name: '📜 流水' },
  { id: 'smart', name: '🤖 智能' },
  { id: 'stats', name: '📊 统计' },
  { id: 'budget', name: '💰 预算' },
  { id: 'family', name: '👨‍👩‍👦 家庭' },
  { id: 'quick', name: '⚡ 快速' },
  { id: 'templates', name: '📋 模板' },
  { id: 'categories', name: '🏷️ 分类' }
]

const statsRef = ref(null)
const activeTab = ref('transactions')

const transactions = ref([])
const accounts = ref([])
const categories = ref([])
const templates = ref([])
const budgets = ref([])

const familyMembers = ref([])
const viewMemberFilter = ref(null)
const currentInviteCode = ref('')

const showFamilyModal = ref(false)
const showCreateFamilyModal = ref(false)
const showJoinFamilyModal = ref(false)
const showInviteModal = ref(false)

const familyForm = ref({
  name: ''
})

const joinInviteCode = ref('')

const showUserSettingsModal = ref(false)
const userSettingsForm = ref({
  displayName: ''
})

const showAddModal = ref(false)
const showAddTemplateModal = ref(false)
const showAddCategoryModal = ref(false)
const showAddAccountModal = ref(false)
const showChangePasswordModal = ref(false)
const showAddBudgetModal = ref(false)
const showBudgetAlertModal = ref(false)

const editingTransaction = ref(null)
const editingTemplate = ref(null)
const editingCategory = ref(null)
const editingAccount = ref(null)
const editingBudget = ref(null)

const budgetAlerts = ref([])

const showToast = ref(false)
const toastMessage = ref('')

const selectedCategoryPath = ref([])
const templateSelectedCategoryPath = ref([])
const categoryParentId = ref(null)

const changePasswordForm = ref({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})
const changePasswordError = ref('')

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
  color: '#FFD700'
})

const budgetFormData = ref({
  name: '',
  amount: 0,
  period: 'month',
  categoryPath: [],
  customStartDate: '',
  customEndDate: '',
  alertThreshold: 80,
  isEnabled: true
})

const budgetSelectedCategoryPath = ref([])

const accountIcons = ['💎', '👑', '💰', '💳', '🏦', '💵', '💬', '📱', '🎁', '🛍️']
const accountColors = [
  '#FFD700', '#FFA500', '#FF6B6B', '#C9A227', 
  '#B8860B', '#8B4513', '#2F4F4F', '#4169E1',
  '#9932CC', '#FF1493', '#00CED1', '#32CD32'
]

const globalBackground = {
  background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f0f23 100%)',
  minHeight: '100vh'
}

const luxuryHeaderStyle = {
  background: 'linear-gradient(135deg, #2d1810 0%, #4a2c1a 30%, #6b4423 50%, #8b5a2b 70%, #a67c52 100%)',
  padding: '2rem 1rem',
  position: 'relative',
  overflow: 'hidden',
  borderBottom: '1px solid rgba(255, 215, 0, 0.3)',
  boxShadow: '0 4px 30px rgba(255, 215, 0, 0.1), inset 0 -2px 20px rgba(0,0,0,0.3)'
}

const vipBadgeStyle = {
  background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)',
  color: '#1a1a2e',
  border: '1px solid rgba(255, 255, 255, 0.3)',
  boxShadow: '0 2px 10px rgba(255, 215, 0, 0.4)'
}

const goldTextGlow = {
  color: '#FFD700',
  textShadow: '0 0 10px rgba(255, 215, 0, 0.5), 0 0 20px rgba(255, 215, 0, 0.3), 0 0 30px rgba(255, 215, 0, 0.1)'
}

const softGoldText = {
  color: '#E8D5B7'
}

const luxuryNavStyle = {
  background: 'linear-gradient(180deg, #1a1a2e 0%, #16213e 100%)',
  borderBottom: '1px solid rgba(255, 215, 0, 0.2)',
  boxShadow: '0 2px 20px rgba(0,0,0,0.3)'
}

const glassCardStyle = {
  background: 'rgba(26, 26, 46, 0.8)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  border: '1px solid rgba(255, 215, 0, 0.2)',
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 215, 0, 0.1)'
}

const goldBorderStyle = {
  borderColor: 'rgba(255, 215, 0, 0.15)'
}

const goldDivideStyle = {
  borderColor: 'rgba(255, 215, 0, 0.1)'
}

const luxuryButtonStyle = {
  background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 50%, #FF8C00 100%)',
  color: '#1a1a2e',
  border: '1px solid rgba(255, 255, 255, 0.2)',
  boxShadow: '0 4px 20px rgba(255, 215, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.3)'
}

const smallLuxuryButtonStyle = {
  background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)',
  color: '#1a1a2e',
  border: '1px solid rgba(255, 215, 0, 0.3)',
  boxShadow: '0 2px 10px rgba(255, 215, 0, 0.3)'
}

const miniGoldButtonStyle = {
  background: 'linear-gradient(135deg, rgba(255, 215, 0, 0.2) 0%, rgba(255, 165, 0, 0.2) 100%)',
  color: '#FFD700',
  border: '1px solid rgba(255, 215, 0, 0.3)'
}

const transactionHoverStyle = {
  background: 'rgba(255, 215, 0, 0.02)'
}

const templateCardStyle = {
  background: 'rgba(255, 215, 0, 0.03)',
  border: '1px solid rgba(255, 215, 0, 0.1)',
  boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.05)'
}

const dangerTextStyle = {
  color: '#FF6B6B'
}

const expenseGlowText = {
  color: '#FF6B6B',
  textShadow: '0 0 10px rgba(255, 107, 107, 0.5)'
}

const incomeGlowText = {
  color: '#4CAF50',
  textShadow: '0 0 10px rgba(76, 175, 80, 0.5)'
}

const modalBackdropStyle = {
  background: 'rgba(0, 0, 0, 0.7)',
  backdropFilter: 'blur(5px)',
  WebkitBackdropFilter: 'blur(5px)'
}

const modalCardStyle = {
  background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
  border: '1px solid rgba(255, 215, 0, 0.3)',
  boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5), 0 0 40px rgba(255, 215, 0, 0.1)'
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

const categoryPathButtonStyle = {
  background: 'rgba(255, 215, 0, 0.1)',
  color: '#FFD700',
  border: '1px solid rgba(255, 215, 0, 0.3)'
}

const cancelButtonStyle = {
  background: 'rgba(255, 255, 255, 0.05)',
  color: '#E8D5B7',
  border: '1px solid rgba(255, 255, 255, 0.1)'
}

const toastStyle = {
  background: 'linear-gradient(135deg, rgba(255, 215, 0, 0.9) 0%, rgba(255, 165, 0, 0.9) 100%)',
  color: '#1a1a2e',
  boxShadow: '0 4px 30px rgba(255, 215, 0, 0.5)'
}

const errorBoxStyle = {
  background: 'rgba(255, 107, 107, 0.1)',
  color: '#FF6B6B',
  border: '1px solid rgba(255, 107, 107, 0.3)'
}

function getTabStyle(isActive) {
  if (isActive) {
    return {
      color: '#FFD700',
      background: 'rgba(255, 215, 0, 0.05)',
      textShadow: '0 0 10px rgba(255, 215, 0, 0.3)'
    }
  }
  return {
    color: 'rgba(232, 213, 183, 0.6)',
    background: 'transparent'
  }
}

function getCategoryIconStyle(type) {
  if (type === 'expense') {
    return {
      background: 'linear-gradient(135deg, rgba(255, 107, 107, 0.2) 0%, rgba(255, 107, 107, 0.1) 100%)',
      border: '1px solid rgba(255, 107, 107, 0.3)',
      boxShadow: '0 2px 10px rgba(255, 107, 107, 0.2)'
    }
  }
  return {
    background: 'linear-gradient(135deg, rgba(76, 175, 80, 0.2) 0%, rgba(76, 175, 80, 0.1) 100%)',
    border: '1px solid rgba(76, 175, 80, 0.3)',
    boxShadow: '0 2px 10px rgba(76, 175, 80, 0.2)'
  }
}

function getAmountStyle(type) {
  if (type === 'expense') {
    return {
      color: '#FF6B6B',
      textShadow: '0 0 8px rgba(255, 107, 107, 0.4)'
    }
  }
  return {
    color: '#4CAF50',
    textShadow: '0 0 8px rgba(76, 175, 80, 0.4)'
  }
}

function getQuickTemplateStyle(type) {
  if (type === 'expense') {
    return {
      background: 'rgba(255, 107, 107, 0.05)',
      border: '1px solid rgba(255, 107, 107, 0.2)',
      boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.05)'
    }
  }
  return {
    background: 'rgba(76, 175, 80, 0.05)',
    border: '1px solid rgba(76, 175, 80, 0.2)',
    boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.05)'
  }
}

function getAccountCardStyle(color) {
  return {
    background: `linear-gradient(135deg, ${color}15 0%, ${color}08 100%)`,
    border: `1px solid ${color}30`,
    boxShadow: `inset 0 1px 0 ${color}15`
  }
}

function getAccountIconStyle(color) {
  return {
    background: `linear-gradient(135deg, ${color}30 0%, ${color}15 100%)`,
    border: `1px solid ${color}50`,
    boxShadow: `0 2px 10px ${color}20`
  }
}

function getTypeButtonStyle(isActive, type) {
  if (isActive) {
    if (type === 'expense') {
      return {
        background: 'linear-gradient(135deg, #FF6B6B 0%, #FF8E8E 100%)',
        color: 'white',
        boxShadow: '0 4px 20px rgba(255, 107, 107, 0.4)',
        border: '1px solid rgba(255, 255, 255, 0.2)'
      }
    }
    return {
      background: 'linear-gradient(135deg, #4CAF50 0%, #8BC34A 100%)',
      color: 'white',
      boxShadow: '0 4px 20px rgba(76, 175, 80, 0.4)',
      border: '1px solid rgba(255, 255, 255, 0.2)'
    }
  }
  return {
    background: 'rgba(255, 255, 255, 0.05)',
    color: 'rgba(232, 213, 183, 0.7)',
    border: '1px solid rgba(255, 255, 255, 0.1)'
  }
}

function getCategoryOptionStyle(isSelected) {
  if (isSelected) {
    return {
      background: 'linear-gradient(135deg, rgba(255, 215, 0, 0.3) 0%, rgba(255, 215, 0, 0.15) 100%)',
      border: '1px solid rgba(255, 215, 0, 0.5)',
      boxShadow: '0 0 15px rgba(255, 215, 0, 0.3)'
    }
  }
  return {
    background: 'rgba(255, 255, 255, 0.03)',
    border: '1px solid rgba(255, 215, 0, 0.1)'
  }
}

function getSubmitButtonStyle(isEnabled) {
  if (isEnabled) {
    return {
      background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)',
      color: '#1a1a2e',
      boxShadow: '0 4px 20px rgba(255, 215, 0, 0.4)',
      border: '1px solid rgba(255, 255, 255, 0.2)',
      cursor: 'pointer'
    }
  }
  return {
    background: 'rgba(255, 255, 255, 0.1)',
    color: 'rgba(232, 213, 183, 0.4)',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    cursor: 'not-allowed'
  }
}

function getIconButtonStyle(isSelected) {
  if (isSelected) {
    return {
      background: 'linear-gradient(135deg, rgba(255, 215, 0, 0.3) 0%, rgba(255, 215, 0, 0.15) 100%)',
      border: '2px solid rgba(255, 215, 0, 0.6)',
      boxShadow: '0 0 15px rgba(255, 215, 0, 0.3)',
      transform: 'scale(1.1)'
    }
  }
  return {
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 215, 0, 0.15)'
  }
}

function getColorButtonStyle(isSelected, color) {
  if (isSelected) {
    return {
      background: color,
      boxShadow: `0 0 0 3px rgba(255, 215, 0, 0.3), 0 0 15px ${color}80`,
      transform: 'scale(1.15)',
      border: '2px solid rgba(255, 255, 255, 0.5)'
    }
  }
  return {
    background: color,
    boxShadow: 'none',
    opacity: 0.7
  }
}

const expenseCategories = computed(() => {
  return categories.value.filter(cat => cat.type === 'expense')
})

const incomeCategories = computed(() => {
  return categories.value.filter(cat => cat.type === 'income')
})

const totalAssets = computed(() => {
  return monthlyIncome.value - monthlyExpense.value + 9999999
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

const budgetCurrentCategoryOptions = computed(() => {
  if (budgetSelectedCategoryPath.value.length === 0) {
    return expenseCategories.value
  }
  
  const lastCatId = budgetSelectedCategoryPath.value[budgetSelectedCategoryPath.value.length - 1]
  const category = findCategoryInTree(categories.value, lastCatId)
  return category?.children || []
})

const isBudgetFormValid = computed(() => {
  return budgetFormData.value.name.trim() && 
         budgetFormData.value.amount > 0
})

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
    selectedCategoryPath.value = [...selectedCategoryPath.value.slice(0, currentLevel), category.id]
    formData.value.categoryPath = [...selectedCategoryPath.value]
  } else {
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

function selectBudgetCategory(category) {
  const currentLevel = budgetSelectedCategoryPath.value.length
  
  if (category.children && category.children.length > 0) {
    budgetSelectedCategoryPath.value = [...budgetSelectedCategoryPath.value.slice(0, currentLevel), category.id]
    budgetFormData.value.categoryPath = [...budgetSelectedCategoryPath.value]
  } else {
    budgetSelectedCategoryPath.value = [...budgetSelectedCategoryPath.value.slice(0, currentLevel), category.id]
    budgetFormData.value.categoryPath = [...budgetSelectedCategoryPath.value]
  }
}

function selectBudgetCategoryLevel(level) {
  budgetSelectedCategoryPath.value = budgetSelectedCategoryPath.value.slice(0, level + 1)
  budgetFormData.value.categoryPath = [...budgetSelectedCategoryPath.value]
}

function isBudgetCategorySelected(categoryId) {
  return budgetSelectedCategoryPath.value.includes(categoryId)
}

async function handleLoginSuccess() {
  isLoggedIn.value = true
  currentUser.value = getCurrentUser()
  await loadData()
  if (currentUser.value && currentUser.value.familyId) {
    familyMembers.value = getFamilyMembers(currentUser.value.familyId)
  }
}

function handleLogout() {
  logout()
  isLoggedIn.value = false
  currentUser.value = null
  familyMembers.value = []
  viewMemberFilter.value = null
}

function handleCreateFamily() {
  if (!familyForm.value.name.trim()) {
    showToastMessage('请输入家庭名称')
    return
  }
  
  const result = createFamily(familyForm.value.name, currentUser.value.id)
  if (result.success) {
    showToastMessage('家庭创建成功！')
    currentUser.value = getCurrentUser()
    familyMembers.value = getFamilyMembers(currentUser.value.familyId)
    showCreateFamilyModal.value = false
    familyForm.value = { name: '' }
  } else {
    showToastMessage(result.message)
  }
}

function handleJoinFamily() {
  if (!joinInviteCode.value.trim()) {
    showToastMessage('请输入邀请码')
    return
  }
  
  const result = joinFamily(joinInviteCode.value.trim(), currentUser.value.id)
  if (result.success) {
    showToastMessage('成功加入家庭！')
    currentUser.value = getCurrentUser()
    familyMembers.value = getFamilyMembers(currentUser.value.familyId)
    loadTransactions()
    showJoinFamilyModal.value = false
    joinInviteCode.value = ''
  } else {
    showToastMessage(result.message)
  }
}

function handleGenerateInviteCode() {
  if (!currentUser.value || !currentUser.value.familyId) {
    showToastMessage('您还没有加入家庭')
    return
  }
  
  const result = generateInviteCode(currentUser.value.familyId)
  if (result.success) {
    currentInviteCode.value = result.code
  } else {
    showToastMessage('生成邀请码失败')
  }
}

function openUserSettings() {
  if (currentUser.value) {
    userSettingsForm.value.displayName = currentUser.value.displayName
    showUserSettingsModal.value = true
  }
}

function saveUserSettings() {
  if (!userSettingsForm.value.displayName.trim()) {
    showToastMessage('请输入显示名称')
    return
  }
  
  const result = updateUserDisplayName(currentUser.value.id, userSettingsForm.value.displayName.trim())
  if (result.success) {
    showToastMessage('设置已保存')
    currentUser.value = getCurrentUser()
    if (currentUser.value.familyId) {
      familyMembers.value = getFamilyMembers(currentUser.value.familyId)
    }
    showUserSettingsModal.value = false
  } else {
    showToastMessage(result.message)
  }
}

function filterByMember(member) {
  if (viewMemberFilter.value === member.userId) {
    viewMemberFilter.value = null
  } else {
    viewMemberFilter.value = member.userId
  }
  loadTransactions()
  activeTab.value = 'transactions'
}

function getMemberDisplayName(userId) {
  const member = familyMembers.value.find(m => m.userId === userId)
  return member ? member.displayName : '未知'
}

function isFamilyOwner() {
  return currentUser.value?.familyRole === 'owner'
}

function handleChangePassword() {
  if (!changePasswordForm.value.oldPassword) {
    changePasswordError.value = '请输入原密码'
    return
  }
  if (!changePasswordForm.value.newPassword || changePasswordForm.value.newPassword.length < 4) {
    changePasswordError.value = '新密码至少4位'
    return
  }
  if (changePasswordForm.value.newPassword.length > 8) {
    changePasswordError.value = '新密码最多8位'
    return
  }
  if (changePasswordForm.value.newPassword !== changePasswordForm.value.confirmPassword) {
    changePasswordError.value = '两次输入的新密码不一致'
    return
  }

  const result = changePassword(changePasswordForm.value.oldPassword, changePasswordForm.value.newPassword)
  
  if (result.success) {
    changePasswordError.value = ''
    showChangePasswordModal.value = false
    changePasswordForm.value = {
      oldPassword: '',
      newPassword: '',
      confirmPassword: ''
    }
    showToastMessage('密码修改成功！')
  } else {
    changePasswordError.value = result.message
  }
}

function closeChangePasswordModal() {
  showChangePasswordModal.value = false
  changePasswordError.value = ''
  changePasswordForm.value = {
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  }
}

function loadData() {
  if (currentUser.value) {
    if (currentUser.value.familyId) {
      accounts.value = getFamilyAccounts(currentUser.value.familyId)
      categories.value = getFamilyCategories(currentUser.value.familyId)
      templates.value = getFamilyTemplates(currentUser.value.familyId)
    } else {
      accounts.value = getAccounts(currentUser.value.id)
      categories.value = getCategories(currentUser.value.id)
      templates.value = getTemplates(currentUser.value.id)
    }
    loadBudgets()
    loadTransactions()
  } else {
    transactions.value = getTransactions()
    accounts.value = getAccounts()
    categories.value = getCategories()
    templates.value = getTemplates()
    budgets.value = getBudgets()
  }
}

function loadBudgets() {
  if (!currentUser.value) {
    budgets.value = getBudgets()
    return
  }
  
  if (currentUser.value.familyId) {
    budgets.value = getFamilyBudgets(currentUser.value.familyId)
  } else {
    budgets.value = getBudgets(currentUser.value.id)
  }
}

function loadTransactions() {
  if (!currentUser.value) {
    transactions.value = getTransactions()
    return
  }
  
  if (viewMemberFilter.value) {
    transactions.value = getTransactions(viewMemberFilter.value)
  } else if (currentUser.value.familyId) {
    transactions.value = getFamilyTransactions(currentUser.value.familyId)
  } else {
    transactions.value = getTransactions(currentUser.value.id)
  }
}

function showToastMessage(message) {
  toastMessage.value = message
  showToast.value = true
  setTimeout(() => {
    showToast.value = false
  }, 2000)
}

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
    addTransaction(formData.value, currentUser.value?.id)
    showToastMessage('记录已添加')
  }
  
  loadTransactions()
  closeAddModal()
  
  if (formData.value.type === 'expense') {
    setTimeout(() => {
      checkAndShowBudgetAlerts()
    }, 100)
  }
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

function quickAdd(template) {
  useTemplate(template.id, currentUser.value?.id)
  loadTransactions()
  showToastMessage(`已记账：${template.name}`)
  
  if (template.type === 'expense') {
    setTimeout(() => {
      checkAndShowBudgetAlerts()
    }, 100)
  }
}

function handleSmartTransactionAdded() {
  loadTransactions()
  loadData()
  showToastMessage('智能记账成功！')
  activeTab.value = 'transactions'
  
  setTimeout(() => {
    checkAndShowBudgetAlerts()
  }, 100)
}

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
    addTemplate(templateFormData.value, currentUser.value?.id)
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
    }, currentUser.value?.id)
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
    addAccount(accountFormData.value, currentUser.value?.id)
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
    color: '#FFD700'
  }
}

function deleteAccount(id) {
  if (confirm('确定要删除这个账户吗？')) {
    deleteAccountFromStorage(id)
    loadData()
    showToastMessage('账户已删除')
  }
}

function editBudget(budget) {
  editingBudget.value = { ...budget }
  budgetFormData.value = {
    name: budget.name,
    amount: budget.amount,
    period: budget.period,
    categoryPath: [...(budget.categoryPath || [])],
    customStartDate: budget.customStartDate || '',
    customEndDate: budget.customEndDate || '',
    alertThreshold: budget.alertThreshold || 80,
    isEnabled: budget.isEnabled
  }
  budgetSelectedCategoryPath.value = [...(budget.categoryPath || [])]
  showAddBudgetModal.value = true
}

function saveBudget() {
  if (!isBudgetFormValid.value) return
  
  if (editingBudget.value) {
    updateBudget(editingBudget.value.id, budgetFormData.value)
    showToastMessage('预算已更新')
  } else {
    addBudget(budgetFormData.value, currentUser.value?.id)
    showToastMessage('预算已添加')
  }
  
  loadData()
  closeAddBudgetModal()
}

function closeAddBudgetModal() {
  showAddBudgetModal.value = false
  editingBudget.value = null
  budgetFormData.value = {
    name: '',
    amount: 0,
    period: 'month',
    categoryPath: [],
    customStartDate: '',
    customEndDate: '',
    alertThreshold: 80,
    isEnabled: true
  }
  budgetSelectedCategoryPath.value = []
}

function deleteBudget(id) {
  if (confirm('确定要删除这个预算吗？')) {
    deleteBudgetFromStorage(id)
    loadData()
    showToastMessage('预算已删除')
  }
}

function getPeriodName(period) {
  const periodNames = {
    day: '每日',
    week: '每周',
    month: '每月',
    year: '每年',
    custom: '自定义周期'
  }
  return periodNames[period] || period
}

function getBudgetSpent(budget) {
  return calculateBudgetSpent(budget, transactions.value)
}

function getBudgetPercentage(budget) {
  const spent = getBudgetSpent(budget)
  if (budget.amount <= 0) return 0
  return Math.min((spent / budget.amount) * 100, 100)
}

function getBudgetStatus(budget) {
  const percentage = getBudgetPercentage(budget)
  const alertThreshold = budget.alertThreshold || 80
  
  if (percentage >= 100) {
    return { type: 'exceeded', text: '已超出', color: '#FF6B6B' }
  } else if (percentage >= alertThreshold) {
    return { type: 'warning', text: '接近上限', color: '#FFA500' }
  }
  return { type: 'normal', text: '正常', color: '#4CAF50' }
}

function checkAndShowBudgetAlerts() {
  if (!currentUser.value) return
  
  const relevantTransactions = currentUser.value.familyId 
    ? getFamilyTransactions(currentUser.value.familyId)
    : getTransactions(currentUser.value.id)
  
  const relevantBudgets = currentUser.value.familyId
    ? getFamilyBudgets(currentUser.value.familyId)
    : getBudgets(currentUser.value.id)
  
  const alerts = checkAllBudgets(relevantBudgets, relevantTransactions)
  
  if (alerts.length > 0) {
    budgetAlerts.value = alerts
    showBudgetAlertModal.value = true
  }
}

watch(() => formData.value.type, () => {
  selectedCategoryPath.value = []
  formData.value.categoryPath = []
})

watch(() => templateFormData.value.type, () => {
  templateSelectedCategoryPath.value = []
  templateFormData.value.categoryPath = []
})

onMounted(async () => {
  await initDatabase()
  isLoggedIn.value = checkIsLoggedIn()
  if (isLoggedIn.value) {
    loadData()
  }
})
</script>