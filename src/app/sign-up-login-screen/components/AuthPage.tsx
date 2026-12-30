'use client';
import React, { useState } from 'react';
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';

export default function AuthPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login');

  return (
    <div className="auth">
      <div className="dark">
        <div className="logo" style={{ textDecoration: 'none', color: '#fdf3e6' }}>
          <i>▥</i>peyren
        </div>
        <div>
          <div className="lab">{mode === 'register' ? 'Start in three steps' : 'Your month at a glance'}</div>
          <h1 style={{ fontSize: '34px', marginBlock: '20px 8px' }}>
            {mode === 'register' ? 'A better way to manage rent.' : 'Good to have you back.'}
          </h1>
          <p className="m">
            {mode === 'register'
              ? 'Set up your account now. Your flats, readings and bills will have one home.'
              : 'Pick up where you left off: check rent, readings and bills.'}
          </p>
          <div className="c mt">
            {mode === 'register' ? (
              <>
                <div className="row"><span><b>01</b> Create your account</span><span className="st">Owner or tenant</span></div>
                <div className="row"><span><b>02</b> Set up or join</span><span className="st">Building or flat</span></div>
                <div className="row"><span><b>03</b> Manage rentals</span><span className="st">Readings and bills</span></div>
              </>
            ) : (
              <>
                <div className="row"><span><b>01</b> December rent</span><span className="st">Paid ✓</span></div>
                <div className="row"><span><b>02</b> Meter photo</span><span className="st">Received ✓</span></div>
                <div className="row"><span><b>03</b> Electricity bill</span><span className="st">Ready ↗</span></div>
              </>
            )}
          </div>
        </div>
        <div className="lab">{mode === 'register' ? 'New here? Welcome to Peyren' : 'Built for Indian landlords and tenants'}</div>
      </div>

      <div className="form">
        {mode === 'login' ? (
          <LoginForm onSwitchToRegister={() => setMode('register')} />
        ) : (
          <RegisterForm onSwitchToLogin={() => setMode('login')} />
        )}
      </div>
    </div>
  );
}