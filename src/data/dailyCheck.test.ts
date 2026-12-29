import { describe, expect, it } from 'vitest'
import { checksForDay, closeDay, groupChecks, groupNames, liveCheckItems, needsClosing, putGroups, recentDays, removeGroup, renameGroup, reopenDay, reorderChecks, toggleCheck, weekdayLabel } from './dailyCheck'
import { liveCategories } from '../components/calendar/colors'
import { mergeData } from './logic'
import { EMPTY_DATA, type Category, type CheckItem, type PlannerData } from './types'
import { restoreSnapshot } from './undo'
import { parsePlannerData } from './validate'

// 2026-12-29 은 화요일
const DAY = '2026-12-29'
const item = (id: string, order: number, more: Partial<CheckItem> = {}): CheckItem => ({ id, title: id, order, startDate: '2026-12-28', updatedAt: 1, ...more })
const base: PlannerData = { ...EMPTY_DATA, checkItems: [item('b', 2), item('a', 1), item('mon', 3, { weekdays: [1] })] }

describe('하루 체크', () => {
  it('그날 요일에 맞고 만든 날 이후인 항목만 순서대로 나온다', () => {
    expect(checksForDay(base, DAY).items.map((i) => i.id)).toEqual(['a', 'b'])
    expect(checksForDay(base, '2026-12-28').items.map((i) => i.id)).toEqual(['a', 'b', 'mon'])
    expect(checksForDay(base, '2026-12-27').items).toEqual([])
  })

  it('체크는 그날에만 남고 다음 날은 빈 칸이다', () => {
    const data = { ...base, checkDays: toggleCheck([], DAY, 'a', 5) }
    expect(checksForDay(data, DAY).done).toBe(1)
    expect(checksForDay(data, '2026-12-30').done).toBe(0)
    expect(toggleCheck(data.checkDays, DAY, 'a', 6)[0].doneIds).toEqual([])
  })

  it('마무리한 날은 항목을 지우거나 고쳐도 기록이 그대로고, 체크가 잠긴다', () => {
    const checked = { ...base, checkDays: toggleCheck([], DAY, 'a', 5) }
    const closed = { ...checked, checkDays: closeDay(checked, DAY, 9) }
    const changed = { ...closed, checkItems: [item('a', 1, { title: '새 이름' }), item('b', 2, { deleted: true })] }
    expect(checksForDay(changed, DAY)).toMatchObject({ done: 1, closedAt: 9, items: [{ title: 'a', done: true }, { title: 'b', done: false }] })
    expect(toggleCheck(closed.checkDays, DAY, 'b', 10)).toBe(closed.checkDays)
    const reopened = { ...changed, checkDays: reopenDay(closed.checkDays, DAY, 11) }
    expect(checksForDay(reopened, DAY)).toMatchObject({ done: 1, closedAt: undefined, items: [{ title: '새 이름' }] })
  })

  it('항목이 있었는데 안 닫은 날만 마무리가 필요하다', () => {
    expect(needsClosing(checksForDay(base, DAY))).toBe(true)
    expect(needsClosing(checksForDay(base, '2026-12-27'))).toBe(false)
    expect(needsClosing(checksForDay({ ...base, checkDays: closeDay(base, DAY, 9) }, DAY))).toBe(false)
  })

  it('최근 7일은 오늘로 끝난다', () => {
    const days = recentDays(base, DAY)
    expect([days.length, days[0].date, days[6].date]).toEqual([7, '2026-12-23', DAY])
  })

  it('순서가 바뀐 항목만 새로 찍는다', () => {
    const items = reorderChecks(base.checkItems, ['a', 'mon', 'b'], 9)
    expect(items.map((i) => [i.id, i.order, i.updatedAt])).toEqual([['b', 3, 9], ['a', 1, 1], ['mon', 2, 9]])
  })

  it('요일 이름', () => {
    expect([undefined, [5, 4, 3, 2, 1], [0, 1, 3]].map(weekdayLabel)).toEqual(['매일', '월~금', '월·수·일'])
  })
})

describe('하루 체크 분류', () => {
  const checkItems = [item('a', 1), item('b', 2, { group: '수업' }), item('c', 3, { group: '퇴근' }), item('d', 4, { group: '수업' })]
  const work: Category = { id: 'w', name: '학원', color: 'blue', order: 1, updatedAt: 1 }
  const data: PlannerData = { ...EMPTY_DATA, checkItems, categories: [work] }
  const shape = (d: PlannerData) => groupChecks(liveCheckItems(d)).map((g) => [g.name, g.items.map((i) => i.id).join('')])

  it('등록한 순서대로 모으고, 분류 없음은 맨 끝에 둔다', () => {
    expect(shape(data)).toEqual([['수업', 'bd'], ['퇴근', 'c'], [undefined, 'a']])
    const ordered = { ...data, categories: putGroups(data.categories, ['퇴근', '빈 분류', '수업'], 9) }
    expect(groupNames(ordered)).toEqual(['퇴근', '빈 분류', '수업'])
    expect(shape(ordered)).toEqual([['퇴근', 'c'], ['수업', 'bd'], [undefined, 'a']])
    expect(putGroups(ordered.categories, ['퇴근', '빈 분류', '수업'], 10)).toEqual(ordered.categories)
  })

  it('할일·일정의 분류와 섞이지 않는다', () => {
    const categories = putGroups([work], ['학원', '수업'], 9)
    expect(liveCategories(categories)).toEqual([work])
    expect(groupNames({ categories: [work], checkItems: [] })).toEqual([])
    expect(removeGroup({ ...data, categories }, '학원', 10).categories[0]).toBe(work)
  })

  it('이름을 바꾸거나 지워도 항목과 마무리한 날의 기록은 남는다', () => {
    expect(shape(renameGroup(data, '수업', '수업 끝', 9))[0]).toEqual(['수업 끝', 'bd'])
    const removed = removeGroup(renameGroup(data, '수업', '수업 끝', 9), '수업 끝', 10)
    expect(groupNames(removed)).toEqual(['퇴근'])
    expect(shape(removed)).toEqual([['퇴근', 'c'], [undefined, 'abd']])
    const closed = renameGroup({ ...data, checkDays: closeDay(data, DAY, 9) }, '수업', '다른 이름', 10)
    expect(checksForDay(closed, DAY).items[0].group).toBe('수업')
  })
})

describe('하루 체크 저장', () => {
  it('하루 체크가 없던 옛 저장값도 읽고, 틀린 항목만 버린다', () => {
    const old = { version: 1, tasks: [], events: [], notes: [], goals: [] }
    expect(parsePlannerData(old)).toMatchObject({ checkItems: [], checkDays: [] })
    const parsed = parsePlannerData({ ...old, checkItems: [item('a', 1), item('x', 1, { weekdays: [9] })], checkDays: [...closeDay(base, DAY, 9), { date: DAY }] })
    expect(parsed?.checkItems.map((i) => i.id)).toEqual(['a'])
    expect(parsed?.checkDays).toHaveLength(1)
  })

  it('나중에 고친 쪽으로 합치고, 되돌리면 그날 기록이 빈다', () => {
    const newer = { ...base, checkDays: toggleCheck([], DAY, 'b', 7) }
    expect(mergeData({ ...base, checkDays: toggleCheck([], DAY, 'a', 5) }, newer).checkDays[0].doneIds).toEqual(['b'])
    expect(restoreSnapshot(newer, base, newer, 9).checkDays).toEqual([{ date: DAY, doneIds: [], updatedAt: 9 }])
  })
})
