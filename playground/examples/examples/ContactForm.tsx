import { useRef, useState, type CSSProperties, type FormEvent } from 'react'
import {
  Button,
  CheckCircleIcon,
  Checkbox,
  DeleteIcon,
  Dialog,
  DialogActions,
  DialogContent,
  DialogHeadline,
  DialogIcon,
  DialogSupporting,
  EditIcon,
  LoadingIndicator,
  Select,
  SelectContent,
  SelectLabel,
  SelectOption,
  Shape,
  Stack,
  Switch,
  TextField,
  TextFieldInput,
  TextFieldLabel,
  TextFieldSupporting,
  TextFieldTextarea,
} from '@matekit/react'

// A contact form built from matekit components, as in an app. Sending is simulated with a
// wait. It follows the theme, palette and contrast chosen in Appearance.
const SUBJECTS = ['Question', 'Support', 'Sales'] as const
type Subject = (typeof SUBJECTS)[number]
type Status = 'editing' | 'sending' | 'sent'

export default function ContactForm() {
  const formRef = useRef<HTMLFormElement>(null)
  const [subject, setSubject] = useState<Subject>('Question')
  const [status, setStatus] = useState<Status>('editing')
  const [confirmDiscard, setConfirmDiscard] = useState(false)
  const sending = status === 'sending'

  const reset = () => {
    formRef.current?.reset()
    setSubject('Question')
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    setStatus('sending')
    setTimeout(() => setStatus('sent'), 1800)
  }

  return (
    <form ref={formRef} onSubmit={submit} aria-busy={sending} style={card}>
      <Stack direction="row" gap={200} align="center">
        {/* Shape: the icon background with one of the Expressive shapes (shapes.css). */}
        <Shape shape="cookie-9-sided" style={badge('primary-container', 56)}>
          <EditIcon />
        </Shape>
        <div>
          <strong style={title}>Write to us</strong>
          <p style={{ margin: 0, color: 'var(--md-sys-color-on-surface-variant)' }}>We reply within 48 hours</p>
        </div>
      </Stack>

      {status === 'sent' ? (
        <Stack gap={150} align="center" role="status" style={{ paddingBlock: 24, textAlign: 'center' }}>
          <Shape shape="sunny" style={badge('tertiary-container', 72)}>
            <CheckCircleIcon filled size={32} />
          </Shape>
          <p style={{ margin: 0 }}>Thank you! We got your message about “{subject.toLowerCase()}”.</p>
          <Button
            variant="tonal"
            type="button"
            onClick={() => {
              reset()
              setStatus('editing')
            }}
          >
            Write another
          </Button>
        </Stack>
      ) : (
        <>
          {/* Outlined everywhere: the lower-emphasis field Material suggests for long forms. */}
          <TextField variant="outlined" style={{ inlineSize: '100%' }}>
            <TextFieldLabel>Name</TextFieldLabel>
            <TextFieldInput name="name" required disabled={sending} />
          </TextField>
          <TextField variant="outlined" style={{ inlineSize: '100%' }}>
            <TextFieldLabel>Email</TextFieldLabel>
            <TextFieldInput name="email" type="email" disabled={sending} />
            <TextFieldSupporting>Only to answer you</TextFieldSupporting>
          </TextField>
          {/* Select: the value travels in the form with `name`, like the other fields. */}
          <Select
            variant="outlined"
            name="subject"
            required
            value={subject}
            onValueChange={(v) => setSubject(v as Subject)}
            disabled={sending}
            style={{ inlineSize: '100%' }}
          >
            <SelectLabel>Subject</SelectLabel>
            <SelectContent>
              {SUBJECTS.map((s) => (
                <SelectOption key={s} value={s}>
                  {s}
                </SelectOption>
              ))}
            </SelectContent>
          </Select>
          <TextField variant="outlined" style={{ inlineSize: '100%' }}>
            <TextFieldLabel>Message</TextFieldLabel>
            <TextFieldTextarea name="message" rows={4} disabled={sending} />
          </TextField>
          <Checkbox name="terms" required disabled={sending}>
            I accept the terms
          </Checkbox>
          <Switch name="news" defaultChecked disabled={sending}>
            Get news
          </Switch>

          <Stack direction="row" gap={100} justify="end" align="center" style={{ marginBlockStart: 8 }}>
            {sending ? (
              // LoadingIndicator: takes the place of the buttons while sending (not inside one).
              <Stack direction="row" gap={150} align="center" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                <LoadingIndicator contained label="Sending the message" />
                Sending…
              </Stack>
            ) : (
              <>
                <Button variant="text" type="button" onClick={() => setConfirmDiscard(true)}>
                  Cancel
                </Button>
                <Button type="submit">Send</Button>
              </>
            )}
          </Stack>
        </>
      )}

      {/* Alert dialog: confirms a destructive action before doing it. */}
      <Dialog alert open={confirmDiscard} onClose={() => setConfirmDiscard(false)}>
        <DialogIcon>
          <DeleteIcon />
        </DialogIcon>
        <DialogHeadline>Discard the message?</DialogHeadline>
        <DialogContent>
          <DialogSupporting>What you wrote is deleted. This cannot be undone.</DialogSupporting>
        </DialogContent>
        <DialogActions>
          <Button variant="text" type="button" data-autofocus onClick={() => setConfirmDiscard(false)}>
            Keep writing
          </Button>
          <Button
            variant="text"
            type="button"
            onClick={() => {
              reset()
              setConfirmDiscard(false)
            }}
          >
            Discard
          </Button>
        </DialogActions>
      </Dialog>
    </form>
  )
}

// minmax(0, 1fr): without it, the grid column takes the fields' minimum width and overflows.
const card: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: 16,
  boxSizing: 'border-box',
  inlineSize: 'min(100%, 420px)',
  padding: 24,
  borderRadius: 'var(--md-sys-shape-corner-extra-large)',
  background: 'var(--md-sys-color-surface-container-low)',
  color: 'var(--md-sys-color-on-surface)',
  boxShadow: 'var(--md-sys-elevation-level1)',
}

const title: CSSProperties = {
  display: 'block',
  fontFamily: 'var(--md-sys-typescale-headline-small-font)',
  fontSize: 'var(--md-sys-typescale-headline-small-size)',
  lineHeight: 'var(--md-sys-typescale-headline-small-line-height)',
  fontWeight: 'var(--md-sys-typescale-headline-small-weight)',
}

const badge = (role: string, size: number): CSSProperties => ({
  flex: 'none',
  width: size,
  height: size,
  background: `var(--md-sys-color-${role})`,
  color: `var(--md-sys-color-on-${role})`,
})
