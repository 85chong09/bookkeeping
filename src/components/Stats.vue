<template>
  <div class="space-y-5">
    <div :style="glassCardStyle" class="rounded-xl p-5 relative overflow-hidden">
      <div class="relative z-10">
        <h2 class="font-semibold text-lg mb-4" :style="goldTextGlow">📊 筛选条件</h2>
        
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <div>
            <label class="block text-sm font-medium mb-2" :style="softGoldText">📅 时间周期</label>
            <select v-model="filters.period" @change="handlePeriodChange" :style="luxurySelectStyle" class="w-full p-3 rounded-xl">
              <option value="week">按周</option>
              <option value="month">按月</option>
              <option value="year">按年</option>
              <option value="custom">自定义</option>
            </select>
          </div>

          <div v-if="filters.period === 'custom'">
            <label class="block text-sm font-medium mb-2" :style="softGoldText">开始日期</label>
            <input v-model="filters.startDate" type="date" :style="luxuryInputStyle" class="w-full p-3 rounded-xl" />
          </div>

          <div v-if="filters.period === 'custom'">
            <label class="block text-sm font-medium mb-2" :style="softGoldText">结束日期</label>
            <input v-model="filters.endDate" type="date" :style="luxuryInputStyle" class="w-full p-3 rounded-xl" />
          </div>

          <div v-else>
            <label class="block text-sm font-medium mb-2" :style="softGoldText">选择周期</label>
            <select v-model="filters.selectedPeriod" :style="luxurySelectStyle" class="w-full p-3 rounded-xl">
              <option v-for="period in periodOptions" :key="period.value" :value="period.value">
                {{ period.label }}
              </option>
            </select>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label class="block text-sm font-medium mb-2" :style="softGoldText">💰 收支类型</label>
            <select v-model="filters.type" :style="luxurySelectStyle" class="w-full p-3 rounded-xl">
              <option value="all">全部</option>
              <option value="income">仅收入</option>
              <option value="expense">仅支出</option>
            </select>
          </div>

          <div>
            <label class="block text-sm font-medium mb-2" :style="softGoldText">🏷️ 分类</label>
            <select v-model="filters.categoryId" :style="luxurySelectStyle" class="w-full p-3 rounded-xl">
              <option value="">全部分类</option>
              <optgroup v-for="root in categoryTree" :key="root.id" :label="root.name">
                <option v-for="cat in flattenCategories(root.children)" :key="cat.id" :value="cat.id">
                  {{ '　'.repeat(cat.level) }} {{ cat.name }}
                </option>
              </optgroup>
            </select>
          </div>

          <div>
            <label class="block text-sm font-medium mb-2" :style="softGoldText">🏦 账户</label>
            <select v-model="filters.accountId" :style="luxurySelectStyle" class="w-full p-3 rounded-xl">
              <option value="">全部账户</option>
              <option v-for="account in accounts" :key="account.id" :value="account.id">
                {{ account.icon }} {{ account.name }}
              </option>
            </select>
          </div>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <div :style="glassCardStyle" class="rounded-xl p-5 relative overflow-hidden">
        <div class="relative z-10">
          <p class="text-sm opacity-70 mb-1" :style="softGoldText">总收入</p>
          <p class="text-lg md:text-xl lg:text-2xl font-bold whitespace-nowrap overflow-hidden" :style="incomeGlowText">
            +¥{{ stats.totalIncome.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}
          </p>
        </div>
        <div class="absolute top-2 right-2 text-3xl opacity-30">💰</div>
      </div>

      <div :style="glassCardStyle" class="rounded-xl p-5 relative overflow-hidden">
        <div class="relative z-10">
          <p class="text-sm opacity-70 mb-1" :style="softGoldText">总支出</p>
          <p class="text-lg md:text-xl lg:text-2xl font-bold whitespace-nowrap overflow-hidden" :style="expenseGlowText">
            -¥{{ stats.totalExpense.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}
          </p>
        </div>
        <div class="absolute top-2 right-2 text-3xl opacity-30">💸</div>
      </div>

      <div :style="glassCardStyle" class="rounded-xl p-5 relative overflow-hidden">
        <div class="relative z-10">
          <p class="text-sm opacity-70 mb-1" :style="softGoldText">净收入</p>
          <p class="text-lg md:text-xl lg:text-2xl font-bold whitespace-nowrap overflow-hidden" :style="stats.netIncome >= 0 ? incomeGlowText : expenseGlowText">
            {{ stats.netIncome >= 0 ? '+' : '' }}¥{{ stats.netIncome.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}
          </p>
        </div>
        <div class="absolute top-2 right-2 text-3xl opacity-30">📊</div>
      </div>

      <div :style="glassCardStyle" class="rounded-xl p-5 relative overflow-hidden">
        <div class="relative z-10">
          <p class="text-sm opacity-70 mb-1" :style="softGoldText">交易笔数</p>
          <p class="text-lg md:text-xl lg:text-2xl font-bold whitespace-nowrap overflow-hidden" :style="goldTextGlow">
            {{ stats.transactionCount }} 笔
          </p>
        </div>
        <div class="absolute top-2 right-2 text-3xl opacity-30">📝</div>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <div :style="glassCardStyle" class="rounded-xl p-5 relative overflow-hidden">
        <div class="relative z-10">
          <h2 class="font-semibold text-lg mb-4" :style="goldTextGlow">🥧 支出分类分布</h2>
          <div class="h-80">
            <canvas ref="expensePieChartRef"></canvas>
          </div>
        </div>
      </div>

      <div :style="glassCardStyle" class="rounded-xl p-5 relative overflow-hidden">
        <div class="relative z-10">
          <h2 class="font-semibold text-lg mb-4" :style="goldTextGlow">🥧 收入分类分布</h2>
          <div class="h-80">
            <canvas ref="incomePieChartRef"></canvas>
          </div>
        </div>
      </div>
    </div>

    <div :style="glassCardStyle" class="rounded-xl p-5 relative overflow-hidden">
      <div class="relative z-10">
        <h2 class="font-semibold text-lg mb-4" :style="goldTextGlow">📈 收支趋势</h2>
        <div class="h-96">
          <canvas ref="trendChartRef"></canvas>
        </div>
      </div>
    </div>

    <div :style="glassCardStyle" class="rounded-xl p-5 relative overflow-hidden">
      <div class="relative z-10">
        <h2 class="font-semibold text-lg mb-4" :style="goldTextGlow">💰 净资产趋势</h2>
        
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          <div>
            <label class="block text-sm font-medium mb-2" :style="softGoldText">📅 查看维度</label>
            <select v-model="assetViewPeriod" :style="luxurySelectStyle" class="w-full p-3 rounded-xl">
              <option value="month">按月</option>
              <option value="year">按年</option>
            </select>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div :style="templateCardStyle" class="rounded-xl p-4">
            <p class="text-sm opacity-70 mb-1" :style="softGoldText">当前总资产</p>
            <p class="text-lg md:text-xl lg:text-2xl font-bold whitespace-nowrap overflow-hidden" :style="incomeGlowText">
              ¥{{ assetStats.totalAssets.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}
            </p>
          </div>
          <div :style="templateCardStyle" class="rounded-xl p-4">
            <p class="text-sm opacity-70 mb-1" :style="softGoldText">当前总负债</p>
            <p class="text-lg md:text-xl lg:text-2xl font-bold whitespace-nowrap overflow-hidden" :style="expenseGlowText">
              ¥{{ assetStats.totalLiabilities.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}
            </p>
          </div>
          <div :style="templateCardStyle" class="rounded-xl p-4">
            <p class="text-sm opacity-70 mb-1" :style="softGoldText">当前净值</p>
            <p class="text-lg md:text-xl lg:text-2xl font-bold whitespace-nowrap overflow-hidden" :style="assetStats.netWorth >= 0 ? incomeGlowText : expenseGlowText">
              ¥{{ assetStats.netWorth.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}
            </p>
          </div>
        </div>

        <div class="h-96">
          <canvas ref="assetTrendChartRef"></canvas>
        </div>
      </div>
    </div>

    <div :style="glassCardStyle" class="rounded-xl p-5 relative overflow-hidden">
      <div class="relative z-10">
        <h2 class="font-semibold text-lg mb-4" :style="goldTextGlow">📊 同比环比分析</h2>
        
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label class="block text-sm font-medium mb-2" :style="softGoldText">分析维度</label>
            <select v-model="analysisDimension" :style="luxurySelectStyle" class="w-full p-3 rounded-xl">
              <option value="week">周</option>
              <option value="month">月</option>
              <option value="year">年</option>
            </select>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div :style="templateCardStyle" class="rounded-xl p-4">
            <h3 class="font-semibold mb-3" :style="softGoldText">📅 同比分析</h3>
            <div v-if="comparisonData.yearOverYear">
              <div class="space-y-3">
                <div class="flex justify-between items-center">
                  <span :style="softGoldText">当前周期支出</span>
                  <span :style="expenseGlowText">
                    ¥{{ comparisonData.yearOverYear.currentExpense.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
                  </span>
                </div>
                <div class="flex justify-between items-center">
                  <span :style="softGoldText">上年同期支出</span>
                  <span :style="softGoldText">
                    ¥{{ comparisonData.yearOverYear.previousExpense.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
                  </span>
                </div>
                <div class="flex justify-between items-center pt-2 border-t" :style="goldBorderStyle">
                  <span :style="softGoldText">同比变化</span>
                  <span :style="getChangeStyle(comparisonData.yearOverYear.expenseChangePercent, 'expense')">
                    {{ comparisonData.yearOverYear.expenseChangePercent >= 0 ? '↑' : '↓' }}
                    {{ Math.abs(comparisonData.yearOverYear.expenseChangePercent).toFixed(1) }}%
                  </span>
                </div>
              </div>
            </div>
            <p v-else class="text-sm opacity-50" :style="softGoldText">暂无足够数据进行同比分析</p>
          </div>

          <div :style="templateCardStyle" class="rounded-xl p-4">
            <h3 class="font-semibold mb-3" :style="softGoldText">🔄 环比分析</h3>
            <div v-if="comparisonData.monthOverMonth">
              <div class="space-y-3">
                <div class="flex justify-between items-center">
                  <span :style="softGoldText">当前周期支出</span>
                  <span :style="expenseGlowText">
                    ¥{{ comparisonData.monthOverMonth.currentExpense.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
                  </span>
                </div>
                <div class="flex justify-between items-center">
                  <span :style="softGoldText">上一周期支出</span>
                  <span :style="softGoldText">
                    ¥{{ comparisonData.monthOverMonth.previousExpense.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
                  </span>
                </div>
                <div class="flex justify-between items-center pt-2 border-t" :style="goldBorderStyle">
                  <span :style="softGoldText">环比变化</span>
                  <span :style="getChangeStyle(comparisonData.monthOverMonth.expenseChangePercent, 'expense')">
                    {{ comparisonData.monthOverMonth.expenseChangePercent >= 0 ? '↑' : '↓' }}
                    {{ Math.abs(comparisonData.monthOverMonth.expenseChangePercent).toFixed(1) }}%
                  </span>
                </div>
              </div>
            </div>
            <p v-else class="text-sm opacity-50" :style="softGoldText">暂无足够数据进行环比分析</p>
          </div>
        </div>

        <div class="mt-5">
          <h3 class="font-semibold mb-3" :style="softGoldText">📊 分类同比环比</h3>
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead>
                <tr :style="goldBorderStyle" class="border-b">
                  <th class="text-left py-3 px-4" :style="softGoldText">分类</th>
                  <th class="text-right py-3 px-4" :style="softGoldText">当前金额</th>
                  <th class="text-right py-3 px-4" :style="softGoldText">同比</th>
                  <th class="text-right py-3 px-4" :style="softGoldText">环比</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in categoryComparison" :key="item.categoryId" :style="goldBorderStyle" class="border-b">
                  <td class="py-3 px-4" :style="softGoldText">
                    {{ getCategoryIcon([item.categoryId]) }} {{ item.categoryName }}
                  </td>
                  <td class="text-right py-3 px-4" :style="item.type === 'income' ? incomeGlowText : expenseGlowText">
                    ¥{{ item.currentAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
                  </td>
                  <td class="text-right py-3 px-4">
                    <span :style="getChangeStyle(item.yearOverYearChange, item.type)">
                      {{ item.yearOverYearChange !== null ? (item.yearOverYearChange >= 0 ? '↑' : '↓') + Math.abs(item.yearOverYearChange).toFixed(1) + '%' : '-' }}
                    </span>
                  </td>
                  <td class="text-right py-3 px-4">
                    <span :style="getChangeStyle(item.monthOverMonthChange, item.type)">
                      {{ item.monthOverMonthChange !== null ? (item.monthOverMonthChange >= 0 ? '↑' : '↓') + Math.abs(item.monthOverMonthChange).toFixed(1) + '%' : '-' }}
                    </span>
                  </td>
                </tr>
                <tr v-if="categoryComparison.length === 0">
                  <td colspan="4" class="py-5 text-center opacity-50" :style="softGoldText">
                    暂无数据
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { Chart, ArcElement, Tooltip, Legend, PieController, BarController, BarElement, CategoryScale, LinearScale, LineController, LineElement, PointElement } from 'chart.js'
import { getTransactions, getAccounts, getFamilyAccounts, getCategories, getFamilyTransactions, getFamilyMembers, getCurrentUser } from '../utils/database'

Chart.register(ArcElement, Tooltip, Legend, PieController, BarController, BarElement, CategoryScale, LinearScale, LineController, LineElement, PointElement)

const props = defineProps({
  viewMemberFilter: { type: String, default: null }
})

const expensePieChartRef = ref(null)
const incomePieChartRef = ref(null)
const trendChartRef = ref(null)
const assetTrendChartRef = ref(null)

let expensePieChart = null
let incomePieChart = null
let trendChart = null
let assetTrendChart = null

const assetViewPeriod = ref('month')

const filters = ref({
  period: 'month',
  type: 'all',
  categoryId: '',
  accountId: '',
  startDate: '',
  endDate: '',
  selectedPeriod: ''
})

const analysisDimension = ref('month')

const transactions = ref([])
const accounts = ref([])
const categories = ref([])
const familyMembers = ref([])

const currentUser = ref(null)

const stats = computed(() => {
  const filtered = filteredTransactions.value
  const totalIncome = filtered.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0)
  const totalExpense = filtered.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)
  
  return {
    totalIncome,
    totalExpense,
    netIncome: totalIncome - totalExpense,
    transactionCount: filtered.length
  }
})

const assetStats = computed(() => {
  const allTransactions = transactions.value
  const totalIncome = allTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0)
  const totalExpense = allTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)
  
  return {
    totalAssets: totalIncome,
    totalLiabilities: totalExpense,
    netWorth: totalIncome - totalExpense
  }
})

const categoryTree = computed(() => {
  return categories.value
})

const periodOptions = computed(() => {
  const now = new Date()
  const options = []
  
  if (filters.value.period === 'week') {
    for (let i = 0; i < 12; i++) {
      const monday = new Date(now)
      const day = now.getDay()
      const diff = now.getDate() - day + (day === 0 ? -6 : 1) - i * 7
      monday.setDate(diff)
      const sunday = new Date(monday)
      sunday.setDate(monday.getDate() + 6)
      
      options.push({
        value: `${monday.toISOString().split('T')[0]}_${sunday.toISOString().split('T')[0]}`,
        label: `${formatDate(monday)} ~ ${formatDate(sunday)}`
      })
    }
  } else if (filters.value.period === 'month') {
    for (let i = 0; i < 24; i++) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
      options.push({
        value: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`,
        label: `${date.getFullYear()}年${date.getMonth() + 1}月`
      })
    }
  } else if (filters.value.period === 'year') {
    for (let i = 0; i < 5; i++) {
      const year = now.getFullYear() - i
      options.push({
        value: String(year),
        label: `${year}年`
      })
    }
  }
  
  return options
})

const dateRange = computed(() => {
  if (filters.value.period === 'custom') {
    return {
      start: filters.value.startDate,
      end: filters.value.endDate
    }
  }
  
  if (!filters.value.selectedPeriod && periodOptions.value.length > 0) {
    filters.value.selectedPeriod = periodOptions.value[0].value
  }
  
  const selected = filters.value.selectedPeriod
  
  if (filters.value.period === 'week') {
    const [start, end] = selected.split('_')
    return { start, end }
  } else if (filters.value.period === 'month') {
    const [year, month] = selected.split('-').map(Number)
    const lastDay = new Date(year, month, 0).getDate()
    return {
      start: `${year}-${String(month).padStart(2, '0')}-01`,
      end: `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`
    }
  } else if (filters.value.period === 'year') {
    const year = Number(selected)
    return {
      start: `${year}-01-01`,
      end: `${year}-12-31`
    }
  }
  
  return null
})

const filteredTransactions = computed(() => {
  let result = transactions.value
  
  if (dateRange.value && dateRange.value.start && dateRange.value.end) {
    result = result.filter(t => t.date >= dateRange.value.start && t.date <= dateRange.value.end)
  }
  
  if (filters.value.type !== 'all') {
    result = result.filter(t => t.type === filters.value.type)
  }
  
  if (filters.value.categoryId) {
    result = result.filter(t => t.categoryPath && t.categoryPath.includes(filters.value.categoryId))
  }
  
  if (filters.value.accountId) {
    result = result.filter(t => t.accountId === filters.value.accountId)
  }
  
  return result
})

const comparisonData = computed(() => {
  const currentRange = dateRange.value
  if (!currentRange || !currentRange.start || !currentRange.end) {
    return { yearOverYear: null, monthOverMonth: null }
  }
  
  const currentStart = new Date(currentRange.start)
  const currentEnd = new Date(currentRange.end)
  const daysDiff = Math.floor((currentEnd - currentStart) / (1000 * 60 * 60 * 24))
  
  const yearOverYearStart = new Date(currentStart.getFullYear() - 1, currentStart.getMonth(), currentStart.getDate())
  const yearOverYearEnd = new Date(currentEnd.getFullYear() - 1, currentEnd.getMonth(), currentEnd.getDate())
  
  const monthOverMonthStart = new Date(currentStart)
  monthOverMonthStart.setDate(monthOverMonthStart.getDate() - daysDiff - 1)
  const monthOverMonthEnd = new Date(currentStart)
  monthOverMonthEnd.setDate(monthOverMonthEnd.getDate() - 1)
  
  const currentTransactions = filterByDateRange(transactions.value, currentRange.start, currentRange.end)
  const yearOverYearTransactions = filterByDateRange(transactions.value, 
    yearOverYearStart.toISOString().split('T')[0], 
    yearOverYearEnd.toISOString().split('T')[0])
  const monthOverMonthTransactions = filterByDateRange(transactions.value,
    monthOverMonthStart.toISOString().split('T')[0],
    monthOverMonthEnd.toISOString().split('T')[0])
  
  const currentExpense = sumByType(currentTransactions, 'expense')
  const yoyExpense = sumByType(yearOverYearTransactions, 'expense')
  const momExpense = sumByType(monthOverMonthTransactions, 'expense')
  
  return {
    yearOverYear: {
      currentExpense,
      previousExpense: yoyExpense,
      expenseChangePercent: yoyExpense > 0 ? ((currentExpense - yoyExpense) / yoyExpense) * 100 : (currentExpense > 0 ? 100 : 0)
    },
    monthOverMonth: {
      currentExpense,
      previousExpense: momExpense,
      expenseChangePercent: momExpense > 0 ? ((currentExpense - momExpense) / momExpense) * 100 : (currentExpense > 0 ? 100 : 0)
    }
  }
})

const categoryComparison = computed(() => {
  const currentRange = dateRange.value
  if (!currentRange || !currentRange.start || !currentRange.end) {
    return []
  }
  
  const currentStart = new Date(currentRange.start)
  const currentEnd = new Date(currentRange.end)
  const daysDiff = Math.floor((currentEnd - currentStart) / (1000 * 60 * 60 * 24))
  
  const yearOverYearStart = new Date(currentStart.getFullYear() - 1, currentStart.getMonth(), currentStart.getDate())
  const yearOverYearEnd = new Date(currentEnd.getFullYear() - 1, currentEnd.getMonth(), currentEnd.getDate())
  
  const monthOverMonthStart = new Date(currentStart)
  monthOverMonthStart.setDate(monthOverMonthStart.getDate() - daysDiff - 1)
  const monthOverMonthEnd = new Date(currentStart)
  monthOverMonthEnd.setDate(monthOverMonthEnd.getDate() - 1)
  
  const currentTransactions = filterByDateRange(filteredTransactions.value, currentRange.start, currentRange.end)
  const yoyTransactions = filterByDateRange(transactions.value,
    yearOverYearStart.toISOString().split('T')[0],
    yearOverYearEnd.toISOString().split('T')[0])
  const momTransactions = filterByDateRange(transactions.value,
    monthOverMonthStart.toISOString().split('T')[0],
    monthOverMonthEnd.toISOString().split('T')[0])
  
  const currentByCategory = aggregateByCategory(currentTransactions)
  const yoyByCategory = aggregateByCategory(yoyTransactions)
  const momByCategory = aggregateByCategory(momTransactions)
  
  const result = []
  for (const [categoryId, data] of Object.entries(currentByCategory)) {
    const yoyAmount = yoyByCategory[categoryId]?.amount || 0
    const momAmount = momByCategory[categoryId]?.amount || 0
    
    result.push({
      categoryId,
      categoryName: data.name,
      type: data.type,
      currentAmount: data.amount,
      yearOverYearChange: yoyAmount > 0 ? ((data.amount - yoyAmount) / yoyAmount) * 100 : (data.amount > 0 ? 100 : null),
      monthOverMonthChange: momAmount > 0 ? ((data.amount - momAmount) / momAmount) * 100 : (data.amount > 0 ? 100 : null)
    })
  }
  
  return result.sort((a, b) => b.currentAmount - a.currentAmount)
})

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

const expenseGlowText = {
  color: '#FF6B6B',
  textShadow: '0 0 8px rgba(255, 107, 107, 0.4)'
}

const incomeGlowText = {
  color: '#4CAF50',
  textShadow: '0 0 8px rgba(76, 175, 80, 0.4)'
}

const goldBorderStyle = {
  borderColor: 'rgba(255, 215, 0, 0.15)'
}

const templateCardStyle = {
  background: 'rgba(255, 215, 0, 0.03)',
  border: '1px solid rgba(255, 215, 0, 0.1)',
  boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.05)'
}

function formatDate(date) {
  return `${date.getMonth() + 1}/${date.getDate()}`
}

function flattenCategories(cats, level = 0) {
  const result = []
  for (const cat of cats || []) {
    result.push({ ...cat, level })
    if (cat.children && cat.children.length > 0) {
      result.push(...flattenCategories(cat.children, level + 1))
    }
  }
  return result
}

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

function getCategoryName(categoryPath) {
  if (!categoryPath || categoryPath.length === 0) return '未分类'
  const categoryId = categoryPath[categoryPath.length - 1]
  const category = findCategoryInTree(categories.value, categoryId)
  if (category) return category.name
  
  const defaultCategoryNames = {
    'expense': '支出',
    'income': '收入',
    'food': '餐饮',
    'breakfast': '早餐',
    'lunch': '午餐',
    'dinner': '晚餐',
    'snack': '零食',
    'transport': '交通',
    'bus': '公交',
    'subway': '地铁',
    'taxi': '打车',
    'fuel': '加油',
    'shopping': '购物',
    'clothes': '衣服',
    'electronics': '数码',
    'daily': '日用品',
    'entertainment': '娱乐',
    'movie': '电影',
    'game': '游戏',
    'ktv': 'KTV',
    'reward': '打赏',
    'tip': '小费',
    'gift': '礼物',
    'housing': '住房',
    'rent': '房租',
    'utilities': '水电',
    'medical': '医疗',
    'medicine': '药品',
    'hospital': '医院',
    'education': '教育',
    'book': '书籍',
    'course': '课程',
    'salary': '工资',
    'bonus': '奖金',
    'investment': '投资',
    'stock': '股票',
    'fund': '基金',
    'other_income': '其他收入'
  }
  
  return defaultCategoryNames[categoryId] || '其他'
}

function filterByDateRange(transactions, startDate, endDate) {
  return transactions.filter(t => t.date >= startDate && t.date <= endDate)
}

function sumByType(transactions, type) {
  return transactions.filter(t => t.type === type).reduce((sum, t) => sum + t.amount, 0)
}

function aggregateByCategory(transactions) {
  const result = {}
  for (const t of transactions) {
    if (t.categoryPath && t.categoryPath.length > 0) {
      const categoryId = t.categoryPath[t.categoryPath.length - 1]
      if (!result[categoryId]) {
        result[categoryId] = {
          name: getCategoryName(t.categoryPath),
          type: t.type,
          amount: 0
        }
      }
      result[categoryId].amount += t.amount
    }
  }
  return result
}

function getChangeStyle(change, type) {
  if (change === null) return { color: '#94a3b8' }
  
  if (type === 'income') {
    return change >= 0 ? incomeGlowText : expenseGlowText
  } else {
    return change >= 0 ? expenseGlowText : incomeGlowText
  }
}

function handlePeriodChange() {
  if (periodOptions.value.length > 0) {
    filters.value.selectedPeriod = periodOptions.value[0].value
  }
}

function loadData() {
  currentUser.value = getCurrentUser()
  
  if (currentUser.value) {
    if (props.viewMemberFilter) {
      transactions.value = getTransactions(props.viewMemberFilter)
      accounts.value = getAccounts(props.viewMemberFilter)
    } else if (currentUser.value.familyId) {
      transactions.value = getFamilyTransactions(currentUser.value.familyId)
      familyMembers.value = getFamilyMembers(currentUser.value.familyId)
      accounts.value = getFamilyAccounts(currentUser.value.familyId)
    } else {
      transactions.value = getTransactions(currentUser.value.id)
      accounts.value = getAccounts(currentUser.value.id)
    }
  } else {
    transactions.value = getTransactions()
    accounts.value = getAccounts()
  }
  
  categories.value = getCategories()
}

function getPieChartData(type) {
  const filtered = filteredTransactions.value.filter(t => t.type === type)
  const categoryMap = {}
  
  for (const t of filtered) {
    const categoryId = t.categoryPath ? t.categoryPath[t.categoryPath.length - 1] : 'other'
    const categoryName = getCategoryName(t.categoryPath) || '其他'
    
    if (!categoryMap[categoryId]) {
      categoryMap[categoryId] = { name: categoryName, amount: 0 }
    }
    categoryMap[categoryId].amount += t.amount
  }
  
  const labels = []
  const data = []
  
  for (const item of Object.values(categoryMap)) {
    labels.push(item.name)
    data.push(item.amount)
  }
  
  return { labels, data }
}

function getTrendChartData() {
  const filtered = filteredTransactions.value
  if (filtered.length === 0) {
    return { labels: [], incomeData: [], expenseData: [] }
  }
  
  const dateMap = {}
  const period = filters.value.period
  
  for (const t of filtered) {
    let key
    if (period === 'day' || period === 'week') {
      key = t.date
    } else if (period === 'month') {
      key = t.date.substring(0, 7)
    } else if (period === 'year') {
      key = t.date.substring(0, 4)
    } else {
      key = t.date
    }
    
    if (!dateMap[key]) {
      dateMap[key] = { income: 0, expense: 0 }
    }
    
    if (t.type === 'income') {
      dateMap[key].income += t.amount
    } else {
      dateMap[key].expense += t.amount
    }
  }
  
  const labels = Object.keys(dateMap).sort()
  const incomeData = labels.map(k => dateMap[k].income)
  const expenseData = labels.map(k => dateMap[k].expense)
  
  return { labels, incomeData, expenseData }
}

function getAssetTrendData() {
  const allTransactions = [...transactions.value].sort((a, b) => a.date.localeCompare(b.date))
  if (allTransactions.length === 0) {
    return { labels: [], totalAssetsData: [], totalLiabilitiesData: [], netWorthData: [] }
  }
  
  const dateMap = {}
  const period = assetViewPeriod.value
  
  for (const t of allTransactions) {
    let key
    if (period === 'month') {
      key = t.date.substring(0, 7)
    } else if (period === 'year') {
      key = t.date.substring(0, 4)
    } else {
      key = t.date
    }
    
    if (!dateMap[key]) {
      dateMap[key] = { income: 0, expense: 0 }
    }
    
    if (t.type === 'income') {
      dateMap[key].income += t.amount
    } else {
      dateMap[key].expense += t.amount
    }
  }
  
  const labels = Object.keys(dateMap).sort()
  
  let cumulativeIncome = 0
  let cumulativeExpense = 0
  const totalAssetsData = []
  const totalLiabilitiesData = []
  const netWorthData = []
  
  for (const label of labels) {
    cumulativeIncome += dateMap[label].income
    cumulativeExpense += dateMap[label].expense
    
    totalAssetsData.push(cumulativeIncome)
    totalLiabilitiesData.push(cumulativeExpense)
    netWorthData.push(cumulativeIncome - cumulativeExpense)
  }
  
  return { labels, totalAssetsData, totalLiabilitiesData, netWorthData }
}

function getChartColors() {
  return [
    '#FFD700', '#FF6B6B', '#4CAF50', '#2196F3', '#9C27B0',
    '#FF9800', '#00BCD4', '#E91E63', '#607D8B', '#8BC34A',
    '#FF5722', '#03A9F4', '#3F51B5', '#009688', '#FFC107'
  ]
}

function renderCharts() {
  const colors = getChartColors()
  
  if (expensePieChart) {
    expensePieChart.destroy()
  }
  if (expensePieChartRef.value) {
    const expenseData = getPieChartData('expense')
    const ctx = expensePieChartRef.value.getContext('2d')
    expensePieChart = new Chart(ctx, {
      type: 'pie',
      data: {
        labels: expenseData.labels,
        datasets: [{
          data: expenseData.data,
          backgroundColor: colors.slice(0, expenseData.labels.length),
          borderColor: 'rgba(26, 26, 46, 0.8)',
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'right',
            labels: {
              color: '#E8D5B7',
              padding: 15,
              font: { size: 12 }
            }
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                const total = context.dataset.data.reduce((a, b) => a + b, 0)
                const percentage = total > 0 ? ((context.raw / total) * 100).toFixed(1) : 0
                return `${context.label}: ¥${context.raw.toLocaleString()} (${percentage}%)`
              }
            },
            backgroundColor: 'rgba(26, 26, 46, 0.9)',
            titleColor: '#FFD700',
            bodyColor: '#E8D5B7',
            borderColor: 'rgba(255, 215, 0, 0.3)',
            borderWidth: 1
          }
        }
      }
    })
  }
  
  if (incomePieChart) {
    incomePieChart.destroy()
  }
  if (incomePieChartRef.value) {
    const incomeData = getPieChartData('income')
    const ctx = incomePieChartRef.value.getContext('2d')
    incomePieChart = new Chart(ctx, {
      type: 'pie',
      data: {
        labels: incomeData.labels,
        datasets: [{
          data: incomeData.data,
          backgroundColor: colors.slice(0, incomeData.labels.length),
          borderColor: 'rgba(26, 26, 46, 0.8)',
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'right',
            labels: {
              color: '#E8D5B7',
              padding: 15,
              font: { size: 12 }
            }
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                const total = context.dataset.data.reduce((a, b) => a + b, 0)
                const percentage = total > 0 ? ((context.raw / total) * 100).toFixed(1) : 0
                return `${context.label}: ¥${context.raw.toLocaleString()} (${percentage}%)`
              }
            },
            backgroundColor: 'rgba(26, 26, 46, 0.9)',
            titleColor: '#FFD700',
            bodyColor: '#E8D5B7',
            borderColor: 'rgba(255, 215, 0, 0.3)',
            borderWidth: 1
          }
        }
      }
    })
  }
  
  if (trendChart) {
    trendChart.destroy()
  }
  if (trendChartRef.value) {
    const trendData = getTrendChartData()
    const ctx = trendChartRef.value.getContext('2d')
    trendChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: trendData.labels,
        datasets: [
          {
            label: '收入',
            data: trendData.incomeData,
            backgroundColor: 'rgba(76, 175, 80, 0.7)',
            borderColor: '#4CAF50',
            borderWidth: 1
          },
          {
            label: '支出',
            data: trendData.expenseData,
            backgroundColor: 'rgba(255, 107, 107, 0.7)',
            borderColor: '#FF6B6B',
            borderWidth: 1
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false
        },
        scales: {
          x: {
            grid: {
              color: 'rgba(255, 215, 0, 0.1)'
            },
            ticks: {
              color: '#E8D5B7'
            }
          },
          y: {
            grid: {
              color: 'rgba(255, 215, 0, 0.1)'
            },
            ticks: {
              color: '#E8D5B7',
              callback: function(value) {
                return '¥' + value.toLocaleString()
              }
            }
          }
        },
        plugins: {
          legend: {
            labels: {
              color: '#E8D5B7',
              padding: 20
            }
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                return `${context.dataset.label}: ¥${context.raw.toLocaleString()}`
              }
            },
            backgroundColor: 'rgba(26, 26, 46, 0.9)',
            titleColor: '#FFD700',
            bodyColor: '#E8D5B7',
            borderColor: 'rgba(255, 215, 0, 0.3)',
            borderWidth: 1
          }
        }
      }
    })
  }

  if (assetTrendChart) {
    assetTrendChart.destroy()
  }
  if (assetTrendChartRef.value) {
    const assetData = getAssetTrendData()
    const ctx = assetTrendChartRef.value.getContext('2d')
    assetTrendChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: assetData.labels,
        datasets: [
          {
            label: '总资产',
            data: assetData.totalAssetsData,
            borderColor: '#4CAF50',
            backgroundColor: 'rgba(76, 175, 80, 0.1)',
            borderWidth: 2,
            fill: true,
            tension: 0.4
          },
          {
            label: '总负债',
            data: assetData.totalLiabilitiesData,
            borderColor: '#FF6B6B',
            backgroundColor: 'rgba(255, 107, 107, 0.1)',
            borderWidth: 2,
            fill: true,
            tension: 0.4
          },
          {
            label: '净值',
            data: assetData.netWorthData,
            borderColor: '#FFD700',
            backgroundColor: 'rgba(255, 215, 0, 0.1)',
            borderWidth: 3,
            fill: true,
            tension: 0.4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false
        },
        scales: {
          x: {
            grid: {
              color: 'rgba(255, 215, 0, 0.1)'
            },
            ticks: {
              color: '#E8D5B7'
            }
          },
          y: {
            grid: {
              color: 'rgba(255, 215, 0, 0.1)'
            },
            ticks: {
              color: '#E8D5B7',
              callback: function(value) {
                return '¥' + value.toLocaleString()
              }
            }
          }
        },
        plugins: {
          legend: {
            labels: {
              color: '#E8D5B7',
              padding: 20,
              font: { size: 12 }
            }
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                return `${context.dataset.label}: ¥${context.raw.toLocaleString()}`
              }
            },
            backgroundColor: 'rgba(26, 26, 46, 0.9)',
            titleColor: '#FFD700',
            bodyColor: '#E8D5B7',
            borderColor: 'rgba(255, 215, 0, 0.3)',
            borderWidth: 1
          }
        }
      }
    })
  }
}

watch([filters, filteredTransactions, assetViewPeriod, transactions], () => {
  nextTick(() => {
    renderCharts()
  })
}, { deep: true })

onMounted(() => {
  loadData()
  nextTick(() => {
    renderCharts()
  })
})

onUnmounted(() => {
  if (expensePieChart) expensePieChart.destroy()
  if (incomePieChart) incomePieChart.destroy()
  if (trendChart) trendChart.destroy()
  if (assetTrendChart) assetTrendChart.destroy()
})

defineExpose({
  loadData
})
</script>
