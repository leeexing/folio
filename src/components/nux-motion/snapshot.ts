let serial = 0

// Keep cloned controls out of forms and retain fragment references inside inline SVGs.
export function visualCopy(source: HTMLElement) {
  const copy = source.cloneNode(true) as HTMLElement
  copy.inert = true
  copy.setAttribute('aria-hidden', 'true')
  const prefix = 'nux-copy-' + ++serial + '-'
  const ids = new Map<string, string>()
  for (const node of [copy, ...copy.querySelectorAll<HTMLElement>('[id]')]) {
    if (!node.id) continue
    ids.set(node.id, prefix + node.id)
    node.id = prefix + node.id
  }
  for (const node of copy.querySelectorAll('*')) {
    if (node.matches('input, textarea, select, button')) {
      node.removeAttribute('form')
      node.removeAttribute('name')
    }
    if (!ids.size) continue
    for (const attr of Array.from(node.attributes)) {
      const value = attr.value.replace(/url\(#([^)]+)\)/g, (match, id) =>
        ids.has(id) ? 'url(#' + ids.get(id) + ')' : match
      )
      if (value !== attr.value) attr.value = value
      if (attr.localName === 'href' && value.startsWith('#') && ids.has(value.slice(1)))
        attr.value = '#' + ids.get(value.slice(1))
    }
  }
  const originals = source.querySelectorAll('select')
  copy.querySelectorAll('select').forEach((select, i) => {
    Array.from(select.options).forEach((option, j) => {
      option.selected = originals[i].options[j].selected
    })
  })
  return copy
}
