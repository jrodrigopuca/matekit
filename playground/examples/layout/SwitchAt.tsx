import { Card, CardContent, CardHeader, CardHeadline, Stack } from '@matekit/react'

// switchAt: a row from 30rem of the Stack's own width, a column below it. It measures the
// Stack (the space its container gives it), not the window: resize the window to see it.
const PLANS = ['Free', 'Plus', 'Pro']

export default function SwitchAt() {
  return (
    <Stack switchAt="30rem" gap={200} style={{ inlineSize: '100%' }}>
      {PLANS.map((plan) => (
        <Card key={plan} variant="outlined">
          <CardHeader>
            <CardHeadline>{plan}</CardHeadline>
          </CardHeader>
          <CardContent>
            <p style={{ margin: 0 }}>Everything in the plan before, and more.</p>
          </CardContent>
        </Card>
      ))}
    </Stack>
  )
}
