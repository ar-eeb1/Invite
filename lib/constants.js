export const EVENT_TYPES = [
  'Wedding',
  'Engagement',
  'Reception',
  'Save the Date',
  'Birthday',
  'Anniversary',
  'Party',
  'Other',
];

export const WEDDING_BACKGROUND_IMAGE =
  'https://res.cloudinary.com/dliahmplq/image/upload/v1797190216/Elegant_Mughal_Garden_Wedding_Invitation_lmk8tk.png';
export const GRADUATION_BACKGROUND_IMAGE =
  'https://res.cloudinary.com/dliahmplq/image/upload/v1797190530/Elegant_Graduation_Garden_Invitation_uxjmyc.png';
export const ENGAGEMENT_BACKGROUND_IMAGE =
  'https://res.cloudinary.com/dliahmplq/image/upload/v1797188664/Pastel_Graduation_Engagement_Invitation_Template_yzqyuh.png';

export const getSocialPreviewImage = (imageUrl) =>
  imageUrl.replace(
    '/image/upload/',
    '/image/upload/c_pad,w_1200,h_630,b_white/',
  );

export const CARD_TEMPLATES = [
  {
    id: 'engagement-floral',
    name: 'Floral Engagement',
    eventType: 'Engagement',
    image: WEDDING_BACKGROUND_IMAGE,
    fallback: '/templates/template-sm.jpg',
  },
];
