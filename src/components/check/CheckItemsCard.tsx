import { HolderOutlined, MoreOutlined, PlusOutlined } from '@ant-design/icons'
import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { App, Button, Card, Dropdown, Flex, Typography } from 'antd'
import { removeCheckItem, reorderCheckItems } from '../../data/checkActions'
import { weekdayLabel } from '../../data/dailyCheck'
import type { CheckItem } from '../../data/types'

interface CheckItemsCardProps {
  readonly items: readonly CheckItem[]
  readonly onAdd: () => void
  readonly onEdit: (item: CheckItem) => void
}

const DRAG_DISTANCE = 4

function ItemRow({ item, onEdit }: { item: CheckItem; onEdit: (item: CheckItem) => void }) {
  const { modal } = App.useApp()
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: item.id })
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
    <Flex ref={setNodeRef} align="center" gap={8} style={{ padding: '4px 0', transform: CSS.Translate.toString(transform), transition }}>
      <Button
        type="text"
        size="small"
        icon={<HolderOutlined />}
        {...attributes}
        {...listeners}
        aria-label={`${item.title} 순서 바꾸기`}
        style={{ cursor: 'grab', touchAction: 'none' }}
      />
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
    </Flex>
  )
}

export default function CheckItemsCard({ items, onAdd, onEdit }: CheckItemsCardProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: DRAG_DISTANCE } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const ids = items.map((i) => i.id)
  const onDragEnd = ({ active, over }: DragEndEvent): void => {
    if (!over || active.id === over.id) return
    reorderCheckItems(arrayMove(ids, ids.indexOf(String(active.id)), ids.indexOf(String(over.id))))
  }
  return (
    <Card title="체크 항목" extra={<Button type="text" size="small" icon={<PlusOutlined />} aria-label="체크 항목 추가" onClick={onAdd} />}>
      {items.length === 0 && <Typography.Text type="secondary">없음</Typography.Text>}
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={ids} strategy={verticalListSortingStrategy}>
          {items.map((item) => (
            <ItemRow key={item.id} item={item} onEdit={onEdit} />
          ))}
        </SortableContext>
      </DndContext>
    </Card>
  )
}
