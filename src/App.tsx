/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { 
  Database, 
  LogOut, 
  ShoppingCart, 
  Info, 
  Layers, 
  RefreshCw, 
  Lock, 
  UserCheck, 
  Store, 
  Sparkles, 
  AlertCircle 
} from 'lucide-react';

import { initAuth, googleSignIn, logoutGoogle } from './lib/firebaseAuth';
import { findOrCreateSpreadsheet, getTaqueriaData, appendRowToSheet, syncSheetData } from './lib/googleSheets';
import { Usuario, Platillo, Pedido, DetallePedido, TipoPago, TaqueriaData } from './types';

// Importing Custom Subcomponents
import SchemaInspector from './components/SchemaInspector';
import TicketModal from './components/TicketModal';
import MenuScreen from './components/MenuScreen';
import OrderScreen, { CartItem } from './components/OrderScreen';
import LoginScreen from './components/LoginScreen';

export default function App() {
  // Google / Firebase Auth state
  const [needsGoogleAuth, setNeedsGoogleAuth] = useState(true);
  const [googleUser, setGoogleUser] = useState<any>(null);
  const [googleToken, setGoogleToken] = useState<string | null>(null);

  // Sheets data persistence state
  const [spreadsheetId, setSpreadsheetId] = useState<string | null>(null);
  const [dbData, setDbData] = useState<TaqueriaData>({
    usuarios: [],
    platillos: [],
    pedidos: [],
    detallePedidos: [],
  });
  const [isDbLoading, setIsDbLoading] = useState(false);
  const [syncError, setSyncError] = useState('');

  // Custom Taqueria Session State 
  const [customSession, setCustomSession] = useState<Usuario | null>(null);

  // App Navigation & Interaction
  const [activeTab, setActiveTab ] = useState<'menu' | 'ordenes' | 'diagrama'>('menu');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loginError, setLoginError] = useState<string>('');
  
  // Ticket Modal Focus
  const [currentTicket, setCurrentTicket] = useState<{
    pedido: Pedido;
    detalles: DetallePedido[];
  } | null>(null);

  // 1. Initialize Google Firebase Auth Flow
  useEffect(() => {
    initAuth(
      (user, token) => {
        setGoogleUser(user);
        setGoogleToken(token);
        setNeedsGoogleAuth(false);
        setLoginError('');
      },
      () => {
        setNeedsGoogleAuth(true);
      }
    );
  }, []);

  // 2. Fetch/Create Google Spreadsheet database once Google user login completes successfully
  useEffect(() => {
    if (googleToken) {
      loadDatabase(googleToken);
    }
  }, [googleToken]);

  const loadDatabase = async (token: string) => {
    setIsDbLoading(true);
    setSyncError('');
    try {
      // Find or initialize Cat-Cos database spreadsheet on Google Drive
      const sheetId = await findOrCreateSpreadsheet(token);
      setSpreadsheetId(sheetId);
      
      // Pull down database rows
      const data = await getTaqueriaData(token, sheetId);
      setDbData(data);
    } catch (err: any) {
      console.error("Failed to sync database:", err);
      setSyncError('No se pudo conectar con Google Sheets. Verifica tus permisos.');
    } finally {
      setIsDbLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoginError('');
    try {
      const res = await googleSignIn();
      if (res) {
        setGoogleUser(res.user);
        setGoogleToken(res.accessToken);
        setNeedsGoogleAuth(false);
        setLoginError('');
      }
    } catch (err: any) {
      console.error("Google login failed:", err);
      const errMsg = err?.message || String(err);
      if (errMsg.includes('auth/popup-closed-by-user')) {
        setLoginError('El diálogo de inicio de sesión fue cerrado antes de terminar. Por favor, haz clic abajo para intentarlo nuevamente y completa el acceso.');
      } else if (errMsg.includes('auth/cancelled-popup-request')) {
        setLoginError('La ventana de inicio de sesión fue cancelada. Esto ocurre al abrir múltiples ventanas o si tu navegador bloqueó las ventanas emergentes.');
      } else {
        setLoginError(`Ocurrió un error al iniciar sesión: ${errMsg}`);
      }
    }
  };

  const handleLogoutAll = async () => {
    // Clear and reset everything
    await logoutGoogle();
    setGoogleUser(null);
    setGoogleToken(null);
    setSpreadsheetId(null);
    setCustomSession(null);
    setCart([]);
    setNeedsGoogleAuth(true);
  };

  const handleLocalSessionLogout = () => {
    setCustomSession(null);
    setCart([]);
  };

  // 3. Database operations mapped directly to Google Sheets

  // A. REGISTER CUSTOM USER IN SHEETS
  const handleRegisterUser = async (username: string, password_hash: string, role: 'admin' | 'mesero') => {
    if (!googleToken || !spreadsheetId) return;

    // Append standard row to "Usuarios" sheet
    const success = await appendRowToSheet(
      googleToken,
      spreadsheetId,
      "Usuarios!A:C",
      [username, password_hash, role]
    );

    if (success) {
      // Reload database values
      const updated = await getTaqueriaData(googleToken, spreadsheetId);
      setDbData(updated);
    } else {
      throw new Error("No se pudo añadir el empleado a la base de datos.");
    }
  };

  // B. ADD NEW TACO PRODUCT IN SHEETS
  const handleAddPlatillo = async (nombre: string, descripcion: string, precio: number) => {
    if (!googleToken || !spreadsheetId) return;

    // Generate unique PK
    const platilloId = "platillo_" + (dbData.platillos.length + 1) + "_" + Math.floor(Math.random() * 100);

    const success = await appendRowToSheet(
      googleToken,
      spreadsheetId,
      "Platillos!A:D",
      [platilloId, nombre, descripcion, precio.toString()]
    );

    if (success) {
      const updated = await getTaqueriaData(googleToken, spreadsheetId);
      setDbData(updated);
    } else {
      throw new Error("No se pudo agregar el taco al menú en Google Sheets.");
    }
  };

  // C. EDIT TACO PRODUCT IN SHEETS
  const handleEditPlatillo = async (platillo_id: string, nombre: string, descripcion: string, precio: number) => {
    if (!googleToken || !spreadsheetId) return;

    const modifiedPlatillos = dbData.platillos.map(p => {
      if (p.platillo_id === platillo_id) {
        return { platillo_id, nombre, descripcion, precio };
      }
      return p;
    });

    // Formatting for Google Sheets body
    const rows = modifiedPlatillos.map(p => [p.platillo_id, p.nombre, p.descripcion, p.precio.toString()]);
    
    const success = await syncSheetData(
      googleToken,
      spreadsheetId,
      "Platillos",
      ["platillo_id", "nombre", "descripcion", "precio"],
      rows
    );

    if (success) {
      setDbData(prev => ({
        ...prev,
        platillos: modifiedPlatillos
      }));
    } else {
      throw new Error("No se pudo actualizar el menú en Google Sheets.");
    }
  };

  // D. DELETE TACO PRODUCT IN SHEETS
  const handleDeletePlatillo = async (platillo_id: string) => {
    if (!googleToken || !spreadsheetId) return;

    const remainingPlatillos = dbData.platillos.filter(p => p.platillo_id !== platillo_id);
    const rows = remainingPlatillos.map(p => [p.platillo_id, p.nombre, p.descripcion, p.precio.toString()]);

    const success = await syncSheetData(
      googleToken,
      spreadsheetId,
      "Platillos",
      ["platillo_id", "nombre", "descripcion", "precio"],
      rows
    );

    if (success) {
      setDbData(prev => ({
        ...prev,
        platillos: remainingPlatillos
      }));
    } else {
      throw new Error("No se pudo eliminar el taco de la base de datos.");
    }
  };

  // E. REGISTER NEW SALE IN SHEETS (with PK/FK link)
  const handleRegisterSale = async (tipoPago: TipoPago): Promise<{ pedido: Pedido; detalles: DetallePedido[] }> => {
    if (!googleToken || !spreadsheetId || !customSession) {
      throw new Error("No estás autenticado para procesar transacciones.");
    }

    // PK generator
    const nextNum = dbData.pedidos.length + 1;
    const pedidoId = `PED_${Date.now().toString().slice(-6)}_${nextNum}`;
    const total = cart.reduce((sum, item) => sum + item.platillo.precio * item.cantidad, 0);
    const nowIso = new Date().toISOString();

    const newPedido: Pedido = {
      pedido_id: pedidoId,
      username_fk: customSession.username, // Foreign Key linking to Usuario.username
      fecha_hora: nowIso,
      tipo_pago: tipoPago,
      total,
    };

    // 1. Write the main record to the "Pedidos" sheet
    const mainSuccess = await appendRowToSheet(
      googleToken,
      spreadsheetId,
      "Pedidos!A:E",
      [pedidoId, customSession.username, nowIso, tipoPago, total.toString()]
    );

    if (!mainSuccess) {
      throw new Error("Error al asentar la venta de Pedidos.");
    }

    // 2. Map cart lines to "Detalle_Pedidos" with Primary Key & Foreign Keys
    const newDetalles: DetallePedido[] = [];
    
    for (let idx = 0; idx < cart.length; idx++) {
      const item = cart[idx];
      const detailId = `DET_${pedidoId}_${idx + 1}`;
      const subtotal = item.platillo.precio * item.cantidad;

      const detailRecord: DetallePedido = {
        detalle_id: detailId,
        pedido_id_fk: pedidoId, // Foreign Key linking to Pedido
        platillo_id_fk: item.platillo.platillo_id, // Foreign Key linking to Platillo
        cantidad: item.cantidad,
        subtotal,
      };

      // Append detail line record to "Detalle_Pedidos" sheet in Google Sheets
      const lineSuccess = await appendRowToSheet(
        googleToken,
        spreadsheetId,
        "Detalle_Pedidos!A:E",
        [detailId, pedidoId, item.platillo.platillo_id, item.cantidad.toString(), subtotal.toString()]
      );

      if (!lineSuccess) {
        console.error("Failed to append detail line:", detailId);
      }

      newDetalles.push(detailRecord);
    }

    // Update in-memory local state of tables to remain fast
    setDbData(prev => ({
      ...prev,
      pedidos: [...prev.pedidos, newPedido],
      detallePedidos: [...prev.detallePedidos, ...newDetalles]
    }));

    // Launch printable ticket
    setCurrentTicket({
      pedido: newPedido,
      detalles: newDetalles,
    });

    // Reset shopping cart
    setCart([]);

    return { pedido: newPedido, detalles: newDetalles };
  };

  // Cart helper functions
  const handleAddToCart = (platillo: Platillo) => {
    setCart(prev => {
      const match = prev.find(item => item.platillo.platillo_id === platillo.platillo_id);
      if (match) {
        return prev.map(item => 
          item.platillo.platillo_id === platillo.platillo_id 
            ? { ...item, cantidad: item.cantidad + 1 }
            : item
        );
      }
      return [...prev, { platillo, cantidad: 1 }];
    });

    // Notify user with elegant UI reaction
    setActiveTab('ordenes');
  };

  const handleUpdateCartItemQty = (platillo_id: string, delta: number) => {
    setCart(prev => 
      prev.map(item => {
        if (item.platillo.platillo_id === platillo_id) {
          const nextQty = item.cantidad + delta;
          return { ...item, cantidad: Math.max(1, nextQty) };
        }
        return item;
      })
    );
  };

  const handleRemoveCartItem = (platillo_id: string) => {
    setCart(prev => prev.filter(item => item.platillo.platillo_id !== platillo_id));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handleShowHistoricTicket = (pedido: Pedido, detalles: DetallePedido[]) => {
    setCurrentTicket({ pedido, detalles });
  };

  // ==================== RENDERING LOGIC ====================

  // STATE A: Needs Google API connection
  if (needsGoogleAuth) {
    return (
      <div className="min-h-screen bg-natural-bg flex items-center justify-center p-6" id="welcome-google-auth-portal">
        <div className="bg-natural-cream rounded-3xl border border-natural-border shadow-md p-8 max-w-lg w-full text-center space-y-6 relative overflow-hidden">
          {/* Fun cat background circle */}
          <div className="absolute -left-12 -top-12 w-40 h-40 bg-natural-sage/30 rounded-full select-none -z-0"></div>

          <div className="relative z-10 space-y-6">
            <pre className="text-xs leading-4 font-black tracking-widest text-[#5c6344] font-mono select-none bg-natural-sage p-4 rounded-2xl border border-natural-border inline-block">
{`    /\\_/\\
   ( o.o )
    > ^ <
TAQUERÍA CAT-COS`}
            </pre>

            <div className="space-y-2">
              <h1 className="text-3xl font-serif font-black text-natural-green tracking-tight uppercase leading-none">TAQUERÍA CAT-COS</h1>
              <p className="text-[#7c7c6a] text-xs font-bold uppercase tracking-wider">Bases de datos en tiempo real mediante Google Sheets</p>
            </div>

            <p className="text-natural-charcoal text-sm leading-relaxed max-w-md mx-auto">
              Bienvenido al sistema administrativo de Cat-Cos. Para poder registrar empleados, revisar el menú, cobrar tacos y guardar tickets, necesitamos conectarnos con tu cuenta para crear o abrir tu base de datos en Google Sheets.
            </p>

            {loginError && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl p-4 text-left flex gap-2 items-start leading-relaxed max-w-md mx-auto animate-in fade-in slide-in-from-top-1 duration-150">
                <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold">Aviso de Inicio de Sesión</p>
                  <p className="text-[#a13c3c]">{loginError}</p>
                  <p className="text-[10px] text-[#b35c5c] font-medium pt-1">
                    Tip: Si estás en la vista previa y tienes problemas con las ventanas emergentes, intenta permitir "popups" en tu navegador o inicia el sistema presionando el icono de pestaña externa en la barra para abrirlo en pestaña completa.
                  </p>
                </div>
              </div>
            )}

            {/* Official Material Button Google Sign-in style requested */}
            <div className="py-2 flex justify-center">
              <button 
                onClick={handleGoogleLogin}
                className="gsi-material-button inline-flex items-center justify-center border border-natural-border hover:bg-[#eae8db] bg-white text-[#1f1f1f] font-sans font-medium px-6 py-3.5 rounded-full cursor-pointer shadow-xs hover:shadow transition-all duration-150 relative active:scale-[0.98]"
              >
                <div className="flex items-center gap-3">
                  <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-5 h-5 block">
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                  </svg>
                  <span className="text-sm font-bold tracking-tight text-natural-green">Vincular con Google Sheets</span>
                </div>
              </button>
            </div>

            <div className="pt-4 border-t border-natural-border text-[10.5px] text-[#7c7c6a]">
              Seguridad garantizada. El programa nunca compartirá tus credenciales con terceros.
            </div>
          </div>
        </div>
      </div>
    );
  }

  // STATE B: Google Auth completed, but custom staff employee not logged in
  if (!customSession) {
    return (
      <div className="min-h-screen bg-natural-bg flex flex-col justify-between" id="secondary-auth-container">
        {/* Simple top info bar */}
        <div className="p-4 bg-natural-cream border-b border-natural-border flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2">
            <Store className="w-5 h-5 text-natural-green" />
            <span className="font-extrabold text-natural-green tracking-wider text-xs uppercase font-sans">TAQUERÍA CAT-COS DB CONSOLE</span>
          </div>
          <button 
            onClick={handleLogoutAll}
            className="text-xs text-[#7c7c6a] hover:text-red-500 font-bold flex items-center gap-1.5 hover:bg-natural-sage px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer border border-transparent hover:border-natural-border"
          >
            <LogOut className="w-4 h-4" />
            Cerrar Cuenta Google
          </button>
        </div>

        <LoginScreen 
          usuarios={dbData.usuarios}
          isLoading={isDbLoading}
          onLoginSuccess={(user) => setCustomSession(user)}
          onRegisterUser={handleRegisterUser}
          googleUserEmail={googleUser?.email || "Google Drive Connected"}
          onLogoutGoogle={handleLogoutAll}
        />

        {/* Footer */}
        <div className="py-4 text-center text-[11px] text-[#7c7c6a] border-t border-natural-border bg-natural-cream font-mono">
          Base de datos: <span className="font-mono text-natural-green font-bold bg-natural-sage/50 px-2 py-0.5 rounded border border-natural-border">{spreadsheetId || 'Verificando...'}</span>
        </div>
      </div>
    );
  }

  // STATE C: Fully Authorized and Active Terminal Workspace
  return (
    <div className="min-h-screen bg-natural-bg flex flex-col font-sans text-natural-charcoal" id="cat-cos-workspace-wrapper">
      
      {/* 1. PRIMARY APP HEADER BAR */}
      <header className="bg-natural-cream border-b border-natural-border sticky top-0 z-40 shadow-xs print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Title & Mascot */}
            <div className="flex items-center gap-3">
              <span className="text-2xl" role="img" aria-label="Cat Mascot">🐱</span>
              <div>
                <h1 className="text-base font-serif font-black text-natural-green uppercase tracking-wider flex items-center gap-1.5 leading-none">
                  CAT-COS
                  <span className="text-[10px] font-sans font-bold text-natural-amber tracking-normal px-2 py-0.5 rounded-full bg-natural-sage border border-natural-border uppercase">
                    Caja & Terminal
                  </span>
                </h1>
                <p className="text-[10px] text-[#7c7c6a] font-bold font-mono">Consola de Control Relacional</p>
              </div>
            </div>

            {/* Sync Status / Staff Card */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => googleToken && loadDatabase(googleToken)}
                disabled={isDbLoading}
                className="p-2 border border-natural-border rounded-xl bg-white hover:bg-[#f1efe6] text-[#7c7c6a] hover:text-natural-green transition-colors disabled:opacity-50 flex items-center gap-1 text-xs font-bold cursor-pointer"
                title="Sincronizar tablas con Google Sheets"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-natural-amber ${isDbLoading ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline uppercase tracking-wider text-[11px]">Refrescar</span>
              </button>

              {/* Connected Staff badge */}
              <div className="bg-[#f0eee4] border border-natural-border py-1.5 px-3 rounded-xl flex items-center gap-2">
                <div className="w-4 h-4 bg-natural-green rounded-full flex items-center justify-center text-[8px] text-[#fbfaf6] font-bold select-none uppercase shrink-0">
                  {customSession.role[0]}
                </div>
                <div className="text-left leading-none">
                  <span className="block text-[9px] text-[#7c7c6a] font-mono uppercase font-bold leading-none">{customSession.role}</span>
                  <span className="text-[11.5px] font-bold text-natural-green leading-none">{customSession.username}</span>
                </div>
              </div>

              {/* Local Logout button */}
              <button
                onClick={handleLocalSessionLogout}
                className="text-[#7c7c6a] hover:text-red-500 p-2 hover:bg-[#f1efe6] border border-transparent hover:border-natural-border rounded-xl transition-all cursor-pointer"
                title="Cerrar sesión de empleado"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* 2. TABBED CONTENT CONTAINER SECTION */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Navigation Tabs (hidden on print) */}
        <div className="flex border-b border-natural-border mb-8 print:hidden overflow-x-auto bg-[#f1efe6]/60 p-1.5 rounded-2xl border">
          <button
            onClick={() => setActiveTab('menu')}
            className={`flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'menu'
                ? 'bg-natural-green text-white shadow-xs'
                : 'text-stone-500 hover:text-natural-green hover:bg-white/40'
            }`}
          >
            <Sparkles className="w-4 h-4 text-natural-amber" />
            Menú de Tacos & Precios
          </button>
          
          <button
            onClick={() => setActiveTab('ordenes')}
            className={`flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all relative cursor-pointer ${
              activeTab === 'ordenes'
                ? 'bg-[#5c6344] text-white shadow-xs'
                : 'text-stone-500 hover:text-[#5c6344] hover:bg-white/40'
            }`}
          >
            <ShoppingCart className="w-4 h-4 text-natural-amber" />
            Pedidos & Cobro Caja
            {cart.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-650 text-[10px] font-bold text-white font-mono border-2 border-natural-bg">
                {cart.reduce((sum, item) => sum + item.cantidad, 0)}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('diagrama')}
            className={`flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'diagrama'
                ? 'bg-natural-green text-white shadow-xs font-black'
                : 'text-stone-500 hover:text-natural-green hover:bg-white/40'
            }`}
          >
            <Layers className="w-4 h-4 text-natural-amber" />
            Relaciones Modelo (PK/FK)
          </button>
        </div>

        {/* Sync and Database Connection Warnings */}
        {syncError && (
          <div className="bg-red-50 border border-red-100 p-4 rounded-xl text-xs text-red-700 font-semibold flex items-center gap-2 mb-6 animate-pulse">
            <AlertCircle className="w-4.5 h-4.5 text-red-500 shrink-0" />
            <span>{syncError}</span>
          </div>
        )}

        {/* Active Tab Screen Routing */}
        <div className="animate-in fade-in duration-200">
          {activeTab === 'menu' && (
            <MenuScreen 
              platillos={dbData.platillos}
              role={customSession.role}
              onAddPlatillo={handleAddPlatillo}
              onEditPlatillo={handleEditPlatillo}
              onDeletePlatillo={handleDeletePlatillo}
              onAddToCart={handleAddToCart}
            />
          )}

          {activeTab === 'ordenes' && (
            <OrderScreen 
              cart={cart}
              pedidos={dbData.pedidos}
              detallePedidos={dbData.detallePedidos}
              platillos={dbData.platillos}
              onUpdateCartItemQty={handleUpdateCartItemQty}
              onRemoveCartItem={handleRemoveCartItem}
              onClearCart={handleClearCart}
              onRegisterSale={handleRegisterSale}
              onShowHistoricTicket={handleShowHistoricTicket}
            />
          )}

          {activeTab === 'diagrama' && (
            <SchemaInspector data={dbData} />
          )}
        </div>

      </main>

      {/* 3. TICKET MODAL OVERLAY (Activates on successful sales) */}
      {currentTicket && (
        <TicketModal 
          pedido={currentTicket.pedido}
          detalles={currentTicket.detalles}
          platillos={dbData.platillos}
          onClose={() => setCurrentTicket(null)}
        />
      )}

      {/* 4. FOOTER CREDITS */}
      <footer className="py-6 border-t border-natural-border bg-natural-cream text-center text-xs text-[#7c7c6a] print:hidden mt-auto">
        <p>© 2026 Taquería Cat-Cos • Hecho con autenticación Firebase & Bases de Datos de Google Sheets • Todos los derechos reservados</p>
      </footer>

    </div>
  );
}
