
/**
 * Агрегация предпочтений гостей: подсчёт топ-3 музыки и еды
 * @param {Array} guests массив гостей с предпочтениями
 * @returns {Object} { music: [топ-3 жанров], food: [топ-3 блюд] }
 */
function aggregatePreferences(guests) {
  const musicCount = {}
  const foodCount = {}

  guests.forEach(guest => {
    if (guest.preferences && guest.preferences.music) {
      guest.preferences.music.forEach(genre => {
        musicCount[genre] = (musicCount[genre] || 0) + 1
      })
    }
    if (guest.preferences && guest.preferences.food) {
      guest.preferences.food.forEach(dish => {
        foodCount[dish] = (foodCount[dish] || 0) + 1
      })
    }
  })

  const topMusic = Object.entries(musicCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(entry => entry[0])

  const topFood = Object.entries(foodCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(entry => entry[0])

  return { music: topMusic, food: topFood }
}

/**
 * Проверка корректности email
 * @param {string} email email для проверки
 * @returns {boolean} true, если email корректен
 */
function isValidEmail(email) {
  if (!email || typeof email !== 'string') return false
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return re.test(email)
}

/**
 * Проверка корректности даты в формате YYYY-MM-DD
 * @param {string} dateString дата для проверки
 * @returns {boolean} true, если дата корректна и соответствует формату
 */
function isValidDate(dateString) {
  if (!dateString || typeof dateString !== 'string') return false

  const dateRegex = /^\d{4}-\d{2}-\d{2}$/
  if (!dateRegex.test(dateString)) return false

  const date = new Date(dateString)
  if (isNaN(date.getTime())) return false

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}` === dateString
}

/**
 * Сортировка задач по дате выполнения
 * @param {Array} tasks массив задач
 * @returns {Array} новый массив, отсортированный по дате
 */
function sortTasksByDate(tasks) {
  return [...tasks].sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
}

/**
 * Сортировка задач по приоритету (высокий, средний, низкий)
 * @param {Array} tasks массив задач
 * @returns {Array} новый массив, отсортированный по приоритету
 */
function sortTasksByPriority(tasks) {
  const priorityOrder = { 'высокий': 0, 'средний': 1, 'низкий': 2 }
  return [...tasks].sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority])
}

/**
 * Фильтрация задач по статусу
 * @param {Array} tasks массив задач
 * @param {string} status статус для фильтрации
 * @returns {Array} задачи с указанным статусом
 */
function filterTasksByStatus(tasks, status) {
  return tasks.filter(t => t.status === status)
}

/**
 * Поиск задач по ключевому слову в названии
 * @param {Array} tasks массив задач
 * @param {string} keyword ключевое слово для поиска
 * @returns {Array} задачи, содержащие ключевое слово
 */
function searchTasks(tasks, keyword) {
  if (!keyword || typeof keyword !== 'string') return tasks
  const lower = keyword.toLowerCase()
  return tasks.filter(t => t.title.toLowerCase().includes(lower))
}

/**
 * Генерация уникального ID на основе времени и случайного числа
 * @returns {string} уникальный идентификатор
 */
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
}

module.exports = {
  aggregatePreferences,
  isValidEmail,
  isValidDate,
  sortTasksByDate,
  sortTasksByPriority,
  filterTasksByStatus,
  searchTasks,
  generateId
}
