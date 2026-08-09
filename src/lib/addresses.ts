/**
 * Address utilities.
 */

const EVM_ADDRESS_RE = /^0x[a-fA-F0-9]{40}$/;

export function isValidEvmAddress(address: string): boolean {
  return EVM_ADDRESS_RE.test(address);
}

export function shortenAddress(address: string): string {
  if (!isValidEvmAddress(address)) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function formatAddress(address: string): string {
  return shortenAddress(address);
}
