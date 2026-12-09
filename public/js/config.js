// DR Moving Co. — Shared public configuration.
// All values here are safe to expose publicly. Replace placeholders with real
// values once the owner supplies them (phone, Formspree ID, canonical URL).
window.DRMoving = window.DRMoving || {};
window.DRMoving.config = {
  siteUrl: 'https://drmoving.example.com',
  phone: '+1-XXX-XXX-XXXX',
  email: 'info@drmoving.example.com',
  formspreeEndpoint: 'https://formspree.io/f/YOUR_FORMSPREE_ID',
  languages: {
    en: { label: 'English', path: '/en/' },
    es: { label: 'Espa\u00f1ol', path: '/es/' }
  },
  routeMap: {
    en: {
      home: '/en/',
      quote: '/en/request-a-quote/',
      success: '/en/request-received/'
    },
    es: {
      home: '/es/',
      quote: '/es/solicitar-presupuesto/',
      success: '/es/solicitud-recibida/'
    }
  }
  // Moving cost calculator pricing lives in /public/js/calculator-config.js.
};
