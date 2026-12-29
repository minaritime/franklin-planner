import { Col, Flex, Row } from 'antd'
import { useMemo, useState } from 'react'
import CheckCard from '../components/check/CheckCard'
import CheckItemModal from '../components/check/CheckItemModal'
import CheckItemsCard from '../components/check/CheckItemsCard'
import RecentDaysCard from '../components/check/RecentDaysCard'
import UnclosedNotice from '../components/check/UnclosedNotice'
import DayHeader from '../components/DayHeader'
import { checksForDay, liveCheckItems, recentDays } from '../data/dailyCheck'
import { usePlanner } from '../data/store'
import type { CheckItem } from '../data/types'
import { navigate } from '../hooks/useHashRoute'
import { useToday } from '../hooks/useToday'

const goTo = (date: string): void => navigate({ page: 'check', date })

interface ModalState {
  readonly open: boolean
  readonly item: CheckItem | null
  /** 열 때마다 올려서 창 내용을 새로 만든다 */
  readonly turn: number
}

export default function CheckPage({ date }: { date: string }) {
  const data = usePlanner()
  const today = useToday()
  const [modal, setModal] = useState<ModalState>({ open: false, item: null, turn: 0 })
  const items = useMemo(() => liveCheckItems(data.checkItems), [data.checkItems])
  const openModal = (item: CheckItem | null): void => setModal((m) => ({ open: true, item, turn: m.turn + 1 }))

  return (
    <>
      <DayHeader date={date} today={today} onGo={goTo} />
      {date === today && <UnclosedNotice today={today} />}
      <Row gutter={[24, 16]}>
        <Col xs={24} lg={15}>
          <CheckCard day={checksForDay(data, date)} today={today} hasNoItems={items.length === 0} onAdd={() => openModal(null)} />
        </Col>
        <Col xs={24} lg={9}>
          <Flex vertical gap={16}>
            <RecentDaysCard days={recentDays(data, today)} selected={date} onPick={goTo} />
            <CheckItemsCard items={items} onAdd={() => openModal(null)} onEdit={openModal} />
          </Flex>
        </Col>
      </Row>
      <CheckItemModal key={modal.turn} open={modal.open} item={modal.item} onClose={() => setModal((m) => ({ ...m, open: false }))} />
    </>
  )
}
