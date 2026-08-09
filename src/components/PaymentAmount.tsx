import { formatUsd } from "../lib/money";

interface PaymentAmountProps {
  amount: string;
  size?: "default" | "large";
}

export default function PaymentAmount({
  amount,
  size = "default",
}: PaymentAmountProps) {
  const className = size === "large" ? "amount-large" : "";
  return <span className={className}>{formatUsd(amount)}</span>;
}
