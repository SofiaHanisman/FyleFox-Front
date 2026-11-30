import { useRef, useState, type DragEvent } from 'react'
import { Alert, Box, Button, Typography } from '@mui/material'

import { tokens } from '../../../theme'
import { SectionCard } from './SectionCard'

export function InvoiceCheckCard({ invoiceEmail }: { invoiceEmail: string }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [fileName, setFileName] = useState<string | null>(null)

  const handleDrop = (event: DragEvent) => {
    event.preventDefault()
    setDragging(false)
    const file = event.dataTransfer.files[0]
    if (file) setFileName(file.name)
  }

  return (
    <SectionCard eyebrow="Check before you pay" title="Got the final invoice?" highlight>
      <Typography sx={{ fontSize: 14, lineHeight: 1.5, color: tokens.body }}>
        Drop it in or forward it to <strong>{invoiceEmail}</strong>. We’ll check every line against the accepted quote
        and agreed changes.
      </Typography>

      <Box
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        sx={{
          border: `2px dashed ${dragging ? tokens.orange : tokens.orangeBright}`,
          bgcolor: dragging ? tokens.orangeSoft : tokens.cream,
          borderRadius: '12px',
          p: 3,
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 1.5,
          transition: 'background-color .15s',
        }}
      >
        <Typography sx={{ fontSize: 14, color: tokens.body }}>Drop invoice here · photo · PDF · email</Typography>
        <Button variant="contained" onClick={() => inputRef.current?.click()}>
          Choose a file
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,image/*,.eml"
          hidden
          onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)}
        />
      </Box>

      {fileName && (
        <Alert severity="info">
          Got <strong>{fileName}</strong>. Invoice checking is coming soon, so nothing has been uploaded yet.
        </Alert>
      )}
    </SectionCard>
  )
}
