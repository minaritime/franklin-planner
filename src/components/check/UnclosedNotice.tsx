import { Alert, Button } from 'antd'
import { checksForDay, needsClosing, remaining } from '../../data/dailyCheck'
import { addDays } from '../../data/logic'
import { usePlanner } from '../../data/store'
import { navigate } from '../../hooks/useHashRoute'

/** 어제 하루 체크를 안 닫았을 때만 보인다 */
export default function UnclosedNotice({ today }: { today: string }) {
  const yesterday = checksForDay(usePlanner(), addDays(today, -1))
  if (!needsClosing(yesterday)) return null
  const left = remaining(yesterday)
  return (
    <Alert
      type="warning"
      showIcon
      style={{ marginBottom: 16 }}
      title={`어제 하루 체크를 마무리하지 않았습니다${left > 0 ? ` (${left}개 남음)` : ''}`}
      action={
        <Button size="small" onClick={() => navigate({ page: 'check', date: yesterday.date })}>
          어제 열기
        </Button>
      }
    />
  )
}
