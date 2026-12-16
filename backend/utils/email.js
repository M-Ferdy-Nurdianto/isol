import 'dotenv/config'
import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || '127.0.0.1',
  port: Number(process.env.SMTP_PORT) || 54325,
  secure: process.env.SMTP_SECURE === 'true',
  auth: process.env.SMTP_USER
    ? {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      }
    : undefined,
})

const sendWithResend = async ({ to, subject, html, from }) => {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    throw new Error('RESEND_API_KEY is not defined in environment variables')
  }

  const payload = {
    from,
    to: Array.isArray(to) ? to : [to],
    subject,
    html,
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.message || `Resend error code: ${response.status}`)
  }

  return { success: true, messageId: data.id, provider: 'resend', from }
}

const sendWithNodemailer = async ({ to, subject, html, from }) => {
  const info = await transporter.sendMail({
    from,
    to,
    subject,
    html,
  })
  return { success: true, messageId: info.messageId, provider: 'nodemailer' }
}

export const sendEmail = async (toOrPayload, maybeSubject, maybeHtml) => {
  let to, subject, html

  if (typeof toOrPayload === 'object' && toOrPayload !== null) {
    to = toOrPayload.to
    subject = toOrPayload.subject
    html = toOrPayload.html
  } else {
    to = toOrPayload
    subject = maybeSubject
    html = maybeHtml
  }

  const fromName = process.env.EMAIL_FROM_NAME || 'Kohi Sekai'
  const isOnlineResend = Boolean(
    process.env.RESEND_API_KEY && (
      process.env.EMAIL_PROVIDER !== 'smtp' &&
      process.env.EMAIL_PROVIDER !== 'nodemailer'
    )
  )

  let fromAddress = process.env.RESEND_FROM
  if (!fromAddress || fromAddress.includes('resend.dev')) {
    fromAddress = process.env.EMAIL_FROM
  }
  if (!fromAddress || fromAddress.includes('@gmail.com') || fromAddress.includes('@yahoo.com') || fromAddress.includes('resend.dev')) {
    fromAddress = 'noreply@kohiprototype.ferdy.web.id'
  }
  const from = `"${fromName}" <${fromAddress}>`

  try {
    if (isOnlineResend) {
      const result = await sendWithResend({ to, subject, html, from })
      console.log('[Email:Resend] Email sent successfully to %s | ID: %s', to, result.messageId)
      return result
    } else {
      const result = await sendWithNodemailer({ to, subject, html, from })
      console.log('[Email:Nodemailer] Email sent successfully to %s | ID: %s', to, result.messageId)
      return result
    }
  } catch (error) {
    console.error(`[Email Error] Failed sending via ${isOnlineResend ? 'Resend' : 'Nodemailer'}:`, error.message)
    return { success: false, error: error.message || error }
  }
}
