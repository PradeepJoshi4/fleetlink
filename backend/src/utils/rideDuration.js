// Calculate ride duration (hours) as per requirement
function estimatedRideDurationHours(fromPincode, toPincode) {
  const a = parseInt(fromPincode, 10);
  const b = parseInt(toPincode, 10);

  if (Number.isNaN(a) || Number.isNaN(b)) {
    throw new Error('Invalid pincodes provided for duration calculation.');
  }

  const diff = Math.abs(b - a);
  return diff % 24; // simplified logic
}

module.exports = { estimatedRideDurationHours };
