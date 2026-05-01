<template>
  <div class="category-item">
    <div
      class="flex items-center justify-between p-4 rounded-xl transition-all duration-300"
      :style="getContainerStyle"
    >
      <div class="flex items-center space-x-4">
        <button
          v-if="category.children && category.children.length > 0"
          @click="isExpanded = !isExpanded"
          class="w-8 h-8 flex items-center justify-center transition-all duration-300 rounded-lg"
          :style="getExpandButtonStyle"
        >
          ▶
        </button>
        <span
          v-else
          class="w-8"
        ></span>
        <div
          class="w-10 h-10 rounded-xl flex items-center justify-center text-xl shadow-lg"
          :style="getCategoryIconStyle"
        >
          {{ getCategoryIcon(category.id) }}
        </div>
        <span class="font-semibold" :style="softGoldText">{{ category.name }}</span>
        <span class="text-xs opacity-50" :style="softGoldText">
          ({{ category.children ? category.children.length : 0 }} 个子分类)
        </span>
      </div>
      <div class="flex items-center space-x-3">
        <button
          @click="$emit('add-child', category.id)"
          class="text-xs px-3 py-1.5 rounded-md font-medium transition-all duration-300"
          :style="miniGoldButtonStyle"
        >
          + 子分类
        </button>
        <button
          @click="$emit('edit', category)"
          class="text-xs opacity-70 hover:opacity-100 transition-opacity"
          :style="softGoldText"
        >
          编辑
        </button>
        <button
          @click="$emit('delete', category)"
          class="text-xs opacity-70 hover:opacity-100 transition-opacity"
          :style="dangerTextStyle"
        >
          删除
        </button>
      </div>
    </div>

    <!-- 子分类 -->
    <div v-if="isExpanded && category.children && category.children.length > 0" class="mt-2">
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
import { ref, computed } from 'vue'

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

// 奢华样式
const softGoldText = {
  color: '#E8D5B7'
}

const dangerTextStyle = {
  color: '#FF6B6B'
}

const miniGoldButtonStyle = {
  background: 'linear-gradient(135deg, rgba(255, 215, 0, 0.2) 0%, rgba(255, 165, 0, 0.2) 100%)',
  color: '#FFD700',
  border: '1px solid rgba(255, 215, 0, 0.3)'
}

const getContainerStyle = computed(() => {
  return {
    marginLeft: props.level * 24 + 'px',
    background: 'rgba(255, 215, 0, 0.02)',
    border: '1px solid rgba(255, 215, 0, 0.08)',
    boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.02)'
  }
})

const getExpandButtonStyle = computed(() => {
  return {
    color: '#FFD700',
    background: 'rgba(255, 215, 0, 0.1)',
    border: '1px solid rgba(255, 215, 0, 0.2)',
    transform: isExpanded.value ? 'rotate(90deg)' : 'rotate(0deg)'
  }
})

const getCategoryIconStyle = computed(() => {
  if (props.category.type === 'expense') {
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
})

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
