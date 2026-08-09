import Button from "./Button";
import { shortenAddress } from "../lib/addresses";

interface WalletButtonProps {
  address?: string;
  onConnect: () => void;
  onDisconnect: () => void;
  connecting?: boolean;
}

export default function WalletButton({
  address,
  onConnect,
  onDisconnect,
  connecting = false,
}: WalletButtonProps) {
  if (address) {
    return (
      <Button variant="secondary" onClick={onDisconnect}>
        {shortenAddress(address)}
      </Button>
    );
  }

  return (
    <Button variant="primary" onClick={onConnect} loading={connecting}>
      Connect wallet
    </Button>
  );
}
