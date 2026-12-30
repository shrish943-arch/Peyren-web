'use client';

import React from 'react';

interface SettingsPanelProps {
  open: boolean;
  onClose: () => void;
  role?: string;
}

export default function SettingsPanel({ open, onClose, role }: SettingsPanelProps) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="fixed inset-0 bg-black/40"
        onClick={onClose}
      />
      <div className="relative bg-card border border-border rounded-xl p-6 w-full max-w-md shadow-lg">
        <h2 className="text-lg font-semibold text-foreground mb-4">Settings</h2>
        <p className="text-sm text-muted-foreground mb-4">Role: {role ?? '—'}</p>
        <button
          onClick={onClose}
          className="btn w-full"
        >
          Close
        </button>
      </div>
    </div>
  );
}
