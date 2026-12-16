;(() => {
  const dialog = document.getElementById('feedback-dialog')
  if (!dialog) return
  const form = dialog.querySelector('form')
  const fields = form.querySelector('fieldset')
  const {category, game, message, website} = form.elements
  const submit = form.querySelector('[type="submit"]')
  const error = dialog.querySelector('#feedback-error')
  const count = dialog.querySelector('#feedback-count')
  const success = dialog.querySelector('#feedback-success')
  const reference = dialog.querySelector('#feedback-reference')
  const heading = dialog.querySelector('#feedback-heading')
  const prompts = {
    bug: 'What were you doing when it happened? What went wrong?',
    improvement: 'What would you change? How would it improve your experience?',
    idea: 'What would you like to play? Tell us how the game would work.',
    other: 'What would you like us to know?'
  }
  let opener, pending = false, previous, id
  function update() {
    message.placeholder = prompts[category.value]
    count.textContent = Array.from(message.value).length.toLocaleString('en-US') + ' / 1,500'
    message.removeAttribute('aria-invalid')
    error.textContent = ''
  }

  // Keep game shortcuts from consuming Space, arrows and other editing keys.
  for (const type of ['keydown', 'keypress', 'keyup']) {
    window.addEventListener(type, event => {
      if (dialog.open || ([' ', 'Enter'].includes(event.key) && event.target.closest?.('[data-feedback-open]'))) {
        event.stopImmediatePropagation()
      }
    }, true)
  }
  for (const button of document.querySelectorAll('[data-feedback-open]')) {
    button.addEventListener('click', () => {
      if (dialog.open) return
      opener = button
      if (document.querySelector('.stage[data-entry]')) window.dispatchEvent(new Event('blur'))
      dialog.showModal()
      heading.focus({preventScroll:true})
      dialog.scrollTop = 0
    })
  }
  for (const button of dialog.querySelectorAll('[data-dismiss]')) {
    button.addEventListener('click', () => dialog.close())
  }
  dialog.addEventListener('close', () => {
    if (!success.hidden) {
      form.reset()
      update()
      reference.textContent = ''
      success.hidden = true
      form.hidden = false
    }
    opener?.focus({preventScroll:true})
  })
  form.addEventListener('input', update)
  category.addEventListener('change', update)

  form.addEventListener('submit', async event => {
    event.preventDefault()
    if (pending || form.hidden) return
    const content = message.value.trim()
    const length = Array.from(content).length
    if (length < 5 || length > 1500) {
      message.setAttribute('aria-invalid', 'true')
      error.textContent = length < 5 ? 'Write at least 5 characters.' : 'Shorten your message to 1,500 characters.'
      message.focus()
      return
    }
    const report = {category:category.value, game:game.value, message:content, website:website.value}
    pending = true
    fields.disabled = true
    error.textContent = ''
    submit.textContent = 'Sending…'
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 15000)
    try {
      // An interrupted response can mean the server already received the report.
      // Keep one ID per unchanged draft to make a retry safe.
      const key = JSON.stringify(report)
      if (key !== previous) {
        id = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('')
        previous = key
      }
      const response = await fetch('/feedback.php', {
        method:'POST',
        headers:{'Content-Type':'application/json', Accept:'application/json'},
        body:JSON.stringify({...report, id}),
        signal:controller.signal,
        credentials:'omit',
        redirect:'error',
        referrerPolicy:'same-origin'
      })
      if (!response.ok) {
        if (response.status === 429) error.textContent = 'Too many reports. Please wait a few minutes before trying again.'
        else if ([400,413,422].includes(response.status)) error.textContent = 'Please check the game, type and message, then try again.'
        else error.textContent = 'Feedback is temporarily unavailable. Please try again later.'
        return
      }
      const result = await response.json()
      if (![200,201].includes(response.status) || result?.ok !== true || typeof result.reference !== 'string' || !result.reference.trim()) {
        throw new Error('Missing confirmation')
      }
      previous = id = undefined
      reference.textContent = result.reference
      form.hidden = true
      success.hidden = false
      if (dialog.open) success.querySelector('button').focus()
    } catch {
      error.textContent = navigator.onLine === false
        ? 'You’re offline. Reconnect and send your message again.'
        : 'We couldn’t confirm delivery. Your message is still here. Please try again.'
    } finally {
      clearTimeout(timer)
      pending = false
      fields.disabled = false
      submit.textContent = 'Send feedback'
      if (error.textContent && dialog.open) error.scrollIntoView({block:'nearest'})
    }
  })
})()
