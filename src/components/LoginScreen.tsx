/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, Lock, KeyRound, ShieldCheck, ClipboardCheck, ArrowRight, TableProperties, HelpCircle, LogOut } from 'lucide-react';
import { Usuario } from '../types';

interface LoginScreenProps {
  usuarios: Usuario[];
  isLoading: boolean;
  onLoginSuccess: (user: Usuario) => void;
  onRegisterUser: (username: string, password_hash: string, role: 'admin' | 'mesero') => Promise<void>;
  googleUserEmail: string;
  onLogoutGoogle: () => void;
}

export default function LoginScreen({
  usuarios,
  isLoading,
  onLoginSuccess,
  onRegisterUser,
  googleUserEmail,
  onLogoutGoogle,
}: LoginScreenProps) {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  
  // Form fields
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<'admin' | 'mesero'>('mesero');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setSuccessMsg('');

    if (!username.trim() || !password) {
      setAuthError('Por favor introduce tu usuario y contraseña.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (activeTab === 'login') {
        // Authenticate against retrieved list
        const match = usuarios.find(
          u => u.username.toLowerCase() === username.trim().toLowerCase() && u.password_hash === password
        );

        if (match) {
          onLoginSuccess(match);
        } else {
          // Check if it exists with another password
          const checkUser = usuarios.find(u => u.username.toLowerCase() === username.trim().toLowerCase());
          if (checkUser) {
            setAuthError('Contraseña incorrecta. Inténtalo de nuevo.');
          } else {
            setAuthError('El usuario no existe. Regístrate en la pestaña de al lado.');
          }
        }
      } else {
        // Mode: Register
        const exists = usuarios.some(
          u => u.username.toLowerCase() === username.trim().toLowerCase()
        );

        if (exists) {
          setAuthError('El nombre de usuario ya está registrado en Google Sheets.');
          setIsSubmitting(false);
          return;
        }

        await onRegisterUser(username.trim(), password, selectedRole);
        setSuccessMsg(`¡Empleado "${username}" registrado con éxito en Google Sheets! Ya puedes iniciar sesión.`);
        
        // Clear fields & toggle back to login
        setUsername('');
        setPassword('');
        setActiveTab('login');
      }
    } catch (error: any) {
      setAuthError(error.message || 'Ocurrió un error. Comprueba tu conexión.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-10 px-4" id="login-container-wrap">
      <div className="w-full max-w-md bg-natural-cream rounded-3xl border border-natural-border shadow-md overflow-hidden flex flex-col relative text-natural-charcoal">
        
        {/* Playful Cat-Cos Branding Hero/Banner */}
        <div className="bg-gradient-to-br from-natural-green via-[#484e34] to-[#3a3f2a] p-8 text-natural-sage relative overflow-hidden text-center select-none">
          {/* Whimsical visual element */}
          <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-white/5 rounded-full blur-2xl"></div>
          
          <pre className="text-xs leading-4 font-bold tracking-wider text-natural-sage/80 bg-black/10 p-3 rounded-2xl inline-block mb-3 select-none font-mono">
{`   /\\_/\\
  ( o.o )  
   > ^ <   TAQUERÍA`}
          </pre>

          <h2 className="text-3xl font-serif font-black tracking-tight text-white">TAQUERÍA CAT-COS</h2>
          <p className="text-natural-sage/90 text-xs mt-1 font-sans font-medium tracking-wide">Consola de Control de Empleados y Pedidos</p>

          <div className="mt-4 inline-flex items-center gap-1.5 bg-white/10 backdrop-blur-xs text-[10px] py-1 px-3 rounded-full font-medium text-white/90">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Sheets DB Conectada: {googleUserEmail}</span>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-natural-border bg-natural-sage">
          <button
            onClick={() => {
              setActiveTab('login');
              setAuthError('');
              setSuccessMsg('');
            }}
            className={`flex-1 py-4 text-center text-xs uppercase tracking-wider font-bold border-b-2 transition-colors ${
              activeTab === 'login'
                ? 'border-natural-green text-natural-green bg-natural-cream'
                : 'border-transparent text-stone-500 hover:text-stone-700 hover:bg-natural-sage/50'
            }`}
          >
            Iniciar Sesión
          </button>
          <button
            onClick={() => {
              setActiveTab('register');
              setAuthError('');
              setSuccessMsg('');
            }}
            className={`flex-1 py-4 text-center text-xs uppercase tracking-wider font-bold border-b-2 transition-colors ${
              activeTab === 'register'
                ? 'border-natural-green text-natural-green bg-natural-cream'
                : 'border-transparent text-stone-500 hover:text-stone-700 hover:bg-natural-sage/50'
            }`}
          >
            Registrar Empleado
          </button>
        </div>

        <div className="p-8">
          {isLoading ? (
            <div className="py-8 text-center space-y-3">
              <div className="w-10 h-10 border-4 border-natural-green border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="text-[#7c7c6a] text-sm">Sincronizando información de Google Sheets...</p>
            </div>
          ) : (
            <form onSubmit={handleFormSubmit} className="space-y-5">
              
              {/* Custom Username */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-natural-green uppercase tracking-wider block">Nombre de Usuario (PK)</label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7c7c6a]" />
                  <input
                    type="text"
                    required
                    placeholder="Ej: abril_mesero"
                    value={username}
                    onChange={(e) => setUsername(e.target.value.replace(/\s+/g, ''))}
                    className="w-full bg-[#f8f7f2] border border-natural-border pl-10 pr-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-natural-green/20 focus:border-natural-green text-natural-charcoal"
                  />
                </div>
              </div>

              {/* Custom Password */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-natural-green uppercase tracking-wider block">Contraseña</label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7c7c6a]" />
                  <input
                    type="password"
                    required
                    placeholder="Introduce tu contraseña"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-[#f8f7f2] border border-natural-border pl-10 pr-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-natural-green/20 focus:border-natural-green text-natural-charcoal"
                  />
                </div>
              </div>

              {/* Role Picker (Visible only during register mode) */}
              {activeTab === 'register' && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-natural-green uppercase tracking-wider block">Rol de Empleado</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedRole('mesero')}
                      className={`p-3.5 rounded-xl border-2 text-xs font-bold transition-all text-center cursor-pointer ${
                        selectedRole === 'mesero'
                          ? 'border-natural-green bg-natural-sage/50 text-natural-green font-bold'
                          : 'border-natural-border text-stone-500 hover:bg-natural-sage/20 bg-white'
                      }`}
                    >
                      Mesero (Ventas)
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedRole('admin')}
                      className={`p-3.5 rounded-xl border-2 text-xs font-bold transition-all text-center cursor-pointer ${
                        selectedRole === 'admin'
                          ? 'border-natural-green bg-natural-sage/50 text-natural-green font-bold'
                          : 'border-natural-border text-stone-500 hover:bg-natural-sage/20 bg-white'
                      }`}
                    >
                      Administrador (Menú)
                    </button>
                  </div>
                </div>
              )}

              {authError && (
                <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-100 p-3 rounded-xl">
                  {authError}
                </p>
              )}

              {successMsg && (
                <p className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-100 p-3 rounded-xl">
                  {successMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-natural-green hover:bg-[#4d5339] disabled:opacity-50 text-white font-bold py-3 px-6 rounded-xl text-sm flex items-center justify-center gap-2 shadow transition-all active:scale-95 duration-100 cursor-pointer"
              >
                {isSubmitting ? (
                  <span>Procesando...</span>
                ) : (
                  <>
                    <span>{activeTab === 'login' ? 'Iniciar Sesión' : 'Registrar en Google Sheets'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

            </form>
          )}

          {/* Quick instructions / Help section */}
          <div className="mt-8 pt-6 border-t border-natural-border text-center space-y-2">
            <div className="inline-flex gap-1 items-center justify-center text-xs text-stone-500">
              <KeyRound className="w-4 h-4 text-natural-amber" />
              <span>Cuenta Demo Inicial:</span>
              <strong className="text-natural-charcoal">admin / password123</strong>
            </div>
            
            <button
              onClick={onLogoutGoogle}
              className="mt-2 text-[11px] text-[#7c7c6a] hover:text-red-500 font-medium inline-flex items-center gap-1 hover:underline transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Desconectar Google Drive y Sheets
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
