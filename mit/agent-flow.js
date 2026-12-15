export function agentFlow() {
  const figure = document.createElement('figure')
  figure.className = 'agent-flow'
  figure.innerHTML = `
    <button type="button" aria-label="Enlarge the memory loop diagram">
      <img src="/mit/memory-loop.svg" width="620" height="500" loading="lazy"
        alt="Early memory shapes belief, which shapes strategy. Both public utterances and private thoughts become new memory that feeds back into belief.">
    </button>
    <dialog aria-label="Memory loop">
      <button type="button" aria-label="Close diagram">×</button>
    </dialog>`
  const open = figure.firstElementChild
  const dialog = figure.querySelector('dialog')
  dialog.append(open.firstElementChild.cloneNode(true))
  open.onclick = () => dialog.showModal()
  dialog.onclick = () => dialog.close()
  return figure
}
