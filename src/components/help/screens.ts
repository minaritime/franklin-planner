import type { CalView } from '../../data/calendarItems'
import type { PageKey } from '../SideNav'
import { CALENDAR_COMMON_NOTES, CALENDAR_VIEW_NOTES } from './calendarNotes'
import { byButton, byCard, byLabel, corner, NAV_NOTES, type Finder, type ScreenNote } from './finders'

export type { Finder, ScreenNote } from './finders'

/** 목록 첫 줄의 할일 글자 */
const firstTaskTitle: Finder = (root) => root.querySelector('[aria-label^="우선순위 "]')?.nextElementSibling?.firstElementChild ?? null

const DAY_NOTES: readonly ScreenNote[] = [
  ...NAV_NOTES,
  {
    title: '날짜 옮기기',
    desc: '전날, 오늘, 다음날로 넘기거나 달력에서 날짜를 골라 그날 페이지를 엽니다.',
    find: (root) => {
      const row = byLabel('전날')(root)?.parentElement
      return row ? [...row.children].filter((el) => el.textContent?.trim() !== '장기 할일 추가') : null
    },
  },
  {
    title: '장기 할일 추가',
    desc: '며칠에 걸쳐 하는 일을 시작일과 마감일을 정해 넣습니다. 마감일까지 매일 우선 업무 목록에 "장기" 표시와 함께 나옵니다.',
    find: byButton('장기 할일 추가'),
  },
  {
    title: '못 끝낸 할일',
    desc: '지난 날에 체크하지 않은 할일이 모입니다. "오늘로 가져오기"를 누르면 한 번에 오늘로 옮겨집니다.',
    find: (root) => root.querySelector('.ant-alert-warning'),
  },
  {
    title: '빠른 추가',
    desc: 'A, B, C와 분류를 고르고 할일을 쓴 뒤 Enter. "3시 상담", "10시반~12시 수업"처럼 쓰면 시간도 붙어서 일정표에 같이 나옵니다. 고른 분류는 다음에도 그대로 남습니다.',
    find: (root) => root.querySelector('[aria-label="새 할일"]')?.closest('.ant-flex') ?? null,
  },
  {
    title: '완료 칸',
    desc: '누르면 ✓ 완료, 다시 누르면 되돌아갑니다. ● 는 맡긴 일, → 는 미룬 일, ✕ 는 취소한 일입니다.',
    find: (root) => root.querySelector('[aria-label^="우선순위 "]')?.previousElementSibling ?? null,
  },
  {
    title: '우선순위',
    desc: 'A 반드시, B 중요, C 여유되면. 같은 글자 안에서는 번호 순서대로 합니다. 글자를 누르면 A, B, C 순서로 바뀝니다.',
    find: (root) => root.querySelector('[aria-label^="우선순위 "]'),
  },
  {
    title: '할일 고치기',
    desc: '할일 글자를 누르면 수정 창이 열립니다. 시간, 마감일, 연결할 목표, 메모를 여기서 정합니다.',
    find: firstTaskTitle,
  },
  {
    title: '더보기 메뉴',
    desc: '미루기(다른 날로 옮김), 맡기기(다른 사람에게 넘김), 취소, 삭제를 고릅니다.',
    find: byLabel('더보기'),
  },
  {
    title: '프로젝트',
    desc: '장기 할일과 그 아래 세부 할일을 단계별로 봅니다. 마감 미정 프로젝트는 맨 아래에 놓입니다. 왼쪽 네모(⊞·⊟)로 접고 펼치고, 줄 끝 + 로 세부 할일을 더합니다(3단까지). 줄을 누르면 완료·수정·삭제를 하는 창이 열립니다. 막대는 맨 아래 할일이 끝난 만큼 찹니다.',
    find: byCard('프로젝트'),
  },
  {
    title: '일정표',
    desc: '빈 시간을 누르면 그 시간에 일정을 넣습니다. 할일 줄을 잡아(휴대폰은 꾹 눌러) 여기로 끌어 놓으면 그 시간이 붙습니다. 칸을 끌면 옮겨지고, 칸의 위·아래 끝을 끌면 시작·끝 시간이 바뀝니다. 할일 칸을 왼쪽 우선 업무 쪽 "시간 빼기" 칸에 놓으면 할일은 그대로 두고 시간만 빠집니다. 색 바탕 칸은 일정(줄 색이 분류), 흰 칸에 색 테두리는 시간이 붙은 할일입니다. 오늘 화면에는 지금 시각이 빨간 줄로 보입니다.',
    find: byCard('일정'),
  },
  { title: '메모', desc: '그날 있었던 일을 적어 둡니다. 쓰는 대로 자동 저장됩니다.', find: byCard('메모') },
  {
    title: '설명서와 저장 상태',
    desc: '? 를 누르면 이 설명이 나옵니다. 옆 글자는 저장 상태로, "동기화됨"이면 계정에 올라간 것입니다.',
    find: corner,
    wideOnly: true,
  },
]

const CHECK_NOTES: readonly ScreenNote[] = [
  ...NAV_NOTES,
  {
    title: '날짜 옮기기',
    desc: '전날, 오늘, 다음날로 넘기거나 달력에서 날짜를 골라 그날의 하루 체크를 엽니다.',
    find: (root) => byLabel('전날')(root)?.parentElement ?? null,
  },
  {
    title: '하루 체크',
    desc: '그날 확인할 항목이 매일 빈 칸으로 새로 나옵니다. 확인한 줄을 누르면 체크됩니다. 분류를 정한 항목은 분류끼리 모이고, 제목 옆 숫자가 그 분류의 체크 수입니다.',
    find: byCard('하루 체크'),
  },
  {
    title: '하루 마무리',
    desc: '확인이 끝나면 눌러 그날을 닫습니다. 마무리하지 않은 날은 다음 날 화면 위에 알림이 나오고, 마무리한 날은 월 달력에 초록 ✓ 가 붙습니다.',
    find: byButton('하루 마무리'),
  },
  {
    title: '최근 7일',
    desc: '✓ 는 마무리한 날, 숫자는 아직 안 닫은 날의 체크 수, - 는 확인할 항목이 없던 날입니다. 누르면 그날로 갑니다.',
    find: byCard('최근 7일'),
  },
  {
    title: '분류',
    desc: '이름을 쓰고 추가하면 체크 항목을 넣거나 고칠 때 고를 수 있습니다. 손잡이를 끌면 순서가 바뀌고, 지워도 그 분류의 항목은 남습니다.',
    find: byCard('분류'),
  },
  {
    title: '체크 항목',
    desc: '+ 로 항목을 더하고 분류와 나올 요일을 정합니다. 왼쪽 손잡이를 끌면 순서가 바뀌고, 줄 끝 더보기에서 수정하거나 지웁니다.',
    find: byCard('체크 항목'),
  },
]

const GOAL_NOTES: readonly ScreenNote[] = [
  ...NAV_NOTES,
  {
    title: '목표 추가',
    desc: '"올해 안에 학생 50명"처럼 길게 보고 이룰 목표를 적습니다. 목표일을 정하면 D-day가 붙습니다.',
    find: byButton('목표 추가'),
  },
  {
    title: '목표 카드',
    desc: '할일 수정 창에서 이 목표를 고른 할일이 여기 모입니다. 끝낸 만큼 막대가 찹니다.',
    find: (root) => root.querySelector('.ant-progress')?.closest('.ant-card') ?? null,
  },
  { title: '나의 가치', desc: '내가 중요하게 여기는 것을 적어 둡니다. 할일을 고를 때 기준이 됩니다.', find: byCard('나의 가치') },
]

const SETTINGS_NOTES: readonly ScreenNote[] = [
  ...NAV_NOTES,
  {
    title: '동기화',
    desc: 'Google로 로그인하면 PC와 휴대폰에서 같은 내용이 보입니다. 로그인한 뒤에는 이 자리에 로그아웃 버튼이 생기고, 남의 컴퓨터에서 썼다면 "로그아웃하고 이 기기에서 지우기"를 누릅니다.',
    find: byCard('동기화'),
  },
  {
    title: '백업 파일',
    desc: '내보내기로 지금 내용을 파일로 받아 둡니다. 가져오기는 파일 내용을 지금 내용에 합칩니다.',
    find: byCard('백업 파일'),
  },
  {
    title: '저장 상태',
    desc: '"동기화됨"이면 계정에 저장된 것, "이 기기에만 저장"이면 로그인 전입니다.',
    find: corner,
    wideOnly: true,
  },
]

const SCREEN_NOTES: Readonly<Record<Exclude<PageKey, 'calendar'>, readonly ScreenNote[]>> = {
  day: DAY_NOTES,
  check: CHECK_NOTES,
  goals: GOAL_NOTES,
  settings: SETTINGS_NOTES,
}

/** 설명서 한 묶음. view 가 있으면 달력을 그 보기로 바꾼 뒤 설명한다 */
export interface TourSection {
  readonly view?: CalView
  readonly notes: readonly ScreenNote[]
}

const viewSection = (view: CalView, notes: readonly ScreenNote[]): TourSection => ({ view, notes })

/**
 * 화면별 설명 순서. 달력은 번호가 늘 같도록 월 보기(공통 부분 포함), 주, 일, 목록 순서로 고정하고,
 * 설명서를 켤 때 보던 보기의 묶음부터 시작한다 (startSectionOf).
 */
export function tourFor(page: PageKey): readonly TourSection[] {
  if (page !== 'calendar') return [{ notes: SCREEN_NOTES[page] }]
  const [first, ...rest] = Object.keys(CALENDAR_VIEW_NOTES) as CalView[]
  return [
    viewSection(first, [...CALENDAR_VIEW_NOTES[first], ...NAV_NOTES, ...CALENDAR_COMMON_NOTES]),
    ...rest.map((v) => viewSection(v, CALENDAR_VIEW_NOTES[v])),
  ]
}

/** 보던 보기의 묶음 번호 (달력이 아니면 0) */
export function startSectionOf(sections: readonly TourSection[], view: CalView | null): number {
  return Math.max(0, sections.findIndex((s) => s.view !== undefined && s.view === view))
}
