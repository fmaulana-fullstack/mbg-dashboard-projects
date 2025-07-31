// src/utils/formatters.ts

export const formatCurrency = (amount: number | string | undefined): string => {
  if (amount === undefined || amount === null) return "Rp 0";
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  if (isNaN(num)) return "Rp 0";
  return `Rp ${num.toLocaleString("id-ID")}`;
};

export const formatNumber = (num: number | string | undefined): string => {
  if (num === undefined || num === null) return "0";
  const parsed = typeof num === "string" ? parseFloat(num) : num;
  if (isNaN(parsed)) return "0";
  return parsed.toLocaleString("id-ID");
};

export const calculateItemTotal = (item: any): number => {
  if (!item) return 0;
  const quantity = Number(item.quantity) || 0;
  const unitPrice = Number(item.unitPrice) || 0;
  return quantity * unitPrice;
};
