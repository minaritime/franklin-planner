import { LeftOutlined, RightOutlined } from '@ant-design/icons'
import { Button, DatePicker, Flex, Grid, Typography } from 'antd'
import dayjs from 'dayjs'
import type { ReactNode } from 'react'
import { addDays, dDay } from '../data/logic'
import { fromDayjs, longDate } from '../utils/format'

interface DayHeaderProps {
  readonly date: string
  readonly today: string
  readonly onGo: (date: string) => void
  /** 날짜 버튼 오른쪽에 붙일 것 */
  readonly children?: ReactNode
}

function relativeDay(days: number): string {
  if (days === 1) return '내일'
  if (days === -1) return '어제'
  return days > 0 ? `${days}일 뒤` : `${-days}일 전`
}

/** 날짜 제목과 날짜 옮기기. 계획·하루 체크 화면이 같이 쓴다 */
export default function DayHeader({ date, today, onGo, children }: DayHeaderProps) {
  const isWide = Grid.useBreakpoint().md ?? true
  return (
    <Flex justify="space-between" align="center" wrap gap={16} style={{ marginBottom: 24 }}>
      <Flex align="baseline" gap={8}>
        <Typography.Title level={4} style={{ margin: 0 }}>
          {longDate(date)}
        </Typography.Title>
        {date !== today && (
          <Typography.Text type="secondary" className="num">
            {relativeDay(dDay(date, today))}
          </Typography.Text>
        )}
      </Flex>
      <Flex gap={8} wrap>
        <Button icon={<LeftOutlined />} aria-label="전날" onClick={() => onGo(addDays(date, -1))} />
        <Button disabled={date === today} onClick={() => onGo(today)}>
          오늘
        </Button>
        <Button icon={<RightOutlined />} aria-label="다음날" onClick={() => onGo(addDays(date, 1))} />
        {isWide && (
          <DatePicker value={dayjs(date)} allowClear={false} onChange={(v) => onGo(fromDayjs(v) ?? date)} style={{ width: 132 }} />
        )}
        {children}
      </Flex>
    </Flex>
  )
}
