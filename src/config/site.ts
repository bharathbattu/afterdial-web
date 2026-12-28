export const APP_LIVE: boolean = false
export const APP_ID = '6843984162'
export const STORE_URL = 'https://apps.apple.com/app/id' + APP_ID
export const WAITLIST_ENDPOINT = '/api/waitlist'
export const SUPPORT_EMAIL = 'bk9761790@gmail.com'

// Leave unverified accounts out of the footer.
export const SOCIAL: Record<'Instagram' | 'TikTok', string> = {
  Instagram: '',
  TikTok: '',
}
export const siteTitle = 'Afterdial — A video call from your future self'
export const introLines = [
  'Take one selfie. Share what’s on your mind.',
  'Answer a realistic AI video call from your future self.',
] as const
export const description = introLines.join(' ')
