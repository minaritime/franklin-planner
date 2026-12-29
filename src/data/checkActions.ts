import { ALL_WEEKDAYS, closeDay, liveCheckItems, moveGroup, renameGroup, reopenDay, reorderChecks, toggleCheck } from './dailyCheck'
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
  group: group?.trim() || undefined,
  weekdays: weekdays.length === ALL_WEEKDAYS.length ? undefined : weekdays,
})

export function saveCheckItem(id: string | null, input: CheckItemInput): void {
  commit((d) => {
    const updatedAt = Date.now()
    const fields = normalize(input)
    if (id !== null) return { ...d, checkItems: d.checkItems.map((c) => (c.id === id ? { ...c, ...fields, updatedAt } : c)) }
    const order = liveCheckItems(d.checkItems).reduce((m, c) => Math.max(m, c.order), 0) + 1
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

export function moveCheckGroup(name: string, step: -1 | 1): void {
  commit((d) => ({ ...d, checkItems: moveGroup(d.checkItems, name, step, Date.now()) }))
}

/** to 가 비면 분류만 없앤다 */
export function renameCheckGroup(from: string, to: string | undefined): void {
  commit((d) => ({ ...d, checkItems: renameGroup(d.checkItems, from, to?.trim() || undefined, Date.now()) }))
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
