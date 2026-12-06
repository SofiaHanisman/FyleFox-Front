import { useState } from 'react'
import { Box, IconButton, Stack, Tooltip, Typography } from '@mui/material'
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, X } from 'lucide-react'
import { format, isSameDay, isValid, parseISO } from 'date-fns'
import { DayPicker, type ChevronProps } from 'react-day-picker'
import { enGB } from 'react-day-picker/locale'
import 'react-day-picker/style.css'

import { tokens } from '../../../theme'
import type { Reminder } from '../api'
import { SectionCard } from './SectionCard'

function CalendarChevron({ orientation, className, style }: ChevronProps) {
  const Icon = orientation === 'left' ? ChevronLeft : orientation === 'right' ? ChevronRight : orientation === 'up' ? ChevronUp : ChevronDown
  return <Icon size={18} className={className} style={style} aria-hidden="true" />
}

const isDeadline = (event: Reminder) => event.id === 'completion' || event.id.startsWith('deadline:')

export function UpcomingEvents({ reminders, completionDueOn }: { reminders: Reminder[]; completionDueOn: string | null }) {
  const [month, setMonth] = useState(() => new Date())
  const [selected, setSelected] = useState<Date>()
  const calendarEvents = completionDueOn
    ? [...reminders.filter((reminder) => reminder.id !== 'completion'), { id: 'completion', title: 'Project deadline', due: completionDueOn }]
    : reminders
  const events = calendarEvents.map((reminder) => {
    const parsed = reminder.due ? parseISO(reminder.due) : null
    return { ...reminder, date: parsed && isValid(parsed) ? parsed : null }
  }).sort((first, second) => (first.date?.getTime() ?? Infinity) - (second.date?.getTime() ?? Infinity))
  const datedEvents = events.filter((event) => event.date !== null)
  const visibleEvents = selected
    ? events.filter((event) => event.date !== null && isSameDay(event.date, selected))
    : events

  const changeMonth = (nextMonth: Date) => {
    setMonth(nextMonth)
    setSelected(undefined)
  }

  return (
    <SectionCard
      title="Coming up"
      action={
        <Tooltip title="Go to today">
          <IconButton aria-label="Go to today" onClick={() => changeMonth(new Date())} sx={{ color: tokens.orange, width: 40, height: 40 }}>
            <CalendarDays size={20} />
          </IconButton>
        </Tooltip>
      }
    >
      <Box sx={{
        '& .rdp-root': {
          '--rdp-accent-color': tokens.orange,
          '--rdp-accent-background-color': tokens.orangeSoft,
          '--rdp-day-height': '44px',
          '--rdp-day-width': '44px',
          '--rdp-day_button-height': '38px',
          '--rdp-day_button-width': '38px',
          '--rdp-day_button-border-radius': '8px',
          '--rdp-selected-border': `1px solid ${tokens.orange}`,
          '--rdp-nav_button-height': '40px',
          '--rdp-nav_button-width': '40px',
          width: '100%', fontFamily: 'inherit', fontSize: 14, letterSpacing: 0,
        },
        '& .rdp-months, & .rdp-month': { width: '100%', maxWidth: 'none' },
        '& .rdp-month_grid': { width: '100%', tableLayout: 'fixed' },
        '& .rdp-month_caption': { alignItems: 'center', fontSize: 15, fontWeight: 700, marginBottom: 1 },
        '& .rdp-caption_label': { letterSpacing: 0 },
        '& .rdp-weekday': { fontSize: 11, fontWeight: 600, color: tokens.muted, opacity: 1, padding: '8px 0' },
        '& .rdp-day': { width: 'auto', padding: 0, textAlign: 'center' },
        '& .rdp-day_button': {
          position: 'relative', margin: '0 auto', fontSize: 13, fontWeight: 500,
          transition: 'background-color 120ms ease',
          '&:hover': { bgcolor: tokens.orangeSoft },
          '&:focus-visible': { outline: `2px solid ${tokens.orange}`, outlineOffset: 2 },
        },
        '& .rdp-button_previous, & .rdp-button_next': {
          color: tokens.muted, borderRadius: '8px',
          '&:hover': { bgcolor: tokens.orangeSoft, color: tokens.orange },
          '&:focus-visible': { outline: `2px solid ${tokens.orange}`, outlineOffset: 2 },
        },
        '& .rdp-chevron': { fill: 'none' },
        '& .rdp-today .rdp-day_button': { color: tokens.orangeDark, fontWeight: 700, borderColor: tokens.border },
        '& .has-event .rdp-day_button': {
          bgcolor: tokens.cream, fontWeight: 700,
          '&::after': { content: '""', position: 'absolute', bottom: 3, left: 'calc(50% - 2px)', width: 4, height: 4, borderRadius: '50%', bgcolor: tokens.orange },
        },
        '& .has-deadline .rdp-day_button': {
          bgcolor: tokens.orangeSoft, color: tokens.orangeDark, borderColor: tokens.orange,
        },
        '& .rdp-selected .rdp-day_button': {
          bgcolor: tokens.orange, color: tokens.white, fontWeight: 700,
          '&:hover': { bgcolor: tokens.orangeDark },
          '&::after': { bgcolor: tokens.white },
        },
      }}>
        <DayPicker
          mode="single"
          locale={enGB}
          month={month}
          onMonthChange={changeMonth}
          selected={selected}
          onSelect={setSelected}
          fixedWeeks
          navLayout="around"
          modifiers={{
            event: datedEvents.map((event) => event.date!),
            deadline: datedEvents.filter(isDeadline).map((event) => event.date!),
          }}
          modifiersClassNames={{ event: 'has-event', deadline: 'has-deadline' }}
          components={{ Chevron: CalendarChevron }}
          labels={{ labelDayButton: (day) => {
            const dayEvents = datedEvents.filter((event) => isSameDay(event.date!, day))
            return `${format(day, 'EEEE, d MMMM yyyy')}${dayEvents.length ? `: ${dayEvents.map((event) => event.title).join(', ')}` : ''}`
          } }}
        />
      </Box>

      <Box sx={{ borderTop: `1px solid ${tokens.border}`, pt: 2 }}>
        <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 1.25, minHeight: 32 }}>
          <Typography component="h3" sx={{ fontSize: 13, fontWeight: 700, color: tokens.body }} aria-live="polite">
            {selected ? format(selected, 'EEE, d MMM') : 'All events'}
          </Typography>
          {selected && (
            <Tooltip title="Show all events">
              <IconButton aria-label="Show all events" size="small" onClick={() => setSelected(undefined)}>
                <X size={16} />
              </IconButton>
            </Tooltip>
          )}
        </Stack>
        {visibleEvents.length === 0 && (
          <Typography sx={{ fontSize: 13, color: tokens.muted, py: 1 }}>
            {selected ? 'No events on this date' : 'No events yet'}
          </Typography>
        )}
        <Stack component="ul" spacing={1.5} aria-label="Upcoming events" tabIndex={visibleEvents.length > 4 ? 0 : undefined}
          sx={{ listStyle: 'none', m: 0, p: 0, maxHeight: 260, overflowY: 'auto', scrollbarWidth: 'thin', scrollbarColor: `${tokens.border} transparent`, '&:focus-visible': { outline: `2px solid ${tokens.orange}`, outlineOffset: 2 } }}>
          {visibleEvents.map((event) => (
            <Stack component="li" key={event.id} direction="row" spacing={1.5} sx={{ alignItems: 'center', minWidth: 0 }}>
              <Box sx={{ width: 42, height: 46, flexShrink: 0, borderRadius: '8px', bgcolor: isDeadline(event) ? tokens.orange : event.date ? tokens.orangeSoft : '#F5F5F4', display: 'grid', alignContent: 'center', textAlign: 'center' }}>
                <Typography sx={{ fontSize: 10, fontWeight: 600, color: isDeadline(event) ? tokens.white : tokens.muted, lineHeight: 1.3 }}>
                  {event.date ? format(event.date, 'MMM').toUpperCase() : 'TBD'}
                </Typography>
                <Typography sx={{ fontSize: 17, fontWeight: 700, color: isDeadline(event) ? tokens.white : event.date ? tokens.orangeDark : tokens.muted, lineHeight: 1.3 }}>
                  {event.date ? format(event.date, 'd') : '--'}
                </Typography>
              </Box>
              <Stack sx={{ minWidth: 0 }} spacing={0.25}>
                <Typography sx={{ fontSize: 13, fontWeight: 600, overflowWrap: 'anywhere', lineHeight: 1.4 }}>{event.title}</Typography>
                <Typography sx={{ fontSize: 11, color: tokens.muted }}>{event.date ? format(event.date, 'EEEE, d MMM yyyy') : 'No date set'}</Typography>
              </Stack>
            </Stack>
          ))}
        </Stack>
      </Box>
    </SectionCard>
  )
}