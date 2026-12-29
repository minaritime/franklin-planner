import { ALL_WEEKDAYS, closeDay, groupNames, liveCheckItems, putGroups, removeGroup, renameGroup, reopenDay, reorderChecks, toggleCheck } from './dailyCheck'
import { newId, todayString } from './logic'
import { commit } from './store'

export interface CheckItemInput {
  readonly title: string
  readonly group?: string
  readonly weekdays: readonly number[]
}

/** 모든 요일이면 비워서 '매일'로 둔다 */
const normalize = ({ title, group, weekdays }: CheckItemInput) => ({
  title: title.trim(),
  group: group || undefined,
  weekdays: weekdays.length === ALL_WEEKDAYS.length ? undefined : weekdays,
})

export function saveCheckItem(id: string | null, input: CheckItemInput): void {
  commit((d) => {
    const updatedAt = Date.now()
    const fields = normalize(input)
    if (id !== null) return { ...d, checkItems: d.checkItems.map((c) => (c.id === id ? { ...c, ...fields, updatedAt } : c)) }
    const order = liveCheckItems(d).reduce((m, c) => Math.max(m, c.order), 0) + 1
    return { ...d, checkItems: [...d.checkItems, { ...fields, id: newId(), order, startDate: todayString(), updatedAt }] }
  })
}

export function removeCheckItem(id: string): void {
  commit((d) => ({
    ...d,
    checkItems: d.checkItems.map((c) => (c.id === id ? { ...c, deleted: true, updatedAt: Date.now() } : c)),
  }))
}

export function reorderCheckItems(orderedIds: readonly string[]): void {
  commit((d) => ({ ...d, checkItems: reorderChecks(d.checkItems, orderedIds, Date.now()) }))
}

export function addCheckGroup(name: string): void {
  commit((d) => ({ ...d, categories: putGroups(d.categories, [...groupNames(d), name.trim()], Date.now()) }))
}

export function reorderCheckGroups(names: readonly string[]): void {
  commit((d) => ({ ...d, categories: putGroups(d.categories, names, Date.now()) }))
}

export function renameCheckGroup(from: string, to: string): void {
  commit((d) => renameGroup(d, from, to.trim(), Date.now()))
}

export function removeCheckGroup(name: string): void {
  commit((d) => removeGroup(d, name, Date.now()))
}

export function toggleDayCheck(date: string, id: string): void {
  commit((d) => ({ ...d, checkDays: toggleCheck(d.checkDays, date, id, Date.now()) }))
}

export function finishDay(date: string): void {
  commit((d) => ({ ...d, checkDays: closeDay(d, date, Date.now()) }))
}

export function reopen(date: string): void {
  commit((d) => ({ ...d, checkDays: reopenDay(d.checkDays, date, Date.now()) }))
}
