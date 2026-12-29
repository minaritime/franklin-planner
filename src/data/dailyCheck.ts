import { addDays } from './logic'
import type { CheckDay, CheckItem, ClosedCheck, PlannerData } from './types'

export const RECENT_DAYS = 7
export const ALL_WEEKDAYS: readonly number[] = [1, 2, 3, 4, 5, 6, 0]
export const WEEKDAY_NAMES = ['일', '월', '화', '수', '목', '금', '토'] as const

type CheckData = Pick<PlannerData, 'checkItems' | 'checkDays'>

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

/** 처음 나온 순서대로 분류별로 묶는다. '분류 없음'은 맨 끝 */
export function groupChecks<T extends { readonly group?: string }>(items: readonly T[]): CheckGroup<T>[] {
  const names = [...new Set(items.map((i) => i.group))]
  const ordered = [...names.filter((n) => n !== undefined), ...names.filter((n) => n === undefined)]
  return ordered.map((name) => ({ name, items: items.filter((i) => i.group === name) }))
}

/** 화면에 나오는 순서 (분류끼리 모아서) */
export function liveCheckItems(items: readonly CheckItem[]): CheckItem[] {
  const sorted = items.filter((i) => !i.deleted).sort((a, b) => a.order - b.order)
  return groupChecks(sorted).flatMap((g) => g.items)
}

const isDue = (item: CheckItem, date: string): boolean =>
  item.startDate <= date && (item.weekdays === undefined || item.weekdays.includes(weekdayOf(date)))

/** 마무리한 날은 그때 남긴 기록을, 아니면 지금 항목으로 만든 목록을 준다 */
export function checksForDay(data: CheckData, date: string): DayChecks {
  const day = data.checkDays.find((d) => d.date === date)
  const items =
    day?.closedAt !== undefined && day.closedItems
      ? day.closedItems
      : liveCheckItems(data.checkItems)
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

/** 분류 묶음을 한 칸 위(-1)나 아래(1)로 */
export function moveGroup(items: readonly CheckItem[], name: string, step: -1 | 1, now: number): readonly CheckItem[] {
  const groups = groupChecks(liveCheckItems(items))
  const at = groups.findIndex((g) => g.name === name)
  const other = groups[at + step]
  if (at < 0 || other?.name === undefined) return items
  const swapped = groups.map((g, i) => (i === at ? other : i === at + step ? groups[at] : g))
  return reorderChecks(items, swapped.flatMap((g) => g.items.map((i) => i.id)), now)
}

/** 분류 이름을 바꾼다. to 가 없으면 분류만 떼고 항목은 남긴다 */
export function renameGroup(items: readonly CheckItem[], from: string, to: string | undefined, now: number): CheckItem[] {
  return items.map((i) => (i.group === from && !i.deleted ? { ...i, group: to, updatedAt: now } : i))
}

const sameDays = (a: readonly number[], b: readonly number[]): boolean => a.length === b.length && a.every((d) => b.includes(d))

export function weekdayLabel(weekdays: readonly number[] | undefined): string {
  if (weekdays === undefined || weekdays.length === ALL_WEEKDAYS.length) return '매일'
  if (sameDays(weekdays, [1, 2, 3, 4, 5])) return '월~금'
  return ALL_WEEKDAYS.filter((d) => weekdays.includes(d))
    .map((d) => WEEKDAY_NAMES[d])
    .join('·')
}
