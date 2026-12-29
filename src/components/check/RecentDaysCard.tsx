import { CheckOutlined } from '@ant-design/icons'
import { Card, theme } from 'antd'
import { WEEKDAY_NAMES, weekdayOf, type DayChecks } from '../../data/dailyCheck'
import { shortDate } from '../../utils/format'

interface RecentDaysCardProps {
  readonly days: readonly DayChecks[]
  readonly selected: string
  readonly onPick: (date: string) => void
}

function describe(day: DayChecks): string {
  if (day.closedAt !== undefined) return '마무리함'
  return day.items.length === 0 ? '항목 없음' : `${day.items.length}개 중 ${day.done}개 체크`
}

export default function RecentDaysCard({ days, selected, onPick }: RecentDaysCardProps) {
  const { token } = theme.useToken()
  return (
    <Card title="최근 7일" styles={{ body: { padding: 12 } }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 4 }}>
        {days.map((day) => {
          const isClosed = day.closedAt !== undefined
          const isSelected = day.date === selected
          return (
            <button
              key={day.date}
              type="button"
              className="num"
              aria-label={`${shortDate(day.date)} ${describe(day)}`}
              aria-current={isSelected ? 'date' : undefined}
              onClick={() => onPick(day.date)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
                padding: '6px 0',
                cursor: 'pointer',
                fontSize: 13,
                color: token.colorText,
                background: isClosed ? token.colorSuccessBg : 'transparent',
                border: `1px solid ${isSelected ? token.colorPrimary : 'transparent'}`,
                borderRadius: token.borderRadius,
              }}
            >
              <span style={{ fontSize: 12, color: token.colorTextSecondary }}>{WEEKDAY_NAMES[weekdayOf(day.date)]}</span>
              <span>{Number(day.date.slice(8))}</span>
              <span style={{ height: 20, fontSize: 12, color: isClosed ? token.colorSuccess : token.colorTextSecondary }}>
                {isClosed ? <CheckOutlined /> : day.items.length === 0 ? '-' : `${day.done}/${day.items.length}`}
              </span>
            </button>
          )
        })}
      </div>
    </Card>
  )
}
