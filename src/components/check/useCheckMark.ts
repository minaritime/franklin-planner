import { checksForDay, needsClosing, remaining } from '../../data/dailyCheck'
import { usePlanner } from '../../data/store'
import { useToday } from '../../hooks/useToday'

/** 메뉴에 붙일 antd Badge 값. 남은 개수, 다 체크했는데 마무리 전이면 점, 마무리하면 없음 */
export function useCheckMark(): { count: number; dot: boolean } {
  const day = checksForDay(usePlanner(), useToday())
  if (!needsClosing(day)) return { count: 0, dot: false }
  const left = remaining(day)
  return { count: left, dot: left === 0 }
}
