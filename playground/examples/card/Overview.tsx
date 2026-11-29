import { Button, Card, CardActions, CardContent, CardHeader, CardHeadline, CardMedia, CardPrimaryAction, CardSubhead, IconButton, MoreVertIcon } from '@matekit/react'

// The primary action wraps the headline: the whole card leads there, and the buttons
// in the header and CardActions are still separate controls.
export default function Overview() {
  return (
    <Card variant="elevated" style={{ inlineSize: 'min(100%, 360px)' }}>
      <CardHeader>
        <CardHeadline>
          <CardPrimaryAction href="#card">Trip notes</CardPrimaryAction>
        </CardHeadline>
        <CardSubhead>Ana · 2 hours ago</CardSubhead>
        <IconButton label="More options" size="sm">
          <MoreVertIcon />
        </IconButton>
      </CardHeader>
      <CardMedia>
        {/* Your <img src="…" alt="" />: it covers the media area. */}
        <div style={{ background: 'linear-gradient(160deg, var(--md-sys-color-primary-container), var(--md-sys-color-secondary))' }} />
      </CardMedia>
      <CardContent>
        <p>Three days in the mountains: the route, the refuges and what to pack.</p>
        <CardActions>
          <Button variant="outlined" size="sm">Share</Button>
          <Button size="sm">Open</Button>
        </CardActions>
      </CardContent>
    </Card>
  )
}
