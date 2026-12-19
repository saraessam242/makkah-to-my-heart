// ─────────────────────────────────────────────────────────────
//  Default personalization. Change these to reuse the gift for
//  another student WITHOUT using the app's Settings screen, then
//  rebuild (npm run build) or regenerate the print PDF.
// ─────────────────────────────────────────────────────────────
// The course app this journal belongs to (the "Back to the course" button).
export const COURSE_URL = 'https://saraessam242.github.io/umrah-journey/';

export const DEFAULTS = {
  studentName: '',               // e.g. 'مريم'  — leave '' for a handwritten line
  teacherName: 'Teacher Sara Essam',
  academyName: 'Cordoba World Academy',
  travelDate: '',
  teacherPin: '',                // optional code that locks Settings (set in the app)
  lang: 'ar',                    // 'ar' | 'en'
  sound: false,                  // sound is OFF by default
  volume: 0.6,
};
