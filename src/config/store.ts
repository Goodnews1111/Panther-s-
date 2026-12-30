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
    label: 'PANTHER COLLECTION',
    title: 'Footwear, Corporate & Everyday Wears',
    subtitle:
      'Explore available footwear, corporate fits, casual wears, trousers, and boxer packs. Pick your size and order straight via WhatsApp.',
  },
  clientInviteParam: 'vip',
  clientInviteValue: 'join',
  /** Private owner passcode required to unlock Seller / Manager Portal at /?seller=admin */
  sellerPasscode: 'panther2026',
} as const;
