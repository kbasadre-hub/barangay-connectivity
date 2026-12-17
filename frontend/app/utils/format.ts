export function formatDate(value: string) {
  return new Date(value).toLocaleString('en-PH', {
    timeZone: 'Asia/Manila',
    dateStyle: 'medium',
    timeStyle: 'short'
  })
}

export function formatDay(value: string) {
  return new Date(value).toLocaleDateString('en-PH', {
    timeZone: 'Asia/Manila',
    dateStyle: 'medium'
  })
}

export function slug(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-')
}

export const DOCUMENT_TYPES = [
  'Barangay Clearance',
  'Certificate of Residency',
  'Certificate of Indigency',
  'Business Clearance'
]

export const REQUEST_STATUSES = [
  'Pending',
  'Processing',
  'Ready for Pickup',
  'Released',
  'Rejected'
]

export const CONCERN_CATEGORIES = [
  'Infrastructure',
  'Peace and Order',
  'Sanitation',
  'Health',
  'Noise',
  'Other'
]

export const CONCERN_STATUSES = ['Open', 'In Progress', 'Resolved', 'Closed']
export const ANNOUNCEMENT_CATEGORIES = ['General', 'Event', 'Health', 'Safety', 'Emergency']
