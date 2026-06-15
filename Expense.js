

const { generateId } = require('../utils')

/**
 * Добавление нового расхода
 * @param {Array} expenses  текущий массив расходов
 * @param {string} category статья расходов (декор, еда, подарки)
 * @param {number} amount сумма расхода
 * @param {string} [description] описание (необязательно)
 * @returns {Array} обновлённый массив расходов
 */
function addExpense(expenses, category, amount, description) {
  const newExpense = {
    id: generateId(),
    category: category,
    amount: Number(amount),
    date: new Date().toISOString().split('T')[0],
    description: description || ''
  }
  expenses.push(newExpense)
  return expenses
}

/**
 * Обновление данных расхода по ID
 * @param {Array} expenses текущий массив расходов
 * @param {string} expenseId ID расхода
 * @param {Object} newData новые данные (category, amount, description)
 * @returns {Array} обновлённый массив расходов
 */
function updateExpense(expenses, expenseId, newData) {
  const expense = expenses.find(e => e.id === expenseId)
  if (expense) {
    if (newData.category !== undefined) expense.category = newData.category
    if (newData.amount !== undefined && Number(newData.amount) > 0) {
      expense.amount = Number(newData.amount)
    }
    if (newData.description !== undefined) expense.description = newData.description
  }
  return expenses
}

/**
 * Удаление расхода по ID
 * @param {Array} expenses текущий массив расходов
 * @param {string} expenseId ID расхода
 * @returns {Array} обновлённый массив без удалённого расхода
 */
function deleteExpense(expenses, expenseId) {
  return expenses.filter(e => e.id !== expenseId)
}

/**
 * Расчёт бюджета: общая сумма расходов и остаток
 * @param {Array} expenses массив расходов
 * @param {number} totalBudget общий бюджет
 * @returns {Object} { totalSpent, remaining }
 */
function calculateBudget(expenses, totalBudget) {
  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0)
  const remaining = totalBudget - totalSpent
  return { totalSpent, remaining }
}

module.exports = { addExpense, updateExpense, deleteExpense, calculateBudget }
