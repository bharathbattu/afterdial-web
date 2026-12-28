const header = document.querySelector('header')!
const update = () => header.toggleAttribute('data-scrolled', scrollY > 12)
update()
addEventListener('scroll', update, { passive: true })

const chapters = [...document.querySelectorAll<HTMLElement>('.chapter[id]')]
if (chapters.length && 'IntersectionObserver' in window) {
  const links = document.querySelectorAll('.contents a')
  const end = document.querySelector('footer')!
  let line: number
  const highlight = () => {
    // The last two links can land at the same scroll position on tall screens.
    const target = chapters.find(el => '#' + el.id === location.hash && el.getBoundingClientRect().top >= header.offsetHeight)
    const current = end.getBoundingClientRect().bottom <= innerHeight + 2
      ? target ?? chapters.at(-1)
      : chapters.filter(el => el.getBoundingClientRect().top <= line).pop() ?? chapters[0]
    links.forEach(link => {
      if (link.getAttribute('href') === '#' + current?.id) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    })
  }
  let observer: IntersectionObserver
  const track = () => {
    observer?.disconnect()
    // Track just below the header, even when the next chapter is already in view.
    line = header.offsetHeight + 56
    observer = new IntersectionObserver(highlight, {
      rootMargin: `-${line}px 0px -${innerHeight - line - 1}px 0px`,
    })
    chapters.forEach(el => observer.observe(el))
  }
  track()
  addEventListener('resize', track)
  addEventListener('hashchange', highlight)
  new IntersectionObserver(highlight, { threshold: .995 }).observe(end)
}

const copy = document.querySelector<HTMLButtonElement>('#copy')
if (copy) {
  let timer: number
  copy.addEventListener('click', async () => {
    const address = document.querySelector('#email span:last-child')!
    try {
      await navigator.clipboard.writeText(address.textContent!.trim())
      copy.textContent = 'Copied'
    } catch {
      window.getSelection()?.selectAllChildren(address)
      copy.textContent = 'Select & copy'
    }
    clearTimeout(timer)
    timer = window.setTimeout(() => { copy.textContent = 'Copy email' }, 2000)
  })
}
export {}
