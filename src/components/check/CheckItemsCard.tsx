import { MoreOutlined, PlusOutlined } from '@ant-design/icons'
import { App, Button, Card, Dropdown, Flex, Typography } from 'antd'
import { removeCheckItem, reorderCheckItems } from '../../data/checkActions'
import { groupChecks, weekdayLabel, type CheckGroup } from '../../data/dailyCheck'
import type { CheckItem } from '../../data/types'
import { NO_GROUP } from './groupName'
import { SortableList, SortableRow } from './SortableList'

interface CheckItemsCardProps {
  readonly items: readonly CheckItem[]
  /** 분류 안에서 더하면 그 분류를 넘긴다 */
  readonly onAdd: (group?: string) => void
  readonly onEdit: (item: CheckItem) => void
}

function ItemRow({ item, onEdit }: { item: CheckItem; onEdit: (item: CheckItem) => void }) {
  const { modal } = App.useApp()
  const askRemove = (): void => {
    modal.confirm({
      title: `'${item.title}' 항목을 지울까요?`,
      content: '마무리한 날의 기록은 남습니다.',
      okText: '지우기',
      cancelText: '취소',
      okButtonProps: { danger: true },
      onOk: () => removeCheckItem(item.id),
    })
  }
  return (
    <SortableRow id={item.id} label={item.title}>
      <Typography.Text ellipsis={{ tooltip: item.title }} style={{ flex: 1, minWidth: 0 }}>
        {item.title}
      </Typography.Text>
      <Typography.Text type="secondary" style={{ fontSize: 12, whiteSpace: 'nowrap' }}>
        {weekdayLabel(item.weekdays)}
      </Typography.Text>
      <Dropdown
        trigger={['click']}
        menu={{
          items: [
            { key: 'edit', label: '수정', onClick: () => onEdit(item) },
            { key: 'remove', label: '삭제', danger: true, onClick: askRemove },
          ],
        }}
      >
        <Button type="text" size="small" icon={<MoreOutlined />} aria-label={`${item.title} 더보기`} />
      </Dropdown>
    </SortableRow>
  )
}

export default function CheckItemsCard({ items, onAdd, onEdit }: CheckItemsCardProps) {
  const groups = groupChecks(items)
  const hasNamed = groups.some((g) => g.name !== undefined)
  // 끌어서 순서 바꾸기는 같은 분류 안에서만 된다. 분류를 옮기는 것은 수정 창에서
  const reorderIn = (group: CheckGroup<CheckItem>, ids: readonly string[]): void =>
    reorderCheckItems(groups.flatMap((g) => (g === group ? ids : g.items.map((i) => i.id))))

  return (
    <Card title="체크 항목" extra={<Button type="text" size="small" icon={<PlusOutlined />} aria-label="체크 항목 추가" onClick={() => onAdd()} />}>
      {items.length === 0 && <Typography.Text type="secondary">없음</Typography.Text>}
      <Flex vertical gap={16}>
        {groups.map((g) => (
          <div key={g.name ?? ''}>
            {hasNamed && (
              <Flex align="center" gap={8}>
                <Typography.Text strong type={g.name === undefined ? 'secondary' : undefined} ellipsis style={{ flex: 1, minWidth: 0 }}>
                  {g.name ?? NO_GROUP}
                </Typography.Text>
                <Button type="text" size="small" icon={<PlusOutlined />} aria-label={`${g.name ?? NO_GROUP}에 항목 추가`} onClick={() => onAdd(g.name)} />
              </Flex>
            )}
            <SortableList ids={g.items.map((i) => i.id)} onReorder={(ids) => reorderIn(g, ids)}>
              {g.items.map((item) => (
                <ItemRow key={item.id} item={item} onEdit={onEdit} />
              ))}
            </SortableList>
          </div>
        ))}
      </Flex>
    </Card>
  )
}
