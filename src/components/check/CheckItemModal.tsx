import { Checkbox, Form, Input, Modal } from 'antd'
import { saveCheckItem, type CheckItemInput } from '../../data/checkActions'
import { ALL_WEEKDAYS, WEEKDAY_NAMES } from '../../data/dailyCheck'
import type { CheckItem } from '../../data/types'

interface CheckItemModalProps {
  readonly open: boolean
  /** null 이면 새 항목 */
  readonly item: CheckItem | null
  readonly onClose: () => void
}

const OPTIONS = ALL_WEEKDAYS.map((d) => ({ value: d, label: WEEKDAY_NAMES[d] }))

/** 열 때마다 key 를 바꿔 새로 만들어 쓴다 */
export default function CheckItemModal({ open, item, onClose }: CheckItemModalProps) {
  const [form] = Form.useForm<CheckItemInput>()
  const save = (values: CheckItemInput): void => {
    saveCheckItem(item?.id ?? null, values)
    onClose()
  }
  return (
    <Modal
      open={open}
      title={item ? '체크 항목 수정' : '체크 항목 추가'}
      okText={item ? '저장' : '추가'}
      cancelText="취소"
      width={420}
      onOk={() => form.submit()}
      onCancel={onClose}
    >
      <Form
        form={form}
        layout="vertical"
        requiredMark={false}
        style={{ marginTop: 16 }}
        initialValues={{ title: item?.title ?? '', weekdays: item?.weekdays ?? ALL_WEEKDAYS }}
        onFinish={save}
      >
        <Form.Item name="title" label="이름" rules={[{ required: true, whitespace: true, message: '이름을 입력해 주세요' }]}>
          <Input maxLength={60} autoFocus />
        </Form.Item>
        <Form.Item name="weekdays" label="요일" rules={[{ required: true, type: 'array', min: 1, message: '요일을 하나 이상 골라 주세요' }]}>
          <Checkbox.Group options={OPTIONS} />
        </Form.Item>
      </Form>
    </Modal>
  )
}
