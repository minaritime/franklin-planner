import { useEffect, useRef } from 'react'

interface EnterSubmitProps {
  /** 창이 닫히는 동안 또 눌러도 두 번 저장하지 않게 열려 있을 때만 true */
  readonly active?: boolean
  readonly onSubmit: () => void | Promise<void>
}

const OPEN_POPUP = '.ant-select-dropdown:not(.ant-select-dropdown-hidden), .ant-picker-dropdown:not(.ant-picker-dropdown-hidden)'
/** Enter 를 스스로 쓰는 곳: 여러 줄 글, 버튼, 한 줄 입력(칸 채우기) */
const OWN_ENTER = 'textarea, button, a, [data-own-enter]'

/** 저장한 뒤 창이 닫히는 사이에 또 누른 Enter 는 버린다 */
const AFTER_SAVE_MS = 500

const isValidationError = (error: unknown): boolean => typeof error === 'object' && error !== null && 'errorFields' in error

/**
 * 창(Modal·Drawer) 안에 넣어 두면 어느 칸에 있든 Enter 로 확인 버튼을 누른 것과 같다.
 * 한글 조합 중이거나 선택 목록·날짜 달력이 펼쳐져 있으면 그쪽 Enter 를 방해하지 않는다.
 */
export default function EnterSubmit({ active = true, onSubmit }: EnterSubmitProps) {
  const anchor = useRef<HTMLSpanElement>(null)
  const submit = useRef(onSubmit)
  const busy = useRef(false)
  const savedAt = useRef(-AFTER_SAVE_MS)
  useEffect(() => {
    submit.current = onSubmit
  })

  useEffect(() => {
    if (!active) return
    const run = async (): Promise<void> => {
      busy.current = true
      try {
        await submit.current()
        savedAt.current = performance.now()
      } catch (error) {
        // 칸 확인에 걸린 것은 antd 가 칸 아래에 알려 준다
        if (!isValidationError(error)) throw error
      } finally {
        busy.current = false
      }
    }
    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.key !== 'Enter' || e.isComposing || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey) return
      const target = e.target as Element
      const panel = anchor.current?.closest('.ant-modal-wrap, .ant-drawer')
      if (!panel?.contains(target) || target.closest(OWN_ENTER) || document.querySelector(OPEN_POPUP)) return
      e.preventDefault()
      e.stopPropagation()
      const justSaved = performance.now() - savedAt.current < AFTER_SAVE_MS
      if (!e.repeat && !busy.current && !justSaved) void run()
    }
    document.addEventListener('keydown', onKeyDown, true)
    return () => document.removeEventListener('keydown', onKeyDown, true)
  }, [active])

  return <span ref={anchor} hidden />
}
