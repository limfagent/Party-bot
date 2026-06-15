

const fs = require('fs').promises
const path = require('path')

const DATA_DIR = path.join(__dirname, 'data')

let dirEnsured = false


async function ensureDataDir() {
  if (dirEnsured) return
  try {
    await fs.access(DATA_DIR)
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true })
  }
  dirEnsured = true
}

/**
 * Сохранение данных в JSON-файл
 * @param {string} key имя файла (без расширения)
 * @param {*} data данные для сохранения
 * @returns {boolean} true при успехе, false при ошибке
 */
async function saveData(key, data) {
  try {
    await ensureDataDir()
    const filePath = path.join(DATA_DIR, `${key}.json`)
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8')
    return true
  } catch (error) {
    console.error(`Ошибка сохранения ${key}:`, error.message)
    return false
  }
}

/**
 * Загрузка данных из JSON-файла
 * @param {string} key  имя файла 
 * @returns {*|null} данные или null, если файл не найден
 */
async function loadData(key) {
  try {
    const filePath = path.join(DATA_DIR, `${key}.json`)
    const data = await fs.readFile(filePath, 'utf-8')
    return JSON.parse(data)
  } catch (error) {
    if (error.code === 'ENOENT') {
      
      return null
    }
    
    console.error(`Ошибка чтения ${key}:`, error.message)
    return null
  }
}

module.exports = { saveData, loadData, ensureDataDir }
