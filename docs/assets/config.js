// Site settings. After editing, run python3 tools/build.py and push, so visitors get the change right away.
// submitUrl: the Google Apps Script web app that saves every form (see apps-script/README.md).
// metaPixelId: your Meta (Facebook/Instagram) Pixel ID, e.g. '123456789012345'. Leave '' to keep it off.
// ga4Id: your Google Analytics 4 measurement ID, e.g. 'G-ABC123XYZ'. Leave '' to keep it off.
// cfBeaconToken: your Cloudflare Web Analytics token (free, no cookies). Leave '' to keep it off.
// photoUpload: true shows the photo button on the homeowner form. Turn it on only after the form script
//   with photo saving is deployed (apps-script/README.md, "Photos"), or photos won't be saved.
window.DS_CONFIG = {
  submitUrl: 'https://script.google.com/macros/s/AKfycbzZ0rrS3lUxmLnvFHG7VLuVSOwydx-sx8vSE_FXqqksd3yehNwRbZt_JPAkly1RmBl7/exec',
  metaPixelId: '',
  ga4Id: '',
  cfBeaconToken: '',
  photoUpload: false
};
