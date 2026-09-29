function getIsoTimestamp() {
  return new Date().toISOString();
}

function calculateEstimatedReadyTime(storeAvgMinutes, maxProductPrepMinutes, activeOrdersInStore) {
  const queueBuffer = Math.min(activeOrdersInStore * 3, 45);
  const totalMinutes = Math.max(storeAvgMinutes, maxProductPrepMinutes) + queueBuffer;
  const readyDate = new Date(Date.now() + totalMinutes * 60 * 1000);
  return {
    estimatedMinutes: totalMinutes,
    estimatedReadyAt: readyDate.toISOString()
  };
}

function isStoreOpenNow(openingTime, closingTime) {
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const [openHour, openMin] = openingTime.split(':').map((v) => Number.parseInt(v, 10));
  const [closeHour, closeMin] = closingTime.split(':').map((v) => Number.parseInt(v, 10));

  const openTotalMinutes = openHour * 60 + openMin;
  const closeTotalMinutes = closeHour * 60 + closeMin;

  return currentMinutes >= openTotalMinutes && currentMinutes <= closeTotalMinutes;
}

module.exports = {
  getIsoTimestamp,
  calculateEstimatedReadyTime,
  isStoreOpenNow
};
