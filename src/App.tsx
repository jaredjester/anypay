import { Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import DashboardPage from "./pages/DashboardPage";
import CreateRequestPage from "./pages/CreateRequestPage";
import RequestPage from "./pages/RequestPage";
import PublicPaymentPage from "./pages/PublicPaymentPage";
import PaymentStatusPage from "./pages/PaymentStatusPage";
import WalletPage from "./pages/WalletPage";
import SendPage from "./pages/SendPage";
import { ToastProvider } from "./components/Toast";

export default function App() {
  return (
    <ToastProvider>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/app" element={<DashboardPage />} />
        <Route path="/app/request" element={<CreateRequestPage />} />
        <Route path="/app/request/:id" element={<RequestPage />} />
        <Route path="/app/wallet" element={<WalletPage />} />
        <Route path="/app/wallet/send" element={<SendPage />} />
        <Route path="/p/:slug" element={<PublicPaymentPage />} />
        <Route path="/p/:slug/status/:attemptId" element={<PaymentStatusPage />} />
      </Routes>
    </ToastProvider>
  );
}
