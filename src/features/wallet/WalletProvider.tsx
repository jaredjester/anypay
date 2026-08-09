import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

/**
 * Wallet state management.
 *
 * Manages the embedded Privy wallet balance and address.
 * Phase 1 (address), Phase 8 (balance + send).
 */

interface WalletState {
  address: string | null;
  balanceUsdc: number; // atomic units
  loading: boolean;
}

interface WalletContextValue {
  wallet: WalletState;
  refreshBalance: () => Promise<void>;
}

const WalletContext = createContext<WalletContextValue>({
  wallet: { address: null, balanceUsdc: 0, loading: false },
  refreshBalance: async () => {},
});

export function useWallet() {
  return useContext(WalletContext);
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const [wallet, setWallet] = useState<WalletState>({
    address: null,
    balanceUsdc: 0,
    loading: false,
  });

  const refreshBalance = useCallback(async () => {
    // TODO Phase 8: fetch USDC balance from Base chain
    setWallet((prev) => ({ ...prev, loading: true }));
    // Stub
    setWallet((prev) => ({ ...prev, loading: false }));
  }, []);

  return (
    <WalletContext.Provider value={{ wallet, refreshBalance }}>
      {children}
    </WalletContext.Provider>
  );
}
