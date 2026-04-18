const QRCode = require('qrcode');
const { nanoid } = require('nanoid');

/**
 * Generate a QR code as a base64 data URL (PNG).
 */
async function generateQRCode(url) {
  const dataUrl = await QRCode.toDataURL(url, {
    width: 512,
    margin: 2,
    color: {
      dark: '#000000',
      light: '#ffffff',
    },
  });
  return dataUrl;
}

/**
 * Generate a unique 8-character short code.
 */
function generateShortCode() {
  return nanoid(8);
}

module.exports = {
  generateQRCode,
  generateShortCode,
};
