const crypto = require('node:crypto');
const QRCode = require('qrcode');

function generateOrderQrToken() {
  return `DM-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

async function generateQrDataUrl(text) {
  return QRCode.toDataURL(text, {
    errorCorrectionLevel: 'M',
    margin: 2,
    width: 300
  });
}

async function generateQrSvg(text) {
  return QRCode.toString(text, {
    type: 'svg',
    errorCorrectionLevel: 'M',
    margin: 2
  });
}

module.exports = {
  generateOrderQrToken,
  generateQrDataUrl,
  generateQrSvg
};
