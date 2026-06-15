

const { generateId } = require('../utils')

/**
 * Добавление нового гостя в список
 * @param {Array} guests текущий массив гостей
 * @param {string} name имя гостя
 * @param {string} email email для связи
 * @returns {Array} обновлённый массив гостей
*/
function addGuest(guests, name, email) {
  const newGuest = {
    id: generateId(),
    name: name,
    email: email,
    status: 'отправлено',
    preferences: { music: [], food: [], theme: '' }
  }
  guests.push(newGuest)
  return guests
}

/**
 * Обновление статуса гостя по ID
 * @param {Array} guests текущий массив гостей
 * @param {string} guestId ID гостя
 * @param {string} newStatus новый статус
 * @returns {Array} обновлённый массив гостей
 */
function updateGuestStatus(guests, guestId, newStatus) {
  const guest = guests.find(g => g.id === guestId)
  if (guest) {
    guest.status = newStatus
  }
  return guests
}

/**
 * Удаление гостя по ID
 * @param {Array} guests текущий массив гостей
 * @param {string} guestId ID гостя
 * @returns {Array} обновлённый массив без удалённого гостя
 */
function deleteGuest(guests, guestId) {
  return guests.filter(g => g.id !== guestId)
}

module.exports = { addGuest, updateGuestStatus, deleteGuest }
