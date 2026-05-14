import { jsPDF } from 'jspdf'

interface CertificateData {
  recipientName: string
  trainingTitle: string
  category: string
  issuedDate: string
  certificateId: string
}

export function generateCertificatePDF(data: CertificateData): jsPDF {
  // Landscape A4
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
  const W = 297
  const H = 210

  // ─── Background ──────────────────────────────────────────
  // Deep navy background
  doc.setFillColor(15, 23, 42) // slate-900
  doc.rect(0, 0, W, H, 'F')

  // Subtle gradient overlay (simulated with transparent rects)
  doc.setFillColor(99, 102, 241) // indigo-500
  doc.setGState(doc.GState({ opacity: 0.06 }))
  doc.rect(0, 0, W, H, 'F')
  doc.setGState(doc.GState({ opacity: 1 }))

  // ─── Border Frame ────────────────────────────────────────
  const margin = 12
  // Outer gold border
  doc.setDrawColor(234, 179, 8) // amber/gold
  doc.setLineWidth(1.5)
  doc.roundedRect(margin, margin, W - margin * 2, H - margin * 2, 4, 4, 'S')

  // Inner subtle border
  doc.setDrawColor(100, 116, 139) // slate-500
  doc.setLineWidth(0.3)
  doc.setGState(doc.GState({ opacity: 0.3 }))
  doc.roundedRect(margin + 4, margin + 4, W - margin * 2 - 8, H - margin * 2 - 8, 3, 3, 'S')
  doc.setGState(doc.GState({ opacity: 1 }))

  // ─── Corner Ornaments (gold accent dots) ─────────────────
  const corners = [
    [margin + 8, margin + 8],
    [W - margin - 8, margin + 8],
    [margin + 8, H - margin - 8],
    [W - margin - 8, H - margin - 8],
  ]
  doc.setFillColor(234, 179, 8)
  corners.forEach(([x, y]) => {
    doc.circle(x, y, 1.5, 'F')
  })

  // ─── Decorative Lines ────────────────────────────────────
  // Top gold accent line
  doc.setDrawColor(234, 179, 8)
  doc.setLineWidth(0.5)
  doc.setGState(doc.GState({ opacity: 0.4 }))
  doc.line(W / 2 - 60, margin + 18, W / 2 + 60, margin + 18)
  doc.setGState(doc.GState({ opacity: 1 }))

  // ─── Header: LMS Badge ───────────────────────────────────
  const centerX = W / 2

  // Small "LMS" badge
  doc.setFillColor(99, 102, 241) // indigo-500
  doc.setGState(doc.GState({ opacity: 0.15 }))
  doc.roundedRect(centerX - 15, margin + 22, 30, 10, 2, 2, 'F')
  doc.setGState(doc.GState({ opacity: 1 }))
  doc.setFontSize(8)
  doc.setTextColor(99, 102, 241)
  doc.setFont('helvetica', 'bold')
  doc.text('LMS', centerX, margin + 28.5, { align: 'center' })

  // ─── Title: CERTIFICATE OF COMPLETION ────────────────────
  doc.setFontSize(28)
  doc.setTextColor(248, 250, 252) // slate-50
  doc.setFont('helvetica', 'bold')
  doc.text('CERTIFICATE', centerX, margin + 50, { align: 'center' })

  doc.setFontSize(11)
  doc.setTextColor(148, 163, 184) // slate-400
  doc.setFont('helvetica', 'normal')
  doc.text('OF COMPLETION', centerX, margin + 58, { align: 'center' })

  // Decorative line under title
  doc.setDrawColor(234, 179, 8)
  doc.setLineWidth(0.6)
  doc.line(centerX - 30, margin + 63, centerX + 30, margin + 63)

  // Small diamond ornament
  doc.setFillColor(234, 179, 8)
  const dY = margin + 63
  doc.moveTo(centerX, dY - 2)
  doc.lineTo(centerX + 2, dY)
  doc.lineTo(centerX, dY + 2)
  doc.lineTo(centerX - 2, dY)
  doc.fill()

  // ─── Subtitle ────────────────────────────────────────────
  doc.setFontSize(10)
  doc.setTextColor(148, 163, 184)
  doc.setFont('helvetica', 'normal')
  doc.text('This is to certify that', centerX, margin + 75, { align: 'center' })

  // ─── Recipient Name ──────────────────────────────────────
  doc.setFontSize(32)
  doc.setTextColor(248, 250, 252)
  doc.setFont('helvetica', 'bold')
  doc.text(data.recipientName, centerX, margin + 92, { align: 'center' })

  // Underline for name
  const nameWidth = doc.getTextWidth(data.recipientName)
  doc.setDrawColor(234, 179, 8)
  doc.setLineWidth(0.4)
  doc.setGState(doc.GState({ opacity: 0.5 }))
  doc.line(centerX - nameWidth / 2 - 5, margin + 95, centerX + nameWidth / 2 + 5, margin + 95)
  doc.setGState(doc.GState({ opacity: 1 }))

  // ─── Completion text ─────────────────────────────────────
  doc.setFontSize(10)
  doc.setTextColor(148, 163, 184)
  doc.setFont('helvetica', 'normal')
  doc.text('has successfully completed the training program', centerX, margin + 105, { align: 'center' })

  // ─── Training Title ──────────────────────────────────────
  doc.setFontSize(20)
  doc.setTextColor(99, 102, 241) // indigo for the course name
  doc.setFont('helvetica', 'bold')

  // Handle long titles
  const maxTitleWidth = W - margin * 2 - 60
  const titleLines = doc.splitTextToSize(data.trainingTitle, maxTitleWidth)
  const titleStartY = margin + 118
  titleLines.forEach((line: string, i: number) => {
    doc.text(line, centerX, titleStartY + i * 9, { align: 'center' })
  })

  const afterTitleY = titleStartY + titleLines.length * 9 + 2

  // Category badge
  doc.setFillColor(99, 102, 241)
  doc.setGState(doc.GState({ opacity: 0.12 }))
  const catWidth = doc.getTextWidth(data.category) * 0.4 + 12
  doc.roundedRect(centerX - catWidth / 2, afterTitleY, catWidth, 7, 2, 2, 'F')
  doc.setGState(doc.GState({ opacity: 1 }))
  doc.setFontSize(7)
  doc.setTextColor(129, 140, 248) // indigo-400
  doc.setFont('helvetica', 'bold')
  doc.text(data.category.toUpperCase(), centerX, afterTitleY + 5, { align: 'center' })

  // ─── Footer Section ──────────────────────────────────────
  const footerY = H - margin - 35

  // Left: Date
  doc.setFontSize(8)
  doc.setTextColor(100, 116, 139)
  doc.setFont('helvetica', 'normal')
  doc.text('Date Issued', margin + 30, footerY, { align: 'center' })
  doc.setFontSize(10)
  doc.setTextColor(226, 232, 240)
  doc.setFont('helvetica', 'bold')
  doc.text(data.issuedDate, margin + 30, footerY + 6, { align: 'center' })

  // Signature line
  doc.setDrawColor(100, 116, 139)
  doc.setLineWidth(0.3)
  doc.setGState(doc.GState({ opacity: 0.5 }))
  doc.line(margin + 10, footerY - 3, margin + 50, footerY - 3)
  doc.setGState(doc.GState({ opacity: 1 }))

  // Center: Certificate ID
  doc.setFontSize(8)
  doc.setTextColor(100, 116, 139)
  doc.setFont('helvetica', 'normal')
  doc.text('Certificate ID', centerX, footerY, { align: 'center' })
  doc.setFontSize(9)
  doc.setTextColor(226, 232, 240)
  doc.setFont('helvetica', 'bold')
  doc.text(data.certificateId, centerX, footerY + 6, { align: 'center' })

  // Right: Authorized signature
  doc.setFontSize(8)
  doc.setTextColor(100, 116, 139)
  doc.setFont('helvetica', 'normal')
  doc.text('Authorized By', W - margin - 30, footerY, { align: 'center' })
  doc.setFontSize(10)
  doc.setTextColor(226, 232, 240)
  doc.setFont('helvetica', 'bold')
  doc.text('LMS Admin', W - margin - 30, footerY + 6, { align: 'center' })

  // Right signature line
  doc.setDrawColor(100, 116, 139)
  doc.setLineWidth(0.3)
  doc.setGState(doc.GState({ opacity: 0.5 }))
  doc.line(W - margin - 50, footerY - 3, W - margin - 10, footerY - 3)
  doc.setGState(doc.GState({ opacity: 1 }))

  // ─── Bottom stamp ────────────────────────────────────────
  // Verified stamp circle
  doc.setDrawColor(34, 197, 94) // green-500
  doc.setLineWidth(0.5)
  doc.setGState(doc.GState({ opacity: 0.3 }))
  doc.circle(centerX, footerY + 18, 6, 'S')
  doc.setGState(doc.GState({ opacity: 1 }))

  doc.setFontSize(5)
  doc.setTextColor(34, 197, 94)
  doc.setFont('helvetica', 'bold')
  doc.text('VERIFIED', centerX, footerY + 19.5, { align: 'center' })

  return doc
}

export function downloadCertificatePDF(data: CertificateData) {
  const doc = generateCertificatePDF(data)
  const fileName = `Certificate_${data.trainingTitle.replace(/[^a-zA-Z0-9]/g, '_')}_${data.recipientName.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`
  doc.save(fileName)
}

export function getCertificateDataURL(data: CertificateData): string {
  const doc = generateCertificatePDF(data)
  return doc.output('datauristring')
}
