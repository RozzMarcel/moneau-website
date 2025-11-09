// Generate a unique risk ID in the format R001, R002, etc.
export const generateRiskId = (lastId?: string): string => {
  if (!lastId) {
    return 'R001';
  }

  // Extract the number from the last ID
  const lastNumber = parseInt(lastId.substring(1));
  // Generate the next number and pad with zeros
  const nextNumber = (lastNumber + 1).toString().padStart(3, '0');
  return `R${nextNumber}`;
};