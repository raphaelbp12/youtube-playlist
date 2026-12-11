import { Button, Group } from '@mantine/core'

/** Nudge sizes in seconds. */
const NUDGE_STEPS = [10, 1, 0.5, 0.01]

interface Props {
  /** Names the field, for example `Start`; used in each button's accessible label. */
  label: string
  disabled?: boolean
  /** Called with the signed number of seconds to move the field. */
  onNudge: (delta: number) => void
}

/** A minus and a plus button for each nudge size. */
export function NudgeButtons({ label, disabled, onNudge }: Props) {
  return (
    <Group gap={4} wrap="nowrap">
      {NUDGE_STEPS.flatMap((step) =>
        [-1, 1].map((sign) => (
          <Button
            key={sign * step}
            size="compact-xs"
            variant="default"
            disabled={disabled}
            aria-label={`${label} ${sign < 0 ? '-' : '+'}${step}s`}
            onClick={() => onNudge(sign * step)}
          >
            {sign < 0 ? '-' : '+'}
            {step}
          </Button>
        )),
      )}
    </Group>
  )
}
