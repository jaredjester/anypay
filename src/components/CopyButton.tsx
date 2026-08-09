import { useState, useCallback } from "react";
import Button from "./Button";

interface CopyButtonProps {
  text: string;
  label?: string;
  full?: boolean;
}

export default function CopyButton({
  text,
  label = "Copy link",
  full = false,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [text]);

  return (
    <Button
      variant="secondary"
      full={full}
      onClick={handleCopy}
      aria-label={copied ? "Copied" : label}
    >
      {copied ? "✓ Copied" : label}
    </Button>
  );
}
