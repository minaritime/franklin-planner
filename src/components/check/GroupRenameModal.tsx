import { Form, Input, Modal } from 'antd'
import EnterSubmit from '../EnterSubmit'
import { renameCheckGroup } from '../../data/checkActions'

interface GroupRenameModalProps {
  readonly name: string
  /** 겹치면 안 되는 다른 분류 이름 */
  readonly others: readonly string[]
  readonly onClose: () => void
}

export default function GroupRenameModal({ name, others, onClose }: GroupRenameModalProps) {
  const [form] = Form.useForm<{ name: string }>()
  const save = async (): Promise<void> => {
    const values = await form.validateFields()
    if (values.name.trim() !== name) renameCheckGroup(name, values.name)
    onClose()
  }
  return (
    <Modal open title="분류 이름 바꾸기" okText="저장" cancelText="취소" width={360} onOk={save} onCancel={onClose}>
      <EnterSubmit onSubmit={save} />
      <Form form={form} layout="vertical" requiredMark={false} style={{ marginTop: 16 }} initialValues={{ name }}>
        <Form.Item
          name="name"
          label="분류 이름"
          rules={[
            { required: true, whitespace: true, message: '이름을 입력해 주세요' },
            { validator: (_, v?: string) => (others.includes(v?.trim() ?? '') ? Promise.reject(new Error('이미 있는 분류입니다')) : Promise.resolve()) },
          ]}
        >
          <Input maxLength={20} autoFocus />
        </Form.Item>
      </Form>
    </Modal>
  )
}
