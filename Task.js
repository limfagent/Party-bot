

const { generateId } = require('../utils')

/**
 * Добавление новой задачи
 * @param {Array} tasks текущий массив задач
 * @param {string} title название задачи
 * @param {string} dueDate дата выполнения (YYYY-MM-DD)
 * @param {string} priority приоритет: высокий/средний/низкий
 * @returns {Array} обновлённый массив задач
 */
function addTask(tasks, title, dueDate, priority) {
  const newTask = {
    id: generateId(),
    title: title,
    dueDate: dueDate,
    status: 'в работе',
    priority: priority
  }
  tasks.push(newTask)
  return tasks
}

/**
 * Обновление статуса задачи по ID
 * @param {Array} tasks текущий массив задач
 * @param {string} taskId ID задачи
 * @param {string} newStatus новый статус
 * @returns {Array} обновлённый массив задач
 */
function updateTaskStatus(tasks, taskId, newStatus) {
  const task = tasks.find(t => t.id === taskId)
  if (task) {
    task.status = newStatus
  }
  return tasks
}

/**
 * Удаление задачи по ID
 * @param {Array} tasks — текущий массив задач
 * @param {string} taskId — ID задачи
 * @returns {Array} обновлённый массив без удалённой задачи
 */
function deleteTask(tasks, taskId) {
  return tasks.filter(t => t.id !== taskId)
}

module.exports = { addTask, updateTaskStatus, deleteTask }
