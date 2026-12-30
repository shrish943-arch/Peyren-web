'use client';
import React, { useRef } from 'react';

interface Props {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export default function PhoneInput({ value, onChange, placeholder = '+91 XXXXX XXXXX', disabled, className }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, '');
    if (raw.length > 10) return;
    onChange(raw);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const target = e.target as HTMLInputElement;
    if (e.key === 'Backspace' && target.value.length <= 4) {
      e.preventDefault();
    }
  };

  return (
    <div className="relative flex items-center clay-input w-full">
      <span className="px-3 text-sm text-muted-foreground select-none">+91</span>
      <input
        type="tel"
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder.replace('+91 ', '')}
        disabled={disabled}
        className="flex-1 bg-transparent text-sm text-foreground outline-none px-2"
        maxLength={10}
        autoComplete="off"
      />
    </div>
  );
}