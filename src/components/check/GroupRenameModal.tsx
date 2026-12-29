import { Form, Input, Modal } from 'antd'
import { renameCheckGroup } from '../../data/checkActions'

interface GroupRenameModalProps {
  readonly name: string
  readonly onClose: () => void
}

/** 이미 있는 이름으로 바꾸면 그 분류와 합쳐진다 */
export default function GroupRenameModal({ name, onClose }: GroupRenameModalProps) {
  const [form] = Form.useForm<{ name: string }>()
  const save = (values: { name: string }): void => {
    if (values.name.trim() !== name) renameCheckGroup(name, values.name)
    onClose()
  }
  return (
    <Modal open title="분류 이름 바꾸기" okText="저장" cancelText="취소" width={360} onOk={() => form.submit()} onCancel={onClose}>
      <Form form={form} layout="vertical" requiredMark={false} style={{ marginTop: 16 }} initialValues={{ name }} onFinish={save}>
        <Form.Item name="name" label="분류 이름" rules={[{ required: true, whitespace: true, message: '이름을 입력해 주세요' }]}>
          <Input maxLength={20} autoFocus />
        </Form.Item>
      </Form>
    </Modal>
  )
}
