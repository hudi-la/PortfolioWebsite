// English exhibition configuration: prompts.txt, Puppet.system_prompt(),
// Puppet.situation(), _think_pending() and consider(). Reflection is off in rules.toml.
export function agentFlow() {
  const figure = document.createElement('figure')
  figure.className = 'agent-flow'
  figure.innerHTML = `
    <button type="button" aria-label="Enlarge diagram of the three agents’ prompts and conversation contexts">
      <span class="flow-map">
        <span class="flow-input flow-public">
          <i></i><strong>Shared transcript</strong>
          Recent speech from visitors and all three puppets
        </span>
        <span class="flow-input flow-system">
          <strong>System prompt</strong>
          Identity and personal history<br>Usual strategies and environment
          <span class="flow-beliefs">Long-term memory · stored beliefs</span>
        </span>
        <span class="flow-input flow-private">
          <i></i><strong>Private memory</strong>
          Only this character’s recent feelings and intentions
        </span>
        <span class="flow-agent">
          <strong>Charlie, Lucy or Kaka</strong>
          Each agent combines its system prompt with a shared transcript and its own private thoughts.
        </span>
        <span class="flow-output flow-public">
          <strong>Public speech</strong>
          When selected to speak, the character composes a reply.
        </span>
        <span class="flow-output flow-private">
          <strong>Private thought</strong>
          The character can record a feeling and an intention while listening or speaking.
        </span>
      </span>
    </button>
    <dialog aria-label="Agent diagram">
      <button type="button" aria-label="Close diagram">×</button>
    </dialog>`
  const open = figure.firstElementChild
  const dialog = figure.querySelector('dialog')
  dialog.append(open.firstElementChild.cloneNode(true))
  open.onclick = () => dialog.showModal()
  dialog.onclick = () => dialog.close()
  return figure
}
