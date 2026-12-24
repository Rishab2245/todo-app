// localStorage throws in some private modes, so fall back to memory
const memory = {}

function read(key) {
  try {
    return localStorage.getItem(key)
  } catch {
    return memory[key] ?? null
  }
}

function write(key, value) {
  memory[key] = value
  try {
    localStorage.setItem(key, value)
  } catch {
    // kept in memory for this visit
  }
}

function createId() {
  // randomUUID needs https; opening the dev server from a phone uses plain http
  if (crypto.randomUUID) return crypto.randomUUID()
  const hex = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('')
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5')
}

export function getClientId() {
  let id = read('todo.clientId')
  if (!id) {
    id = createId()
    write('todo.clientId', id)
  }
  return id
}

export const hasOnboarded = () => read('todo.onboarded') === 'yes'
export const finishOnboarding = () => write('todo.onboarded', 'yes')
