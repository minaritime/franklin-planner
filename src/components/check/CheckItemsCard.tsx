import { HolderOutlined, MoreOutlined, PlusOutlined } from '@ant-design/icons'
import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { App, Button, Card, Dropdown, Flex, Typography } from 'antd'
import { useState } from 'react'
import { moveCheckGroup, removeCheckItem, renameCheckGroup, reorderCheckItems } from '../../data/checkActions'
import { groupChecks, weekdayLabel, type CheckGroup } from '../../data/dailyCheck'
import type { CheckItem } from '../../data/types'
import GroupRenameModal from './GroupRenameModal'
import { NO_GROUP } from './groupName'

interface CheckItemsCardProps {
  readonly items: readonly CheckItem[]
  /** 분류 안에서 더하면 그 분류를 넘긴다 */
  readonly onAdd: (group?: string) => void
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

interface GroupHeadProps {
  readonly name: string
  readonly isFirst: boolean
  readonly isLast: boolean
  readonly onAdd: () => void
  readonly onRename: () => void
}

function GroupHead({ name, isFirst, isLast, onAdd, onRename }: GroupHeadProps) {
  return (
    <Flex align="center" gap={8}>
      <Typography.Text strong ellipsis={{ tooltip: name }} style={{ flex: 1, minWidth: 0 }}>
        {name}
      </Typography.Text>
      <Dropdown
        trigger={['click']}
        menu={{
          items: [
            { key: 'add', label: '항목 추가', onClick: onAdd },
            { key: 'rename', label: '이름 바꾸기', onClick: onRename },
            { key: 'up', label: '위로', disabled: isFirst, onClick: () => moveCheckGroup(name, -1) },
            { key: 'down', label: '아래로', disabled: isLast, onClick: () => moveCheckGroup(name, 1) },
            { key: 'clear', label: '분류 없애기 (항목은 남김)', onClick: () => renameCheckGroup(name, undefined) },
          ],
        }}
      >
        <Button type="text" size="small" icon={<MoreOutlined />} aria-label={`분류 ${name} 더보기`} />
      </Dropdown>
    </Flex>
  )
}

/** 끌어서 순서 바꾸기는 같은 분류 안에서만 된다. 분류를 옮기는 것은 수정 창에서 */
function GroupRows({ group, onEdit, onReorder }: { group: CheckGroup<CheckItem>; onEdit: (item: CheckItem) => void; onReorder: (ids: string[]) => void }) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: DRAG_DISTANCE } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const ids = group.items.map((i) => i.id)
  const onDragEnd = ({ active, over }: DragEndEvent): void => {
    if (!over || active.id === over.id) return
    onReorder(arrayMove(ids, ids.indexOf(String(active.id)), ids.indexOf(String(over.id))))
  }
  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        {group.items.map((item) => (
          <ItemRow key={item.id} item={item} onEdit={onEdit} />
        ))}
      </SortableContext>
    </DndContext>
  )
}

export default function CheckItemsCard({ items, onAdd, onEdit }: CheckItemsCardProps) {
  const [renaming, setRenaming] = useState<string | null>(null)
  const groups = groupChecks(items)
  const named = groups.flatMap((g) => g.name ?? [])
  const reorderIn = (group: CheckGroup<CheckItem>, ids: string[]): void =>
    reorderCheckItems(groups.flatMap((g) => (g === group ? ids : g.items.map((i) => i.id))))

  return (
    <Card title="체크 항목" extra={<Button type="text" size="small" icon={<PlusOutlined />} aria-label="체크 항목 추가" onClick={() => onAdd()} />}>
      {items.length === 0 && <Typography.Text type="secondary">없음</Typography.Text>}
      <Flex vertical gap={16}>
        {groups.map((g) => (
          <div key={g.name ?? ''}>
            {g.name !== undefined && (
              <GroupHead
                name={g.name}
                isFirst={g.name === named[0]}
                isLast={g.name === named.at(-1)}
                onAdd={() => onAdd(g.name)}
                onRename={() => setRenaming(g.name ?? null)}
              />
            )}
            {g.name === undefined && named.length > 0 && <Typography.Text type="secondary">{NO_GROUP}</Typography.Text>}
            <GroupRows group={g} onEdit={onEdit} onReorder={(ids) => reorderIn(g, ids)} />
          </div>
        ))}
      </Flex>
      {renaming !== null && <GroupRenameModal name={renaming} onClose={() => setRenaming(null)} />}
    </Card>
  )
}
