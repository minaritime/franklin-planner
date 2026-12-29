import { expect, test, type Page } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('./')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
})

async function addItem(page: Page, title: string, group = ''): Promise<void> {
  await page.getByRole('button', { name: '체크 항목 추가' }).click()
  const modal = page.getByRole('dialog', { name: '체크 항목 추가' })
  await modal.getByLabel('이름').fill(title)
  if (group) {
    await modal.getByRole('combobox', { name: '분류' }).click()
    await page.locator('.ant-select-item-option').filter({ hasText: group, visible: true }).click()
  }
  await modal.getByRole('button', { name: '추가' }).click()
  await expect(modal).toBeHidden()
}

test('항목을 넣고 체크한 뒤 남긴 채 마무리하면 달력에 표시되고, 다시 열 수 있다', async ({ page }) => {
  await page.getByRole('menuitem', { name: '하루 체크' }).click()
  await addItem(page, '문단속')
  await addItem(page, '출결 확인')
  await page.getByRole('checkbox', { name: '문단속' }).check()
  await expect(page.getByText('1 / 2')).toBeVisible()

  await page.getByRole('button', { name: '하루 마무리' }).click()
  await expect(page.getByText('1개가 남았습니다')).toBeVisible()
  await page.getByRole('button', { name: '마무리', exact: true }).click()
  await expect(page.getByRole('checkbox', { name: '출결 확인' })).toBeDisabled()

  await page.getByRole('menuitem', { name: '달력' }).click()
  await expect(page.getByLabel(/하루 마무리함$/)).toHaveCount(1)

  await page.getByRole('menuitem', { name: '하루 체크' }).click()
  await page.getByRole('button', { name: '다시 열기' }).click()
  // 다 체크했으면 묻지 않고 바로 마무리된다
  await page.getByRole('checkbox', { name: '출결 확인' }).check()
  await page.getByRole('button', { name: '하루 마무리' }).click()
  await expect(page.getByRole('button', { name: '다시 열기' })).toBeVisible()
})

test('어제 마무리를 안 했으면 계획 화면에 알림이 나오고, 어제를 열어 마무리하면 사라진다', async ({ page }) => {
  await page.evaluate(() => {
    const checkItems = [{ id: 'c1', title: '문단속', order: 1, startDate: '2026-01-01', updatedAt: 1 }]
    localStorage.setItem('planner:data', JSON.stringify({ version: 1, tasks: [], events: [], notes: [], goals: [], checkItems }))
  })
  await page.reload()
  await expect(page.getByText('어제 하루 체크를 마무리하지 않았습니다 (1개 남음)')).toBeVisible()
  await page.getByRole('button', { name: '어제 열기' }).click()
  await page.getByRole('checkbox', { name: '문단속' }).check()
  await page.getByRole('button', { name: '하루 마무리' }).click()
  await expect(page.getByRole('button', { name: '다시 열기' })).toBeVisible()
  await page.getByRole('menuitem', { name: '계획' }).click()
  await expect(page.getByRole('textbox', { name: '새 할일' })).toBeVisible()
  await expect(page.getByText('어제 하루 체크를')).toHaveCount(0)
})

test('하루 체크 설명서의 모든 번호가 화면에서 자리를 찾는다', async ({ page }) => {
  await page.goto('./#/check')
  await page.getByRole('button', { name: '사용 설명서' }).first().click()
  await expect(page.getByRole('toolbar', { name: '설명 넘기기' })).toContainText('1 / 7')
})

test('체크 항목을 끌어 순서를 바꾸고, 요일을 고치고, 지운다', async ({ page }) => {
  await page.getByRole('menuitem', { name: '하루 체크' }).click()
  await addItem(page, '첫째')
  await addItem(page, '둘째')
  const from = (await page.getByRole('button', { name: '둘째 순서 바꾸기' }).boundingBox())!
  const to = (await page.getByRole('button', { name: '첫째 순서 바꾸기' }).boundingBox())!
  await page.mouse.move(from.x + 8, from.y + 8)
  await page.mouse.down()
  await page.mouse.move(to.x + 8, to.y + 4, { steps: 8 })
  await page.mouse.up()
  await expect(page.locator('label.ant-checkbox-wrapper').filter({ visible: true })).toHaveText(['둘째', '첫째'])

  await page.getByRole('button', { name: '첫째 더보기' }).click()
  await page.getByRole('menuitem', { name: '수정' }).click()
  const modal = page.getByRole('dialog', { name: '체크 항목 수정' })
  await modal.getByRole('checkbox', { name: '토' }).uncheck()
  await modal.getByRole('checkbox', { name: '일' }).uncheck()
  await modal.getByRole('button', { name: '저장' }).click()
  await expect(page.getByText('월~금')).toBeVisible()

  await page.getByRole('button', { name: '둘째 더보기' }).click()
  await page.getByRole('menuitem', { name: '삭제' }).click()
  await page.getByRole('button', { name: '지우기' }).click()
  await expect(page.getByRole('button', { name: '둘째 더보기' })).toHaveCount(0)
})

test('분류를 써서 추가하면 항목 추가·수정 때 고를 수 있고, 이름을 바꾸고 지울 수 있다', async ({ page }) => {
  await page.getByRole('menuitem', { name: '하루 체크' }).click()
  const input = page.getByRole('textbox', { name: '새 분류' })
  await input.fill('퇴근 전')
  await input.press('Enter')
  await expect(input).toHaveValue('')
  await input.fill('수업 마무리')
  await page.getByRole('button', { name: 'plus 추가' }).click()
  // 같은 이름은 두 번 안 들어간다
  await input.fill('퇴근 전')
  await input.press('Enter')
  await expect(page.getByText('이미 있는 분류입니다')).toBeVisible()

  await addItem(page, '문단속', '퇴근 전')
  await addItem(page, '출결 확인', '수업 마무리')
  await addItem(page, '물 마시기')
  const leaving = page.getByRole('region', { name: '퇴근 전' })
  await leaving.getByRole('checkbox', { name: '문단속' }).check()

  // 수정 창에서 분류를 고른다
  await page.getByRole('button', { name: '물 마시기 더보기' }).click()
  await page.getByRole('menuitem', { name: '수정' }).click()
  const edit = page.getByRole('dialog', { name: '체크 항목 수정' })
  await edit.getByRole('combobox', { name: '분류' }).click()
  await page.locator('.ant-select-item-option').filter({ hasText: '퇴근 전', visible: true }).click()
  await edit.getByRole('button', { name: '저장' }).click()
  await expect(leaving.getByText('1/2')).toBeVisible()
  await expect(edit).toBeHidden()

  const from = (await page.getByRole('button', { name: '수업 마무리 순서 바꾸기' }).boundingBox())!
  const to = (await page.getByRole('button', { name: '퇴근 전 순서 바꾸기' }).boundingBox())!
  await page.mouse.move(from.x + 8, from.y + 8)
  await page.mouse.down()
  await page.mouse.move(to.x + 8, to.y + 4, { steps: 8 })
  await page.mouse.up()
  await expect(page.locator('section[aria-label]').first()).toHaveAttribute('aria-label', '수업 마무리')

  await page.getByRole('button', { name: '분류 퇴근 전 더보기' }).click()
  await page.getByRole('menuitem', { name: '이름 바꾸기' }).click()
  const rename = page.getByRole('dialog', { name: '분류 이름 바꾸기' })
  await rename.getByLabel('분류 이름').fill('마감')
  await rename.getByRole('button', { name: '저장' }).click()
  await expect(page.getByRole('region', { name: '마감' }).getByText('1/2')).toBeVisible()

  await page.getByRole('button', { name: '분류 마감 더보기' }).click()
  await page.locator('.ant-dropdown:not(.ant-dropdown-hidden)').last().getByRole('menuitem', { name: '삭제' }).click()
  await page.getByRole('button', { name: '지우기' }).click()
  await expect(page.getByRole('region', { name: '분류 없음' }).getByRole('checkbox')).toHaveCount(2)

  // 달력의 분류 목록에는 섞이지 않는다
  await page.getByRole('menuitem', { name: '달력' }).click()
  await expect(page.getByText('분류 관리')).toBeVisible()
  await expect(page.getByText('수업 마무리')).toHaveCount(0)
})

test('추가·수정 창은 어느 칸에 있든 Enter 로 확인된다', async ({ page }) => {
  await page.getByRole('menuitem', { name: '하루 체크' }).click()
  await page.getByRole('textbox', { name: '새 분류' }).fill('퇴근 전')
  await page.keyboard.press('Enter')

  // 이름이 비면 안 닫히고 알려 준다. 분류 목록이 펼쳐져 있을 때 Enter 는 고르기만 한다
  await page.getByRole('button', { name: '체크 항목 추가' }).click()
  const modal = page.getByRole('dialog', { name: '체크 항목 추가' })
  await modal.getByLabel('이름').press('Enter')
  await expect(modal.getByText('이름을 입력해 주세요')).toBeVisible()
  await modal.getByLabel('이름').fill('문단속')
  await modal.getByRole('combobox', { name: '분류' }).click()
  await expect(page.locator('.ant-select-item-option').filter({ visible: true })).toHaveCount(1)
  await page.keyboard.press('Enter')
  await expect(page.locator('.ant-select-item-option').filter({ visible: true })).toHaveCount(0)
  await expect(modal).toBeVisible()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Enter')
  await expect(modal).toBeHidden()
  await expect(page.getByRole('region', { name: '퇴근 전' }).getByRole('checkbox')).toHaveCount(1)

  // 남은 채 마무리 확인
  await page.getByRole('button', { name: '하루 마무리' }).click()
  await expect(page.getByRole('button', { name: '마무리', exact: true })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('button', { name: '다시 열기' })).toBeVisible()

  // 할일 수정 창: 메모에서는 줄바꿈, 시간 칸처럼 이름이 아닌 칸에서는 저장
  await page.getByRole('menuitem', { name: '계획' }).click()
  await page.getByRole('textbox', { name: '새 할일' }).fill('3시 상담')
  await page.keyboard.press('Enter')
  await page.getByText('상담', { exact: true }).first().click()
  const edit = page.getByRole('dialog', { name: '할일 수정' })
  await edit.locator('textarea').fill('한 줄')
  await edit.locator('textarea').press('Enter')
  await expect(edit).toBeVisible()
  await edit.getByRole('radio').first().focus()
  await page.keyboard.press('Enter')
  await expect(edit).toBeHidden()
})
