'use client';
import React, { useRef } from 'react';

interface Props {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
}

export default function OTPInput({ value, onChange, disabled, className }: Props) {
  const inputs = useRef<HTMLInputElement[]>([]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const char = (e.target as HTMLInputElement).value.replace(/\D/g, '');
    if (!char) return;
    const digits = value.split('');
    digits[index] = char;
    onChange(digits.join(''));
    if (index < 5) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Backspace') {
      (e.target as HTMLInputElement).value = '';
      const digits = value.split('');
      digits[index] = '';
      onChange(digits.join(''));
      if (index > 0) {
        inputs.current[index - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    onChange(pasted);
  };

  return (
    <div className={`flex gap-2 justify-center ${className ?? ''}`} onPaste={handlePaste}>
      {Array.from({ length: 6 }).map((_, i) => (
        <input
          key={i}
          ref={(el) => { if (el) inputs.current[i] = el; }}
          type="text"
          value={value[i] ?? ''}
          onChange={(e) => handleChange(e, i)}
          onKeyDown={(e) => handleKeyDown(e, i)}
          disabled={disabled}
          maxLength={1}
          autoComplete="one-time-code"
          className="w-10 h-12 text-center text-xl font-bold rounded-xl input-field text-foreground"
          autoFocus={i === 0 && !disabled}
        />
      ))}
    </div>
  );
}