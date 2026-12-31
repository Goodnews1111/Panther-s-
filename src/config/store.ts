export const STORE_CONFIG = {
  brandName: 'PANTHER',
  brandSubtitle: 'Fashion & Apparel',
  logoPath: '/images/panther-logo.jpg',
  tagline: 'Footwear, corporate wears, casual fits, trousers & boxers — browse and order directly.',
  // Replace with your client's WhatsApp number (country code + number, no '+' or spaces)
  whatsappNumber: '2348121490129',
  instagramHandle: '@panther.apparel',
  phoneDisplay: '+234 812 149 0129',
  currency: {
    code: 'USD',
    symbol: '$',
    locale: 'en-US',
  },
  freeDeliveryThreshold: 80,
  deliveryNote: 'Direct WhatsApp ordering • Fast nationwide dispatch',
  hero: {
    label: 'PANTHER HOUSE',
    title: 'Dressed To Stand Out',
    subtitle:
      'Sharp silhouettes built for every room—from suede loafers and crisp sneakers to boardroom tailoring and daily essentials.',
  },
  clientInviteParam: 'vip',
  clientInviteValue: 'join',
  /** Private owner passcode required to unlock Seller / Manager Portal at /?seller=admin */
  sellerPasscode: 'panther2026',
  /** Optional custom MP3 path (e.g. '/audio/panther-theme.mp3'). Leave empty to use built-in studio hit beat */
  introAudioUrl: '',
} as const;
