import { addDays, newId } from './logic'
import type { Category, CheckDay, CheckItem, ClosedCheck, PlannerData } from './types'

export const RECENT_DAYS = 7
export const ALL_WEEKDAYS: readonly number[] = [1, 2, 3, 4, 5, 6, 0]
export const WEEKDAY_NAMES = ['일', '월', '화', '수', '목', '금', '토'] as const

type CheckData = Pick<PlannerData, 'categories' | 'checkItems' | 'checkDays'>

/** 어느 하루의 체크 상태 */
export interface DayChecks {
  readonly date: string
  readonly items: readonly ClosedCheck[]
  readonly done: number
  readonly closedAt?: number
}

export const weekdayOf = (date: string): number => new Date(`${date}T00:00:00Z`).getUTCDay()

export interface CheckGroup<T> {
  /** 없으면 '분류 없음' */
  readonly name?: string
  readonly items: readonly T[]
}

/** 받은 순서대로 분류별로 묶는다. '분류 없음'은 맨 끝 */
export function groupChecks<T extends { readonly group?: string }>(items: readonly T[]): CheckGroup<T>[] {
  const names = [...new Set(items.map((i) => i.group))]
  const ordered = [...names.filter((n) => n !== undefined), ...names.filter((n) => n === undefined)]
  return ordered.map((name) => ({ name, items: items.filter((i) => i.group === name) }))
}

const isCheckGroup = (c: Category): boolean => c.scope === 'check' && !c.deleted

/** 하루 체크 분류 이름 (화면 순서). 항목에만 적혀 있고 아직 등록 안 된 이름도 뒤에 붙인다 */
export function groupNames(data: Pick<CheckData, 'categories' | 'checkItems'>): string[] {
  const registered = data.categories.filter(isCheckGroup).sort((a, b) => a.order - b.order)
  const used = data.checkItems.filter((i) => !i.deleted).sort((a, b) => a.order - b.order)
  return [...new Set([...registered.map((c) => c.name), ...used.flatMap((i) => i.group ?? [])])]
}

/** 화면에 나오는 순서 (분류 순서대로, 분류 없음은 맨 끝) */
export function liveCheckItems(data: Pick<CheckData, 'categories' | 'checkItems'>): CheckItem[] {
  const names = groupNames(data)
  const rank = (i: CheckItem): number => (i.group === undefined ? names.length : names.indexOf(i.group))
  return data.checkItems.filter((i) => !i.deleted).sort((a, b) => rank(a) - rank(b) || a.order - b.order)
}

const isDue = (item: CheckItem, date: string): boolean =>
  item.startDate <= date && (item.weekdays === undefined || item.weekdays.includes(weekdayOf(date)))

/** 마무리한 날은 그때 남긴 기록을, 아니면 지금 항목으로 만든 목록을 준다 */
export function checksForDay(data: CheckData, date: string): DayChecks {
  const day = data.checkDays.find((d) => d.date === date)
  const items =
    day?.closedAt !== undefined && day.closedItems
      ? day.closedItems
      : liveCheckItems(data)
          .filter((i) => isDue(i, date))
          .map((i) => ({ id: i.id, title: i.title, group: i.group, done: day?.doneIds.includes(i.id) ?? false }))
  return { date, items, done: items.filter((i) => i.done).length, closedAt: day?.closedAt }
}

export const remaining = (day: DayChecks): number => day.items.length - day.done

export const needsClosing = (day: DayChecks): boolean => day.items.length > 0 && day.closedAt === undefined

/** 오늘까지 최근 7일 (오래된 날부터) */
export function recentDays(data: CheckData, today: string): DayChecks[] {
  return Array.from({ length: RECENT_DAYS }, (_, i) => checksForDay(data, addDays(today, i - RECENT_DAYS + 1)))
}

function putDay(days: readonly CheckDay[], next: CheckDay): CheckDay[] {
  return days.some((d) => d.date === next.date) ? days.map((d) => (d.date === next.date ? next : d)) : [...days, next]
}

/** 마무리한 날은 다시 열기 전까지 바뀌지 않는다 */
export function toggleCheck(days: readonly CheckDay[], date: string, id: string, now: number): readonly CheckDay[] {
  const day = days.find((d) => d.date === date)
  if (day?.closedAt !== undefined) return days
  const doneIds = day?.doneIds ?? []
  return putDay(days, { date, doneIds: doneIds.includes(id) ? doneIds.filter((d) => d !== id) : [...doneIds, id], updatedAt: now })
}

export function closeDay(data: CheckData, date: string, now: number): readonly CheckDay[] {
  const day = checksForDay(data, date)
  if (!needsClosing(day)) return data.checkDays
  return putDay(data.checkDays, {
    date,
    doneIds: day.items.filter((i) => i.done).map((i) => i.id),
    closedAt: now,
    closedItems: day.items,
    updatedAt: now,
  })
}

export function reopenDay(days: readonly CheckDay[], date: string, now: number): CheckDay[] {
  return days.map((d) => (d.date === date ? { date, doneIds: d.doneIds, updatedAt: now } : d))
}

/** 순서가 바뀐 항목만 새로 찍는다 */
export function reorderChecks(items: readonly CheckItem[], orderedIds: readonly string[], now: number): CheckItem[] {
  return items.map((item) => {
    const at = orderedIds.indexOf(item.id)
    return at < 0 || item.order === at + 1 ? item : { ...item, order: at + 1, updatedAt: now }
  })
}

/** 분류 이름을 받은 순서대로 등록한다. 없던 이름은 새로 만들고, 순서가 그대로인 것은 건드리지 않는다 */
export function putGroups(categories: readonly Category[], names: readonly string[], now: number): Category[] {
  const kept = categories.map((c) => {
    const at = isCheckGroup(c) ? names.indexOf(c.name) : -1
    return at < 0 || c.order === at + 1 ? c : { ...c, order: at + 1, updatedAt: now }
  })
  const made = names.flatMap((name, i): Category[] =>
    kept.some((c) => isCheckGroup(c) && c.name === name) ? [] : [{ id: newId(), name, color: 'blue', order: i + 1, scope: 'check', updatedAt: now }],
  )
  return [...kept, ...made]
}

/** 분류 이름을 바꾼다. 그 분류였던 항목도 같이 따라간다 */
export function renameGroup(data: PlannerData, from: string, to: string, now: number): PlannerData {
  return {
    ...data,
    categories: putGroups(data.categories, groupNames(data), now).map((c) => (isCheckGroup(c) && c.name === from ? { ...c, name: to, updatedAt: now } : c)),
    checkItems: data.checkItems.map((i) => (i.group === from && !i.deleted ? { ...i, group: to, updatedAt: now } : i)),
  }
}

/** 분류만 지운다. 항목은 '분류 없음'으로 남는다 */
export function removeGroup(data: PlannerData, name: string, now: number): PlannerData {
  return {
    ...data,
    categories: data.categories.map((c) => (isCheckGroup(c) && c.name === name ? { ...c, deleted: true, updatedAt: now } : c)),
    checkItems: data.checkItems.map((i) => (i.group === name && !i.deleted ? { ...i, group: undefined, updatedAt: now } : i)),
  }
}

const sameDays = (a: readonly number[], b: readonly number[]): boolean => a.length === b.length && a.every((d) => b.includes(d))

export function weekdayLabel(weekdays: readonly number[] | undefined): string {
  if (weekdays === undefined || weekdays.length === ALL_WEEKDAYS.length) return '매일'
  if (sameDays(weekdays, [1, 2, 3, 4, 5])) return '월~금'
  return ALL_WEEKDAYS.filter((d) => weekdays.includes(d))
    .map((d) => WEEKDAY_NAMES[d])
    .join('·')
}
