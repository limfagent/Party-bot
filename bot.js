

require('dotenv').config()
const { Telegraf, Markup } = require('telegraf')
const { saveData, loadData } = require('./storage')
const { addGuest, updateGuestStatus, deleteGuest } = require('./models/Guest')
const { addTask, updateTaskStatus, deleteTask } = require('./models/Task')
const { addExpense, deleteExpense, calculateBudget } = require('./models/Expense')
const { aggregatePreferences, isValidEmail, isValidDate } = require('./utils')


if (!process.env.BOT_TOKEN) {
  console.error('Ошибка: переменная BOT_TOKEN не задана. Создайте файл .env с BOT_TOKEN=ваш_токен')
  process.exit(1)
}

const bot = new Telegraf(process.env.BOT_TOKEN)

let guests = []
let tasks = []
let expenses = []
let settings = { budget: 0 }


async function init() {
  guests = (await loadData('guests')) || []
  tasks = (await loadData('tasks')) || []
  expenses = (await loadData('expenses')) || []
  settings = (await loadData('settings')) || { budget: 0 }
}



bot.start((ctx) => {
  ctx.reply(
    'Привет! Я бот для планирования вечеринок.\n\n' +
    'Используй /help для списка всех команд.'
  )
})


bot.help((ctx) => {
  ctx.reply(
    'Доступные команды:\n\n' +
    'Гости:\n' +
    '/addguest Имя Email — добавить гостя\n' +
    '/guests — список гостей\n\n' +
    'Задачи:\n' +
    '/addtask Название Дата Приоритет — добавить задачу\n' +
    '/tasks — список задач\n\n' +
    'Бюджет:\n' +
    '/addexpense Статья Сумма — добавить расход\n' +
    '/expenses — список расходов\n' +
    '/budget — информация о бюджете\n' +
    '/settings budget Сумма — установить бюджет\n\n' +
    'Предпочтения:\n' +
    '/preferences — агрегация предпочтений гостей'
  )
})


bot.command('addguest', async (ctx) => {
  const args = ctx.message.text.split(' ').slice(1)
  if (args.length < 2) {
    return ctx.reply('Формат: /addguest Имя Email')
  }
  const name = args[0]
  const email = args[1]

  if (!name || name.trim() === '') {
    return ctx.reply('Имя гостя не может быть пустым.')
  }
  if (!isValidEmail(email)) {
    return ctx.reply('Некорректный email. Формат: user@example.com')
  }

  guests = addGuest(guests, name, email)
  await saveData('guests', guests)
  ctx.reply(`✅ Гость "${name}" добавлен. Статус: отправлено.`)
})


bot.command('guests', (ctx) => {
  if (guests.length === 0) {
    return ctx.reply('Список гостей пуст.')
  }
  guests.forEach((g, i) => {
    ctx.reply(
      `${i + 1}. ${g.name} — ${g.status}`,
      Markup.inlineKeyboard([
        [
          Markup.button.callback('✅ Подтвердить', `confirm_guest:${g.id}`),
          Markup.button.callback('🗑 Удалить', `delete_guest:${g.id}`)
        ]
      ])
    )
  })
})


bot.command('addtask', async (ctx) => {
  const args = ctx.message.text.split(' ').slice(1)
  if (args.length < 3) {
    return ctx.reply('Формат: /addtask Название Дата Приоритет\nПример: /addtask Заказать декор 2026-06-20 высокий')
  }

  const priority = args[args.length - 1].toLowerCase()
  const date = args[args.length - 2]
  const title = args.slice(0, -2).join(' ')

  if (!title || title.trim() === '') {
    return ctx.reply('Название задачи не может быть пустым.')
  }
  if (!isValidDate(date)) {
    return ctx.reply('Некорректная дата. Формат: YYYY-MM-DD')
  }
  if (!['высокий', 'средний', 'низкий'].includes(priority)) {
    return ctx.reply('Приоритет: высокий, средний или низкий')
  }

  tasks = addTask(tasks, title, date, priority)
  await saveData('tasks', tasks)
  ctx.reply(`✅ Задача "${title}" добавлена. Дедлайн: ${date}. Приоритет: ${priority}.`)
})

bot.command('tasks', (ctx) => {
  if (tasks.length === 0) {
    return ctx.reply('Список задач пуст.')
  }

  const emoji = { 'высокий': '🔴', 'средний': '🟡', 'низкий': '🟢' }
  const inWork = tasks.filter(t => t.status === 'в работе')

  if (inWork.length === 0) {
    return ctx.reply('Все задачи выполнены!')
  }

  inWork.forEach((t, i) => {
    ctx.reply(
      `${i + 1}. ${emoji[t.priority] || '⚪'} ${t.title} — до ${t.dueDate} [${t.status}]`,
      Markup.inlineKeyboard([
        [
          Markup.button.callback('✅ Готово', `complete_task:${t.id}`),
          Markup.button.callback('🗑 Удалить', `delete_task:${t.id}`)
        ]
      ])
    )
  })
})


bot.command('addexpense', async (ctx) => {
  const args = ctx.message.text.split(' ').slice(1)
  if (args.length < 2) {
    return ctx.reply('Формат: /addexpense Статья Сумма\nПример: /addexpense Декор 8000')
  }

  const amount = Number(args[args.length - 1])
  const category = args.slice(0, -1).join(' ')

  if (!category || category.trim() === '') {
    return ctx.reply('Статья расхода не может быть пустой.')
  }
  if (isNaN(amount) || amount <= 0) {
    return ctx.reply('Сумма должна быть положительным числом.')
  }

  expenses = addExpense(expenses, category, amount)
  await saveData('expenses', expenses)
  ctx.reply(`✅ Расход "${category}" на сумму ${amount} руб. добавлен.`)
})


bot.command('expenses', (ctx) => {
  if (expenses.length === 0) {
    return ctx.reply('Список расходов пуст.')
  }
  const list = expenses.map((e, i) => `${i + 1}. ${e.category} — ${e.amount} руб. (${e.date})`).join('\n')
  ctx.reply(`💰 Расходы (${expenses.length}):\n${list}`)
})


bot.command('budget', (ctx) => {
  const budget = settings.budget || 0
  const { totalSpent, remaining } = calculateBudget(expenses, budget)
  const icon = remaining < 0 ? '⚠️' : '✅'
  ctx.reply(
    `💰 Бюджет: ${budget} руб.\n` +
    `💸 Потрачено: ${totalSpent} руб.\n` +
    `${icon} Остаток: ${remaining} руб.`
  )
})


bot.command('settings', async (ctx) => {
  const args = ctx.message.text.split(' ').slice(1)
  if (args.length < 2 || args[0] !== 'budget') {
    return ctx.reply('Формат: /settings budget Сумма')
  }
  const amount = Number(args[1])
  if (isNaN(amount) || amount <= 0) {
    return ctx.reply('Сумма должна быть положительным числом.')
  }
  settings.budget = amount
  await saveData('settings', settings)
  ctx.reply(`✅ Бюджет установлен: ${amount} руб.`)
})


bot.command('preferences', (ctx) => {
  if (guests.length === 0) {
    return ctx.reply('Сначала добавьте гостей командой /addguest')
  }
  const prefs = aggregatePreferences(guests)
  const music = prefs.music.length > 0 ? prefs.music.join(', ') : 'нет данных'
  const food = prefs.food.length > 0 ? prefs.food.join(', ') : 'нет данных'
  ctx.reply(
    `🎵 Популярная музыка: ${music}\n` +
    `🍕 Популярная еда: ${food}`
  )
})


bot.on('callback_query', async (ctx) => {
  const [action, id] = ctx.callbackQuery.data.split(':')
  const emptyKeyboard = { reply_markup: { inline_keyboard: [] } }

  switch (action) {
    case 'confirm_guest':
      guests = updateGuestStatus(guests, id, 'подтверждено')
      await saveData('guests', guests)
      await ctx.answerCbQuery('✅ Гость подтверждён')
      await ctx.editMessageText('✅ Гость подтверждён.', emptyKeyboard)
      break

    case 'delete_guest':
      guests = deleteGuest(guests, id)
      await saveData('guests', guests)
      await ctx.answerCbQuery('🗑 Гость удалён')
      await ctx.editMessageText('🗑 Гость удалён.', emptyKeyboard)
      break

    case 'complete_task':
      tasks = updateTaskStatus(tasks, id, 'готово')
      await saveData('tasks', tasks)
      await ctx.answerCbQuery('✅ Задача выполнена')
      await ctx.editMessageText('✅ Задача выполнена.', emptyKeyboard)
      break

    case 'delete_task':
      tasks = deleteTask(tasks, id)
      await saveData('tasks', tasks)
      await ctx.answerCbQuery('🗑 Задача удалена')
      await ctx.editMessageText('🗑 Задача удалена.', emptyKeyboard)
      break

    default:
      await ctx.answerCbQuery('Неизвестное действие')
      break
  }
})


init()
  .then(() => {
    bot.launch()
    console.log('Бот запущен')
  })
  .catch((err) => {
    console.error('Ошибка при запуске:', err)
    process.exit(1)
  })


process.on('unhandledRejection', (err) => {
  console.error('Необработанная ошибка:', err)
})


process.once('SIGINT', () => bot.stop('SIGINT'))
process.once('SIGTERM', () => bot.stop('SIGTERM'))
