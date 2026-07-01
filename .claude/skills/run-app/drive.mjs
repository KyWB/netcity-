// Headless driver for the NetLearn subnetting module.
// Walks the lesson block-by-block, gates on the interaction, swaps to the lab,
// then exercises the interactive canvas + console. Screenshots each step.
//
// Usage: node drive.mjs [baseUrl] [shotsDir]
//   baseUrl  default http://localhost:5173
//   shotsDir default ./playwright-shots

import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'

const base = process.argv[2] || 'http://localhost:5173'
const shots = process.argv[3] || './playwright-shots'
mkdirSync(shots, { recursive: true })

const results = []
function check(name, ok, detail = '') {
  results.push({ name, ok, detail })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`)
}

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })

const runtimeErrors = []
page.on('pageerror', (e) => runtimeErrors.push(`pageerror: ${e.message}`))
page.on('console', (m) => {
  if (m.type() === 'error') runtimeErrors.push(`console.error: ${m.text()}`)
})

const shot = (n) => page.screenshot({ path: `${shots}/${n}.png` })
const advance = () => page.getByRole('button', { name: /Continue|Finish/ }).click()

try {
  await page.goto(base, { waitUntil: 'networkidle' })

  // Home screen → open the subnetting module
  await page.getByRole('heading', { name: 'NetLearn' }).waitFor({ timeout: 15000 })
  await shot('00-home')
  check('Home screen lists modules', true)
  await page.getByRole('button', { name: /Subnetting/ }).click()

  // Block 1 — intro text
  await page.getByRole('heading', { name: 'What is a subnet?' }).waitFor({ timeout: 15000 })
  await shot('01-lesson-intro')
  check('Lesson renders (intro TextBlock)', true)
  await advance()

  // Binary foundation text
  await page.getByRole('heading', { name: 'An IP address is 32 bits' }).waitFor()
  await advance()

  // Interactive octet (with challenge)
  await page.getByText(/Each octet is 8 bits/).waitFor()
  const octetGoal = (await page.getByText(/Goal:/).count()) > 0
  await page.getByRole('button', { name: /64/ }).click()
  await shot('02-binary-octet')
  check('BinaryOctetBlock toggles bits + shows challenge goal', octetGoal)
  await advance()

  // Bit-boundary visualizer (challenge solves at 4 subnets = /26)
  await page.getByRole('heading', { name: 'Borrowing bits' }).waitFor()
  const slider = page.locator('input[type=range]')
  await slider.focus()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowRight') // /24 → /26 → 4 subnets
  await page.getByText(/Solved/).first().waitFor()
  await shot('03-bit-boundary')
  check('BitBoundaryBlock slider borrows bits + solves challenge', true)
  await advance()

  // Animation
  await page.getByRole('heading', { name: /The same split/ }).waitFor()
  await page.getByText('Step 1 of 3').waitFor()
  await shot('02-animation')
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByText('Step 2 of 3').waitFor()
  await shot('02-animation-step2')
  check('AnimationBlock steps through', true)
  await advance()

  // Calculator + binary view
  await page.getByText('Network address', { exact: true }).waitFor()
  const hasBinary = (await page.getByText('Binary', { exact: true }).count()) > 0
  check('CalculatorBlock renders binary view', hasBinary)
  // Drag the prefix and confirm outputs recompute live (/24 → /26 ⇒ 62 usable).
  const calcSlider = page.locator('input[type=range]')
  await calcSlider.focus()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowRight')
  await page.getByText('62', { exact: true }).waitFor()
  check('Calculator recomputes live on prefix change', true)
  await shot('05-calculator-binary')
  await advance()

  // Block 4 — interaction (gated)
  await page.getByText(/how many usable hosts/).waitFor()
  await shot('04-interaction')
  const continueDisabled = await page
    .getByRole('button', { name: 'Continue' })
    .isDisabled()
  check('Continue is gated on interaction', continueDisabled)
  await page.getByRole('button', { name: '62', exact: true }).click()
  await page.getByText(/Correct/).first().waitFor()
  const continueEnabled = await page
    .getByRole('button', { name: 'Continue' })
    .isEnabled()
  check('Correct answer unlocks Continue', continueEnabled)
  await shot('04-interaction-correct')
  await advance()

  // Block 5 — bridge text (last → Finish)
  await page.getByRole('heading', { name: 'Your turn' }).waitFor()
  await shot('05-bridge')
  await advance()

  // Lab
  await page.getByText('Build Lab').waitFor({ timeout: 10000 })
  await page.getByText('Mission').waitFor()
  const hasCanvas = (await page.locator('.react-flow').count()) > 0
  const hasConsole = (await page.getByPlaceholder('type a command', { exact: false }).count()) > 0
  check('Lesson → Lab swap', true)
  check('Lab three-panel layout (mission + canvas + console)', hasCanvas && hasConsole, `canvas=${hasCanvas} console=${hasConsole}`)
  await shot('06-lab')

  // Configure the router's first interface via the config panel
  await page.locator('.react-flow').getByText('R1', { exact: true }).click()
  await page.getByText(/Configure R1/).waitFor()
  await page.getByPlaceholder('IP address').first().fill('192.168.10.1')
  await page.getByPlaceholder('Mask or /prefix').first().fill('/26')
  await shot('07-lab-config')
  check('Node click opens config panel + accepts input', true)

  // Console reads the live topology
  const consoleInput = page.getByPlaceholder('type a command', { exact: false })
  await consoleInput.fill('show ip route')
  await consoleInput.press('Enter')
  const routeShown = await page
    .getByText(/192\.168\.10\.0\/26 is directly connected/)
    .count()
  check('Console reflects configured interface', routeShown > 0)
  await consoleInput.fill('ping 192.168.10.9')
  await consoleInput.press('Enter')
  const pingOk = await page.getByText('Reply from 192.168.10.9: Success').count()
  check('ping sim reaches configured subnet', pingOk > 0)
  await shot('08-console')
} catch (err) {
  check('Run completed without throwing', false, String(err))
} finally {
  check('No runtime errors', runtimeErrors.length === 0, runtimeErrors.join(' | '))
  await shot('99-final')
  await browser.close()
}

const failed = results.filter((r) => !r.ok)
console.log(`\n${results.length - failed.length}/${results.length} checks passed`)
process.exit(failed.length === 0 ? 0 : 1)
