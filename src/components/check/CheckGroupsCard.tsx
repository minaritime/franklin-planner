import { MoreOutlined, PlusOutlined } from '@ant-design/icons'
import { App, Button, Card, Dropdown, Flex, Input, Typography } from 'antd'
import { useState } from 'react'
import { addCheckGroup, removeCheckGroup, reorderCheckGroups } from '../../data/checkActions'
import type { CheckItem } from '../../data/types'
import GroupRenameModal from './GroupRenameModal'
import { SortableList, SortableRow } from './SortableList'

interface CheckGroupsCardProps {
  readonly names: readonly string[]
  readonly items: readonly CheckItem[]
}

/** 하루 체크 분류를 써서 추가하고 관리하는 칸. 여기 있는 분류를 항목 추가·수정 창에서 고른다 */
export default function CheckGroupsCard({ names, items }: CheckGroupsCardProps) {
  const { message, modal } = App.useApp()
  const [text, setText] = useState('')
  const [renaming, setRenaming] = useState<string | null>(null)

  const add = (): void => {
    const name = text.trim()
    if (!name) return
    if (names.includes(name)) {
      message.warning('이미 있는 분류입니다')
      return
    }
    addCheckGroup(name)
    setText('')
  }
  const askRemove = (name: string): void => {
    modal.confirm({
      title: `'${name}' 분류를 지울까요?`,
      content: "이 분류였던 항목은 지워지지 않고 '분류 없음'이 됩니다.",
      okText: '지우기',
      cancelText: '취소',
      okButtonProps: { danger: true },
      onOk: () => removeCheckGroup(name),
    })
  }

  return (
    <Card title="분류">
      <Flex gap={8} style={{ marginBottom: names.length > 0 ? 12 : 0 }}>
        <Input
          aria-label="새 분류"
          placeholder="새 분류"
          value={text}
          maxLength={20}
          onChange={(e) => setText(e.target.value)}
          onPressEnter={(e) => {
            if (!e.nativeEvent.isComposing) add()
          }}
        />
        <Button icon={<PlusOutlined />} onClick={add}>
          추가
        </Button>
      </Flex>
      <SortableList ids={names} onReorder={reorderCheckGroups}>
        {names.map((name) => (
          <SortableRow key={name} id={name} label={name}>
            <Typography.Text ellipsis={{ tooltip: name }} style={{ flex: 1, minWidth: 0 }}>
              {name}
            </Typography.Text>
            <Typography.Text type="secondary" className="num" style={{ fontSize: 12, whiteSpace: 'nowrap' }}>
              {items.filter((i) => i.group === name).length}개
            </Typography.Text>
            <Dropdown
              trigger={['click']}
              menu={{
                items: [
                  { key: 'rename', label: '이름 바꾸기', onClick: () => setRenaming(name) },
                  { key: 'remove', label: '삭제', danger: true, onClick: () => askRemove(name) },
                ],
              }}
            >
              <Button type="text" size="small" icon={<MoreOutlined />} aria-label={`분류 ${name} 더보기`} />
            </Dropdown>
          </SortableRow>
        ))}
      </SortableList>
      {renaming !== null && <GroupRenameModal name={renaming} others={names.filter((n) => n !== renaming)} onClose={() => setRenaming(null)} />}
    </Card>
  )
}
