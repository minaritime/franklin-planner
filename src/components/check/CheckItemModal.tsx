import { Checkbox, Form, Input, Modal, Select } from 'antd'
import { saveCheckItem, type CheckItemInput } from '../../data/checkActions'
import { ALL_WEEKDAYS, WEEKDAY_NAMES } from '../../data/dailyCheck'
import EnterSubmit from '../EnterSubmit'
import type { CheckItem } from '../../data/types'

interface CheckItemModalProps {
  readonly open: boolean
  /** null 이면 새 항목 */
  readonly item: CheckItem | null
  /** 새 항목에 미리 넣어 둘 분류 */
  readonly defaultGroup?: string
  /** 고를 수 있는 분류 이름 */
  readonly groups: readonly string[]
  readonly onClose: () => void
}

const OPTIONS = ALL_WEEKDAYS.map((d) => ({ value: d, label: WEEKDAY_NAMES[d] }))

/** 열 때마다 key 를 바꿔 새로 만들어 쓴다 */
export default function CheckItemModal({ open, item, defaultGroup, groups, onClose }: CheckItemModalProps) {
  const [form] = Form.useForm<CheckItemInput>()
  const save = async (): Promise<void> => {
    saveCheckItem(item?.id ?? null, await form.validateFields())
    onClose()
  }
  return (
    <Modal
      open={open}
      title={item ? '체크 항목 수정' : '체크 항목 추가'}
      okText={item ? '저장' : '추가'}
      cancelText="취소"
      width={420}
      onOk={save}
      onCancel={onClose}
    >
      <EnterSubmit active={open} onSubmit={save} />
      <Form
        form={form}
        layout="vertical"
        requiredMark={false}
        style={{ marginTop: 16 }}
        initialValues={{ title: item?.title ?? '', group: item ? item.group : defaultGroup, weekdays: item?.weekdays ?? ALL_WEEKDAYS }}
      >
        <Form.Item name="title" label="이름" rules={[{ required: true, whitespace: true, message: '이름을 입력해 주세요' }]}>
          <Input maxLength={60} autoFocus />
        </Form.Item>
        <Form.Item name="group" label="분류">
          <Select
            allowClear
            placeholder="분류 없음"
            notFoundContent="등록한 분류 없음"
            options={groups.map((g) => ({ value: g }))}
          />
        </Form.Item>
        <Form.Item name="weekdays" label="요일" rules={[{ required: true, type: 'array', min: 1, message: '요일을 하나 이상 골라 주세요' }]}>
          <Checkbox.Group options={OPTIONS} />
        </Form.Item>
      </Form>
    </Modal>
  )
}
