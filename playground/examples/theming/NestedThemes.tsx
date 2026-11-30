import { Button, Card, CardActions, CardContent, CardHeader, CardHeadline, Stack } from '@matekit/react'

// The attributes work on any element, and nest: each card picks its own palette, theme and
// contrast, whatever the page around it uses. The palettes need their stylesheet
// (@matekit/react/palettes/index.css, or one file per palette).
const VARIANTS = [
  { palette: 'baseline', theme: 'light', contrast: 'standard' },
  { palette: 'green', theme: 'dark', contrast: 'standard' },
  { palette: 'orange', theme: 'light', contrast: 'high' },
] as const

export default function NestedThemes() {
  return (
    <Stack direction="row" gap={200} wrap>
      {VARIANTS.map(({ palette, theme, contrast }) => (
        <div key={palette} data-palette={palette} data-theme={theme} data-contrast={contrast}>
          <Card variant="filled" style={{ inlineSize: 200 }}>
            <CardHeader>
              <CardHeadline>{palette}</CardHeadline>
            </CardHeader>
            <CardContent>
              <p style={{ margin: 0 }}>
                {theme}, {contrast} contrast
              </p>
            </CardContent>
            <CardActions>
              <Button>Action</Button>
            </CardActions>
          </Card>
        </div>
      ))}
    </Stack>
  )
}
