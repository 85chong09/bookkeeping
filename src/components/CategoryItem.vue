<template>
  <div class="category-item">
    <div
      class="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors"
      :style="{ marginLeft: level * 20 + 'px' }"
    >
      <div class="flex items-center space-x-3">
        <button
          v-if="category.children && category.children.length > 0"
          @click="isExpanded = !isExpanded"
          class="w-6 h-6 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-transform"
          :class="{ 'rotate-90': isExpanded }"
        >
          ▶
        </button>
        <span
          v-else
          class="w-6"
        ></span>
        <div
          :class="[
            'w-8 h-8 rounded-full flex items-center justify-center text-base',
            category.type === 'expense' ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'
          ]"
        >
          {{ getCategoryIcon(category.id) }}
        </div>
        <span class="font-medium text-gray-800">{{ category.name }}</span>
        <span class="text-xs text-gray-400">
          ({{ category.children ? category.children.length : 0 }} 个子分类)
        </span>
      </div>
      <div class="flex items-center space-x-2">
        <button
          @click="$emit('add-child', category.id)"
          class="text-xs text-blue-500 hover:text-blue-700"
        >
          + 子分类
        </button>
        <button
          @click="$emit('edit', category)"
          class="text-xs text-gray-500 hover:text-gray-700"
        >
          编辑
        </button>
        <button
          @click="$emit('delete', category)"
          class="text-xs text-red-500 hover:text-red-700"
        >
          删除
        </button>
      </div>
    </div>

    <!-- 子分类 -->
    <div v-if="isExpanded && category.children && category.children.length > 0" class="mt-1">
      <CategoryItem
        v-for="child in category.children"
        :key="child.id"
        :category="child"
        :level="level + 1"
        @add-child="(id) => $emit('add-child', id)"
        @edit="(cat) => $emit('edit', cat)"
        @delete="(cat) => $emit('delete', cat)"
      />
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  category: {
    type: Object,
    required: true
  },
  level: {
    type: Number,
    default: 0
  }
})

defineEmits(['add-child', 'edit', 'delete'])

const isExpanded = ref(false)

// 自动展开有子分类的一级分类
if (props.level === 0 && props.category.children && props.category.children.length > 0) {
  isExpanded.value = true
}

function getCategoryIcon(categoryId) {
  if (props.category.type === 'expense') {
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
    return expenseIcons[categoryId] || '💸'
  } else {
    const incomeIcons = {
      'salary': '💰',
      'bonus': '🎊',
      'investment': '📈',
      'stock': '📊',
      'fund': '💹',
      'other_income': '💵'
    }
    return incomeIcons[categoryId] || '💵'
  }
}
</script>
