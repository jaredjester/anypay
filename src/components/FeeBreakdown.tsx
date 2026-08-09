interface FeeBreakdownProps {
  requestedAmount: string;
  sourceAmount: string;
  sourceAsset: string;
  networkName: string;
  providerFee: string;
  appFee?: string;
  total: string;
}

export default function FeeBreakdown({
  requestedAmount,
  sourceAmount,
  sourceAsset,
  networkName,
  providerFee,
  appFee,
  total,
}: FeeBreakdownProps) {
  return (
    <div>
      <div className="fee-row">
        <span className="fee-label">Requested</span>
        <span className="fee-value">${requestedAmount}</span>
      </div>
      <div className="fee-row">
        <span className="fee-label">You pay</span>
        <span className="fee-value">
          {sourceAmount} {sourceAsset}
        </span>
      </div>
      <div className="fee-row">
        <span className="fee-label">Network</span>
        <span className="fee-value">{networkName}</span>
      </div>
      <div className="fee-row">
        <span className="fee-label">Provider fee</span>
        <span className="fee-value">${providerFee}</span>
      </div>
      {appFee && (
        <div className="fee-row">
          <span className="fee-label">Service fee</span>
          <span className="fee-value">${appFee}</span>
        </div>
      )}
      <div className="fee-total">
        <span>Total</span>
        <span>
          {total} {sourceAsset}
        </span>
      </div>
    </div>
  );
}
