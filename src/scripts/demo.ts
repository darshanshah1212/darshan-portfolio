export {}
// All examples run entirely in the visitor's tab.
document.addEventListener('click', (e) => {
  const button = (e.target as Element).closest('button')
  const demo = button?.closest<HTMLElement>('[data-demo]')
  if (!button || !demo) return
  const out = demo.querySelector('output')!
  const state = demo.dataset
  const reset = button.hasAttribute('data-reset')
  let count = reset ? 0 : Number(state.count || 0)
  switch (state.demo) {
    case '0': {
      if (!reset) count++
      const requests = new Set<string>(JSON.parse(reset ? '[]' : state.ids || '[]'))
      if (!reset) requests.add('DIN-01')
      state.ids = JSON.stringify([...requests])
      out.value = count
        ? `Online · ${count} request${count === 1 ? '' : 's'} · ${requests.size} expense${count > 1 ? ' · Duplicate ignored' : ''}`
        : 'Offline · 0 requests · 0 expenses'
      demo.querySelector('[data-retry] span')!.textContent = count
        ? 'Retry same save'
        : 'Reconnect & save'
      break
    }
    case '1': {
      const revenue = button.dataset.revenue
      out.value = revenue
        ? `${(Number(revenue) / 1200).toFixed(2)}× return on ad spend`
        : 'Return unavailable'
      demo
        .querySelectorAll('button')
        .forEach((b) => b.setAttribute('aria-pressed', String(b === button)))
      break
    }
    case '2': {
      if (reset) state.flags = '0'
      if (button.hasAttribute('data-switch')) state.flags = String(Number(state.flags || 0) + 1)
      const exam = demo.querySelector<HTMLButtonElement>('[data-exam]')!
      if (button === exam) count++
      exam.disabled = count === 2
      out.value =
        [
          'Valid key · Python · 0 of 2 topics complete',
          'Functions · 4/5 · 1 topic complete',
          'Functions + Lists · 9/10 · Complete',
        ][count] + (Number(state.flags) ? ' · Flags for review: ' + state.flags : '')
      break
    }
    case '3': {
      const send = demo.querySelector<HTMLButtonElement>('[data-send]')!
      if (button === send) count++
      out.value = [
        'Sender · “Ready to review?”',
        'WebSocket → Django Channels',
        'Django Channels → Group sockets',
        'Delivered · “Ready to review?”',
      ][count]
      send.querySelector('span')!.textContent = [
        'Send message',
        'Route message',
        'Receive message',
        'Delivered',
      ][count]
      send.disabled = count === 3
    }
  }
  state.count = String(count)
})

// The two case-study calculators share an allocation bar. All amounts are sample INR.
function updateLab(lab: HTMLElement) {
  const input = lab.querySelector('input')!
  const own = Number(input.value),
    total = Number(input.max),
    other = total - own
  const amount = (n: number) => '₹' + n.toLocaleString('en-IN')
  input.setAttribute('aria-valuetext', amount(own))
  lab.style.setProperty('--allocation', (100 * own) / total + '%')
  lab.querySelector('[data-own]')!.textContent = amount(own)
  lab.querySelector('[data-other]')!.textContent = amount(other)
  const result = lab.querySelector('.lab-total')!
  if (lab.dataset.lab === 'bill') {
    const pay = lab.querySelector<HTMLButtonElement>('[data-pay]')!
    if (other < 100) pay.setAttribute('aria-pressed', 'false')
    pay.disabled = other < 100
    const paid = pay.getAttribute('aria-pressed') === 'true'
    pay.querySelector('span')!.textContent = paid ? 'Undo ₹100 repayment' : 'Record ₹100 repaid'
    const due = other - (paid ? 100 : 0)
    result.textContent = due ? 'They owe you ' + amount(due) + '.' : 'Settled in full.'
  } else {
    const revenue = own * 0.75 + other * 1.25,
      net = revenue - total
    result.textContent =
      amount(revenue) +
      ' revenue · ' +
      (net === 0 ? 'Break-even' : amount(Math.abs(net)) + (net > 0 ? ' above spend' : ' below spend'))
  }
}
document.addEventListener('input', (e) => {
  const lab = (e.target as Element).closest<HTMLElement>('[data-lab]')
  if (lab) updateLab(lab)
})
document.addEventListener('click', (e) => {
  const pay = (e.target as Element).closest<HTMLElement>('[data-pay]')
  if (!pay) return
  pay.setAttribute('aria-pressed', String(pay.getAttribute('aria-pressed') !== 'true'))
  updateLab(pay.closest<HTMLElement>('[data-lab]')!)
})
