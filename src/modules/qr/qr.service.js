const ordersService = require('../orders/orders.service');

function inspectQr(qrToken) {
  const order = ordersService.getOrderByQrToken(qrToken);
  if (!order) {
    return { error: 'Codigo QR no encontrado', code: 404 };
  }
  return { order };
}

function redeemQr(qrToken, staffUserId, storeId) {
  return ordersService.verifyAndRedeemQr(qrToken, staffUserId, storeId);
}

module.exports = {
  inspectQr,
  redeemQr
};
