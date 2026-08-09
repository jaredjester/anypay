import { useEffect, useRef } from "react";

interface QRCodeProps {
  value: string;
  size?: number;
}

/**
 * QR code component.
 * Renders via QR code API — no client-side library needed.
 * For production, a lightweight QR generator can be bundled instead.
 */
export default function QRCode({ value, size = 200 }: QRCodeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Use a simple QR code generation approach
    // This generates a QR via the Google Charts API as a fallback
    // For MVP, we use an img-based approach for simplicity
    const img = new Image();
    img.src = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(value)}&margin=8`;
    img.onload = () => {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        canvas.width = size;
        canvas.height = size;
        ctx.drawImage(img, 0, 0, size, size);
      }
    };
  }, [value, size]);

  return (
    <div className="qr-container">
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        aria-label="QR code payment link"
        style={{ borderRadius: "var(--radius-md)" }}
      />
    </div>
  );
}
