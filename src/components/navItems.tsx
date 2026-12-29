import { AimOutlined, CalendarOutlined, CheckSquareOutlined, ScheduleOutlined, SettingOutlined } from '@ant-design/icons'
import type { NavItem } from './SideNav'

export const NAV: readonly NavItem[] = [
  { key: 'day', label: '계획', icon: <ScheduleOutlined /> },
  { key: 'check', label: '하루 체크', icon: <CheckSquareOutlined /> },
  { key: 'calendar', label: '달력', icon: <CalendarOutlined /> },
  { key: 'goals', label: '목표', icon: <AimOutlined /> },
  { key: 'settings', label: '설정', icon: <SettingOutlined /> },
]
