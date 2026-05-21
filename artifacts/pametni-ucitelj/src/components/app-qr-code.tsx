import { QRCodeSVG } from "qrcode.react";

const APP_URL = typeof window !== "undefined"
  ? window.location.origin
  : "https://pametni-ucitelj.replit.app";

interface AppQRCodeProps {
  size?: number;
  className?: string;
  showLabel?: boolean;
  compact?: boolean;
}

export function AppQRCode({ size = 120, className = "", showLabel = true, compact = false }: AppQRCodeProps) {
  return (
    <div className={`flex flex-col items-center gap-2 ${className}`}>
      <div className={`rounded-xl overflow-hidden border-4 border-white shadow-md bg-white ${compact ? "p-1" : "p-2"}`}>
        <QRCodeSVG
          value={APP_URL}
          size={size}
          fgColor="#4f46e5"
          bgColor="#ffffff"
          level="M"
          includeMargin={false}
        />
      </div>
      {showLabel && (
        <div className="text-center">
          <p className="text-xs font-semibold text-foreground">Skeniraj i otvori app</p>
          {!compact && (
            <p className="text-[10px] text-muted-foreground mt-0.5 max-w-[140px] leading-tight break-all">
              {APP_URL}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
