import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { AddIcon, Button, IconButton, TextField, TextFieldInput, Toolbar, VisuallyHidden } from '@matekit/react'

// A chat: the conversation is a log, and only the other person's messages are announced.
// - role="log" is a live region by default (polite): it would read back every message you send,
//   which you have just typed. So the log is aria-live="off", and incoming messages are announced
//   once, with the sender's name, by a separate status region (VisuallyHidden role="status").
// - Each message carries its sender and time as text (hidden for your own, which look different).
// - Focus never moves when a message arrives; after sending it stays in the field.
// - The composer is a Toolbar with a text field: the field keeps its arrow keys and its Tab stop,
//   and Tab reaches Attach, the field and Send.
interface Message {
  id: number
  from: 'me' | 'ana'
  text: string
  time: string
}

const now = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
const REPLIES = ['Sounds good!', 'Let me check and get back to you.', 'Sure, see you there.']

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, from: 'ana', text: 'Are we still on for lunch tomorrow?', time: '9:41' },
  ])
  const [text, setText] = useState('')
  const [announcement, setAnnouncement] = useState('')
  const logRef = useRef<HTMLDivElement>(null)
  const replyTimer = useRef<number | undefined>(undefined)

  // Follow the conversation: scroll to the newest message (an app does it only if the person was
  // already at the end, and otherwise shows a "New messages" button).
  useEffect(() => {
    const log = logRef.current
    if (log) log.scrollTop = log.scrollHeight
  }, [messages])
  useEffect(() => () => window.clearTimeout(replyTimer.current), [])

  const send = () => {
    const body = text.trim()
    if (!body) return
    setMessages((list) => [...list, { id: list.length + 1, from: 'me', text: body, time: now() }])
    setText('')
    // A simulated reply: added to the log and announced once.
    window.clearTimeout(replyTimer.current)
    replyTimer.current = window.setTimeout(() => {
      const reply = REPLIES[Math.floor(Math.random() * REPLIES.length)]!
      setMessages((list) => [...list, { id: list.length + 1, from: 'ana', text: reply, time: now() }])
      setAnnouncement(`Ana: ${reply}`)
    }, 1500)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
      e.preventDefault()
      send()
    }
  }

  return (
    <section aria-labelledby="chat-title" style={frame}>
      <h4 id="chat-title" style={title}>Ana Martínez</h4>
      <div ref={logRef} role="log" aria-live="off" aria-labelledby="chat-title" style={log}>
        {messages.map((m) => (
          <p key={m.id} style={m.from === 'me' ? mine : theirs}>
            <VisuallyHidden>{m.from === 'me' ? 'You' : 'Ana'}, {m.time}: </VisuallyHidden>
            {m.text}
          </p>
        ))}
      </div>
      <VisuallyHidden role="status">{announcement}</VisuallyHidden>
      <Toolbar label="Message composer" variant="docked">
        <IconButton label="Attach a file"><AddIcon /></IconButton>
        <TextField style={{ flex: 1, minWidth: 0 }}>
          <TextFieldInput aria-label="Message Ana" placeholder="Message" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={onKeyDown} />
        </TextField>
        <Button disabled={text.trim() === ''} onClick={send}>Send</Button>
      </Toolbar>
    </section>
  )
}

const frame: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  inlineSize: 'min(28rem, 100%)',
  blockSize: 360,
  border: '1px solid var(--md-sys-color-outline-variant)',
  borderRadius: 'var(--md-sys-shape-corner-large)',
  overflow: 'hidden',
  background: 'var(--md-sys-color-surface)',
}
const title: CSSProperties = {
  margin: 0,
  padding: 'var(--md-sys-space-200)',
  font: 'var(--md-sys-typescale-title-medium-weight) var(--md-sys-typescale-title-medium-size) / var(--md-sys-typescale-title-medium-line-height) var(--md-sys-typescale-title-medium-font)',
  color: 'var(--md-sys-color-on-surface)',
}
const log: CSSProperties = {
  flex: 1,
  overflowY: 'auto',
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--md-sys-space-100)',
  padding: 'var(--md-sys-space-200)',
}
const bubble: CSSProperties = {
  margin: 0,
  maxInlineSize: '80%',
  padding: 'var(--md-sys-space-100) var(--md-sys-space-150)',
  borderRadius: 'var(--md-sys-shape-corner-large)',
  font: 'var(--md-sys-typescale-body-large-weight) var(--md-sys-typescale-body-large-size) / var(--md-sys-typescale-body-large-line-height) var(--md-sys-typescale-body-large-font)',
}
const theirs: CSSProperties = { ...bubble, alignSelf: 'flex-start', background: 'var(--md-sys-color-surface-container-high)', color: 'var(--md-sys-color-on-surface)' }
const mine: CSSProperties = { ...bubble, alignSelf: 'flex-end', background: 'var(--md-sys-color-primary-container)', color: 'var(--md-sys-color-on-primary-container)' }
