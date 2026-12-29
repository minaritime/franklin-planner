import { CheckOutlined, PlusOutlined } from '@ant-design/icons'
import { Button, Card, Checkbox, Empty, Flex, Popconfirm, Progress, Tag, theme, Typography } from 'antd'
import dayjs from 'dayjs'
import { finishDay, reopen, toggleDayCheck } from '../../data/checkActions'
import { groupChecks, remaining, type CheckGroup, type DayChecks } from '../../data/dailyCheck'
import type { ClosedCheck } from '../../data/types'
import { NO_GROUP } from './groupName'

interface CheckCardProps {
  readonly day: DayChecks
  readonly today: string
  /** 등록한 항목이 하나도 없는지 (그날만 없는 것과 구분) */
  readonly hasNoItems: boolean
  readonly onAdd: () => void
}

function closedText(date: string, closedAt: number): string {
  const at = dayjs(closedAt)
  return at.format(at.format('YYYY-MM-DD') === date ? 'HH:mm' : 'M/D HH:mm')
}

function CloseRow({ day }: { day: DayChecks }) {
  const left = remaining(day)
  if (day.closedAt !== undefined) {
    return (
      <Flex justify="flex-end" align="center" gap={8}>
        <Tag color="success" className="num" style={{ margin: 0 }}>
          {closedText(day.date, day.closedAt)} 마무리
        </Tag>
        <Button onClick={() => reopen(day.date)}>다시 열기</Button>
      </Flex>
    )
  }
  return (
    <Flex justify="flex-end">
      <Popconfirm
        title={`${left}개가 남았습니다`}
        description="그대로 마무리할까요?"
        okText="마무리"
        cancelText="취소"
        okButtonProps={{ autoFocus: true }}
        destroyOnHidden
        disabled={left === 0}
        onConfirm={() => finishDay(day.date)}
      >
        <Button type="primary" onClick={left === 0 ? () => finishDay(day.date) : undefined}>
          하루 마무리
        </Button>
      </Popconfirm>
    </Flex>
  )
}

interface GroupSectionProps {
  readonly group: CheckGroup<ClosedCheck>
  readonly date: string
  readonly isLocked: boolean
  /** 분류를 하나도 안 쓰면 제목 줄 없이 목록만 */
  readonly hasTitle: boolean
}

function GroupSection({ group, date, isLocked, hasTitle }: GroupSectionProps) {
  const { token } = theme.useToken()
  const name = group.name ?? NO_GROUP
  const done = group.items.filter((i) => i.done).length
  const isDone = done === group.items.length
  return (
    <section aria-label={hasTitle ? name : undefined}>
      {hasTitle && (
        <Flex justify="space-between" align="baseline" gap={8} style={{ paddingBottom: 4, borderBottom: `1px solid ${token.colorSplit}` }}>
          <Typography.Text strong type={group.name === undefined ? 'secondary' : undefined} style={{ overflowWrap: 'anywhere' }}>
            {name}
          </Typography.Text>
          <Typography.Text type={isDone ? 'success' : 'secondary'} className="num" style={{ fontSize: 12, whiteSpace: 'nowrap' }}>
            {isDone && <CheckOutlined style={{ marginInlineEnd: 4 }} />}
            {done}/{group.items.length}
          </Typography.Text>
        </Flex>
      )}
      <Flex vertical>
        {group.items.map((item) => (
          <Checkbox
            key={item.id}
            checked={item.done}
            disabled={isLocked}
            onChange={() => toggleDayCheck(date, item.id)}
            style={{ padding: '10px 0', width: '100%' }}
          >
            <Typography.Text type={item.done || isLocked ? 'secondary' : undefined} style={{ overflowWrap: 'anywhere' }}>
              {item.title}
            </Typography.Text>
          </Checkbox>
        ))}
      </Flex>
    </section>
  )
}

export default function CheckCard({ day, today, hasNoItems, onAdd }: CheckCardProps) {
  const total = day.items.length
  const groups = groupChecks(day.items)
  const hasTitle = groups.some((g) => g.name !== undefined)
  const isFuture = day.date > today
  const isLocked = isFuture || day.closedAt !== undefined
  return (
    <Card
      title="하루 체크"
      extra={
        total > 0 && (
          <Typography.Text type="secondary" className="num">
            {day.done} / {total}
          </Typography.Text>
        )
      }
    >
      {total === 0 ? (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={hasNoItems ? '체크 항목 없음' : '이 날은 확인할 항목 없음'} style={{ margin: '32px 0' }}>
          {hasNoItems && (
            <Button type="primary" icon={<PlusOutlined />} onClick={onAdd}>
              항목 추가
            </Button>
          )}
        </Empty>
      ) : (
        <Flex vertical gap={16}>
          <Progress percent={Math.round((day.done / total) * 100)} showInfo={false} status={day.done === total ? 'success' : 'normal'} />
          {groups.map((g) => (
            <GroupSection key={g.name ?? ''} group={g} date={day.date} isLocked={isLocked} hasTitle={hasTitle} />
          ))}
          {!isFuture && <CloseRow day={day} />}
        </Flex>
      )}
    </Card>
  )
}
