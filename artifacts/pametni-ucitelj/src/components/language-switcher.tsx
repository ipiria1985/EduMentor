import { useState, useCallback } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  LANGUAGE_OPTIONS,
  getCurrentLanguageOption,
  applyByLangCode,
} from "@/lib/language-codes";

interface LanguageSwitcherProps {
  compact?: boolean; // show only flag on mobile
}

export function LanguageSwitcher({ compact = false }: LanguageSwitcherProps) {
  const [current, setCurrent] = useState(() => getCurrentLanguageOption());

  const handleSelect = useCallback((code: string) => {
    applyByLangCode(code);
    const next = LANGUAGE_OPTIONS.find((l) => l.code === code);
    if (next) setCurrent(next);
  }, []);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-9 gap-1.5 px-2.5 rounded-xl font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
          aria-label="Promijeni jezik"
        >
          <span className="text-base leading-none">{current.flag}</span>
          {!compact && (
            <span className="text-xs font-semibold tracking-wide">{current.abbr}</span>
          )}
          <ChevronDown size={13} className="opacity-50" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-52 max-h-80 overflow-y-auto p-1"
        sideOffset={6}
      >
        {LANGUAGE_OPTIONS.map((lang) => (
          <DropdownMenuItem
            key={`${lang.code}-${lang.abbr}`}
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg cursor-pointer"
            onSelect={() => handleSelect(lang.code)}
          >
            <span className="text-base w-6 text-center leading-none flex-shrink-0">
              {lang.flag}
            </span>
            <span className="flex-1 text-sm">{lang.name}</span>
            <span className="text-xs text-muted-foreground font-mono">{lang.abbr}</span>
            {current.code === lang.code && current.abbr === lang.abbr && (
              <Check size={13} className="text-primary flex-shrink-0" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
