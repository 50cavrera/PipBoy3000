/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Terminal, Shield, DollarSign, Package, Award, Radio, Cpu, 
  AlertTriangle, PlusCircle, MinusCircle, RefreshCw, Sparkles, 
  TrendingUp, Clock, FileText, Settings, Send, Volume2, VolumeX,
  Zap, Skull, CheckCircle2, ChevronRight, HelpCircle, Cloud, Save
} from 'lucide-react';
import { initAuth, googleSignIn, logout, saveBackupToDrive, loadBackupFromDrive, exportPipBoyToGoogleSheet } from './services/driveSync';
import { User } from 'firebase/auth';

// --- PWA INSTALL HOOK & COMPONENT ---
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIOSDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIOSDevice);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return { isInstallable: !!deferredPrompt, isInstalled, isIOS, install };
}

function PWAInstallButton({ themeClass }: { themeClass: any }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable || isIOS) {
    return (
      <>
        <button
          onClick={isInstallable ? install : () => setShowIOSGuide(true)}
          className={`px-2.5 py-1 border ${themeClass.border} hover:opacity-80 transition flex items-center gap-1 text-xs font-bold cursor-pointer animate-pulse`}
          title="Instalar Pip-Boy 3000 en tu dispositivo"
        >
          <span>📥 [INSTALAR APP]</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 font-mono">
            <div className={`w-full max-w-sm border-2 ${themeClass.border} ${themeClass.panelBg} p-5 rounded-lg shadow-2xl`}>
              <h3 className="text-base font-bold mb-2">INSTALAR EN iOS (IPHONE / IPAD)</h3>
              <p className="text-xs mb-4 opacity-90 leading-relaxed">
                1. Toca el botón <b>Compartir</b> (cuadrado con flecha hacia arriba) en la barra de Safari.<br/><br/>
                2. Desplázate y selecciona <b>"Añadir a Pantalla de Inicio"</b>.
              </p>
              <button
                onClick={() => setShowIOSGuide(false)}
                className={`w-full py-2 text-xs font-bold ${themeClass.accent} transition cursor-pointer`}
              >
                ENTENDIDO, MORADOR
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

function VaultTecBadge({ level, rankDetails, xpCurrent, xpNeeded, themeClass }: { level: number; rankDetails: { name: string; icon: string }; xpCurrent: number; xpNeeded: number; themeClass: any }) {
  const getGoatTrait = (lvl: number) => {
    if (lvl >= 30) return 'Aptitud: Liderazgo Supremo de Búnker';
    if (lvl >= 25) return 'Aptitud: Estrategia de Asentamientos';
    if (lvl >= 20) return 'Aptitud: Gestión Logística y Recursos';
    if (lvl >= 15) return 'Aptitud: Control de Disturbios y Defensa';
    if (lvl >= 10) return 'Aptitud: Ingeniería y Soporte Técnico';
    if (lvl >= 5) return 'Aptitud: Adaptación al Yermo';
    return 'Aptitud: Supervivencia Básica';
  };

  const sectors = [
    { reqLevel: 1, name: 'Comedor Central y Dormitorios' },
    { reqLevel: 5, name: 'Ala Hidropónica y Talleres' },
    { reqLevel: 10, name: 'Sala del Purificador de Agua y Reactores' },
    { reqLevel: 15, name: 'Armería y Puesto de Control' },
    { reqLevel: 20, name: 'Laboratorio Médico y Archivos Científicos' },
    { reqLevel: 25, name: 'Centro de Comunicaciones Externas' },
    { reqLevel: 30, name: 'Oficina del Supervisor y Terminal Central' },
  ];

  return (
    <div className={`border-2 ${themeClass.border} ${themeClass.panelBg} p-4 rounded-lg relative overflow-hidden font-mono shadow-xl`}>
      {/* Badge Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-current pb-2 mb-3 gap-2">
        <div>
          <div className="text-[10px] tracking-widest opacity-75 font-bold">VAULT-TEC INDUSTRIES // CREDENCIAL DE RESIDENTE</div>
          <div className="text-xs font-bold tracking-wider">ID: VT-0077-AR</div>
        </div>
        <div className="text-right font-bold tracking-widest text-xs opacity-90 border border-current px-2 py-0.5">
          | ||| || | || ||| | || | |||
        </div>
      </div>

      {/* Main Data & GOAT */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3 text-xs">
        <div className="space-y-1.5 border border-dashed border-current p-2.5">
          <div className="opacity-70 text-[10px]">RANGO ACTUAL:</div>
          <div className="text-sm font-bold flex items-center gap-1.5">
            <span>{rankDetails.icon}</span> {rankDetails.name}
          </div>
          <div><span className="opacity-70">Nivel Asignado:</span> <span className="font-bold">Nivel {level} / 30</span></div>
          <div className="w-full bg-black border border-current h-3 p-0.5">
            <div className="h-full bg-current transition-all duration-500" style={{ width: `${Math.min(100, (xpCurrent / xpNeeded) * 100)}%` }} />
          </div>
        </div>

        <div className="space-y-1.5 border border-dashed border-current p-2.5 flex flex-col justify-between">
          <div>
            <div className="opacity-70 text-[10px]">TEST G.O.A.T. (EVALUACIÓN):</div>
            <div className="font-bold text-xs mt-1 text-amber-400">{getGoatTrait(level)}</div>
          </div>
          <div className="text-[10px] opacity-75 italic">"Preparando el futuro... ¡hoy!"</div>
        </div>
      </div>

      {/* Unlocked Sectors Section */}
      <div className="border border-dashed border-current p-2.5 mb-3 space-y-1.5">
        <div className="text-xs font-bold tracking-wider opacity-90 border-b border-current pb-1 mb-1 flex items-center justify-between">
          <span>ACCESOS Y PERMISOS DESBLOQUEADOS</span>
          <span className="text-[10px] opacity-75">AUTORIZACIÓN VAULT-TEC</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
          {sectors.map((sec, idx) => {
            const unlocked = level >= sec.reqLevel;
            return (
              <div key={idx} className={`p-1.5 border ${unlocked ? 'border-current bg-black/30 font-bold' : 'border-dashed opacity-40 bg-black/10'} flex items-center justify-between`}>
                <span className="truncate pr-2">Nivel {sec.reqLevel}: {sec.name}</span>
                <span className="text-[10px] shrink-0">{unlocked ? '🔓 [ACCESO]' : '🔒 [BLOQUEADO]'}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Telemetry Footer */}
      <div className="text-[10px] text-center opacity-75 tracking-wider border-t border-dashed border-current pt-2">
        ESTADO: ÓPTIMO | RADS: 0 mSv | BÚNKER: ACTIVO
      </div>
    </div>
  );
}

// --- TYPES ---
interface Transaction {
  id: string;
  date: string;
  type: 'sale' | 'expense' | 'purchase' | 'event' | 'withdrawal';
  description: string;
  amountChapas: number; // Positive for income, negative for expense
  category: string;
}

interface RecipeItem {
  id: string;
  name: string;
  category: 'miga' | 'especial' | 'panaderia' | 'catering';
  requiredLevel: number;
  costChapas: number;
  sellPriceChapas: number;
  stockDozen: number;
}

interface Perk {
  id: string;
  name: string;
  description: string;
  unlockedAtNetProfit: number;
  active: boolean;
}

interface SecondaryMission {
  id: string;
  title: string;
  rewardBadge: string;
  startDate: string;
  finishDate: string | null;
  completed: boolean;
}

interface CompletedCampaign {
  stage: number;
  title: string;
  badge: string;
  date: string;
}

const MAIN_CAMPAIGN_STAGES = [
  { stage: 1, title: 'Abastecer el Refugio 101', targetNetProfit: 10000, badge: 'Medalla de Bronce de Superviviente', desc: 'Acumula 10,000 chapas en ganancias netas para abastecer a todo el Refugio.' },
  { stage: 2, title: 'Monopolio del Yermo Central', targetNetProfit: 25000, badge: 'Medalla de Plata RobCo', desc: 'Alcanza 25,000 chapas dominando las rutas comerciales de sándwiches.' },
  { stage: 3, title: 'Imperio Gastronómico Nuclear', targetNetProfit: 50000, badge: 'Estrella de Oro del Chef Definitivo', desc: 'Llega a 50,000 chapas convirtiéndote en la leyenda culinaria del yermo.' },
  { stage: 4, title: 'Emperador de las Caravanas', targetNetProfit: 100000, badge: 'Placa de Platino Vault-Tec', desc: 'Acumula 100,000 chapas conectando todos los asentamientos con tus manjares.' },
  { stage: 5, title: 'Leyenda Inmortal del Sándwich de Miga', targetNetProfit: 250000, badge: 'Corona Imperial del Yermo', desc: 'Alcanza 250,000 chapas y sé recordado por siempre en los terminales de Vault-Tec.' },
];

const getCampaignStage = (index: number) => {
  if (index < MAIN_CAMPAIGN_STAGES.length) {
    return MAIN_CAMPAIGN_STAGES[index];
  }
  const extra = index - MAIN_CAMPAIGN_STAGES.length + 1;
  const target = 250000 + extra * 250000;
  return {
    stage: index + 1,
    title: `Campaña Infinita Fase ${index + 1}: Dominio Total del Yermo`,
    targetNetProfit: target,
    badge: `Orquídea de Fósforo Mk ${index + 1}`,
    desc: `Alcanza ${target.toLocaleString()} chapas netas en esta expansión ilimitada del yermo.`
  };
};

interface GameState {
  cash: number; // Caja Disponible in Chapas
  netProfit: number; // Ganancia Neta Acumulada in Chapas
  initialCapital: number;
  transactions: Transaction[];
  recipes: RecipeItem[];
  perks: Perk[];
  secondaryMissions: SecondaryMission[];
  mainCampaignIndex: number;
  completedCampaigns: CompletedCampaign[];
  lastNotifiedLevel: number;
  theme: 'green' | 'amber' | 'blue';
  crtScanlines: boolean;
  crtFlicker: boolean;
  soundEnabled: boolean;
  lastQuickLog: string;
  wastelandEvents: { id: string; text: string; date: string; rewardChapas: number }[];
}

const INITIAL_RECIPES: RecipeItem[] = [
  { id: 'miga_simple', name: 'Sándwich de Miga (Jamón y Queso x Docena)', category: 'miga', requiredLevel: 1, costChapas: 15, sellPriceChapas: 30, stockDozen: 5 },
  { id: 'miga_roquefort', name: 'Miga Triple Especial (Roquefort y Nuez x Docena)', category: 'miga', requiredLevel: 1, costChapas: 22, sellPriceChapas: 45, stockDozen: 2 },
  { id: 'miga_crudo', name: 'Miga Premium (Jamón Crudo y Tomate x Docena)', category: 'especial', requiredLevel: 2, costChapas: 35, sellPriceChapas: 70, stockDozen: 0 },
  { id: 'pebetes', name: 'Pebetes de Manteca (Pack x10)', category: 'panaderia', requiredLevel: 3, costChapas: 20, sellPriceChapas: 50, stockDozen: 0 },
  { id: 'chips_surtidos', name: 'Chips de Jamón y Queso (Docena)', category: 'panaderia', requiredLevel: 3, costChapas: 25, sellPriceChapas: 55, stockDozen: 0 },
  { id: 'sacramentos', name: 'Sacramentos Rellenos (Docena)', category: 'panaderia', requiredLevel: 3, costChapas: 28, sellPriceChapas: 60, stockDozen: 0 },
  { id: 'catering_refugio', name: 'Banquete de Apertura de Refugio (Catering Mayorista)', category: 'catering', requiredLevel: 5, costChapas: 150, sellPriceChapas: 350, stockDozen: 0 },
];

const INITIAL_PERKS: Perk[] = [
  { id: 'p1', name: 'Negociador del Yermo', description: '+10% en precio de venta a comerciantes sedientos.', unlockedAtNetProfit: 500, active: false },
  { id: 'p2', name: 'Manos Rápidas', description: '-10% en costos de insumos de las caravanas.', unlockedAtNetProfit: 1000, active: false },
  { id: 'p3', name: 'Suerte de Refugio', description: '15% de probabilidad de encontrar suministros intactos.', unlockedAtNetProfit: 2000, active: false },
  { id: 'p4', name: 'Estómago de Acero', description: 'Cero pérdidas por desperdicio de fiambres.', unlockedAtNetProfit: 5000, active: false },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'stats' | 'inventory' | 'missions' | 'journal' | 'robco_ai'>('stats');
  
  // Game state loaded from localStorage or initialized
  const [state, setState] = useState<GameState>(() => {
    const saved = localStorage.getItem('pipboy_robco_save_v1');
    const todayStr = new Date().toLocaleDateString();
    
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (!parsed.secondaryMissions) {
          parsed.secondaryMissions = [
            { id: 'm1', title: 'Abastecer el Refugio 101 con sándwiches de miga', rewardBadge: 'Insignia de Superviviente de Miga', startDate: todayStr, finishDate: null, completed: false }
          ];
        }
        if (parsed.mainCampaignIndex === undefined) {
          parsed.mainCampaignIndex = 0;
        }
        if (!parsed.completedCampaigns) {
          parsed.completedCampaigns = [];
        }
        // Force reset to 0 if starting fresh or from old default
        if (parsed.cash === 100 && parsed.netProfit === 0) {
          parsed.cash = 0;
          parsed.initialCapital = 0;
          parsed.transactions = [];
        }
        if (parsed.cash === 200 && parsed.netProfit === 100) {
          parsed.cash = 0;
          parsed.netProfit = 0;
          parsed.initialCapital = 0;
          parsed.transactions = [];
        }
        if (parsed.lastNotifiedLevel === undefined) {
          parsed.lastNotifiedLevel = 1;
        }
        return parsed;
      } catch (e) {
        console.error("Error loading save", e);
      }
    }
    return {
      cash: 0, // 0 Chapas initial cash
      netProfit: 0,
      initialCapital: 0,
      transactions: [],
      recipes: INITIAL_RECIPES,
      perks: INITIAL_PERKS,
      secondaryMissions: [
        { id: 'm1', title: 'Abastecer el Refugio 101 con sándwiches de miga', rewardBadge: 'Insignia de Superviviente de Miga', startDate: todayStr, finishDate: null, completed: false }
      ],
      mainCampaignIndex: 0,
      completedCampaigns: [],
      lastNotifiedLevel: 1,
      theme: 'green',
      crtScanlines: true,
      crtFlicker: false,
      soundEnabled: true,
      lastQuickLog: '[SISTEMA INICIALIZADO] Bienvenido al Yermo de Argentina, Morador.',
      wastelandEvents: []
    };
  });

  // Quick log input state
  const [quickInput, setQuickInput] = useState('');
  const [quickAmount, setQuickAmount] = useState('');
  const [quickType, setQuickType] = useState<'sale' | 'expense' | 'purchase' | 'withdrawal'>('sale');
  const [showAllTransactionsModal, setShowAllTransactionsModal] = useState(false);
  const [transactionToDelete, setTransactionToDelete] = useState<Transaction | null>(null);
  const [showRestartModal, setShowRestartModal] = useState(false);
  const [restartCodeInput, setRestartCodeInput] = useState('');
  const [restartError, setRestartError] = useState(false);

  // Secondary mission input states
  const [newMissionTitle, setNewMissionTitle] = useState('');
  const [newMissionBadge, setNewMissionBadge] = useState('');

  const handleAddSecondaryMission = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMissionTitle.trim() || !newMissionBadge.trim()) {
      alert('Por favor ingrese el título de la misión y la insignia / logro recompensa.');
      return;
    }
    playBeep();
    const newMission: SecondaryMission = {
      id: 'm_' + Date.now(),
      title: newMissionTitle.trim(),
      rewardBadge: newMissionBadge.trim(),
      startDate: new Date().toLocaleDateString(),
      finishDate: null,
      completed: false
    };
    setState(prev => ({
      ...prev,
      secondaryMissions: [newMission, ...prev.secondaryMissions],
      lastQuickLog: `[MISIÓN REGISTRADA] Nueva misión secundaria: "${newMission.title}" (Recompensa: ${newMission.rewardBadge}).`
    }));
    setNewMissionTitle('');
    setNewMissionBadge('');
  };

  const handleCompleteSecondaryMission = (missionId: string) => {
    playBeep();
    const today = new Date().toLocaleDateString();
    setState(prev => ({
      ...prev,
      secondaryMissions: prev.secondaryMissions.map(m => m.id === missionId ? { ...m, completed: true, finishDate: today } : m),
      lastQuickLog: `[MISIÓN COMPLETADA] ¡Logro desbloqueado con éxito!`
    }));
  };

  const handleDeleteSecondaryMission = (missionId: string) => {
    playBeep();
    setState(prev => ({
      ...prev,
      secondaryMissions: prev.secondaryMissions.filter(m => m.id !== missionId)
    }));
  };

  // Perk states & handlers
  const [showAddPerkModal, setShowAddPerkModal] = useState(false);
  const [newPerkName, setNewPerkName] = useState('');
  const [newPerkDesc, setNewPerkDesc] = useState('');
  const [newPerkReq, setNewPerkReq] = useState('500');
  const [perkToDelete, setPerkToDelete] = useState<Perk | null>(null);

  const handleAddPerk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPerkName.trim() || !newPerkDesc.trim()) {
      alert('Por favor ingrese el nombre y la descripción de la ventaja táctica.');
      return;
    }
    playBeep();
    const reqChapas = parseInt(newPerkReq) || 0;
    const newPerk: Perk = {
      id: 'p_' + Date.now(),
      name: newPerkName.trim(),
      description: newPerkDesc.trim(),
      unlockedAtNetProfit: reqChapas,
      active: state.netProfit >= reqChapas
    };
    setState(prev => ({
      ...prev,
      perks: [...prev.perks, newPerk],
      lastQuickLog: `[PERK AÑADIDO] Nueva ventaja táctica: "${newPerk.name}".`
    }));
    setNewPerkName('');
    setNewPerkDesc('');
    setNewPerkReq('500');
    setShowAddPerkModal(false);
  };

  const confirmDeletePerk = (perk: Perk) => {
    playBeep();
    setState(prev => ({
      ...prev,
      perks: prev.perks.filter(p => p.id !== perk.id),
      lastQuickLog: `[PERK ELIMINADO] Se borró la ventaja: "${perk.name}".`
    }));
    setPerkToDelete(null);
  };

  // Recipe / Product states & handlers
  const [showRecipeModal, setShowRecipeModal] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<RecipeItem | null>(null);
  const [recipeNameInput, setRecipeNameInput] = useState('');
  const [recipeCategoryInput, setRecipeCategoryInput] = useState<'miga' | 'especial' | 'panaderia' | 'catering'>('miga');
  const [recipeReqLevelInput, setRecipeReqLevelInput] = useState('1');
  const [recipeCostInput, setRecipeCostInput] = useState('20');
  const [recipePriceInput, setRecipePriceInput] = useState('40');
  const [recipeToDelete, setRecipeToDelete] = useState<RecipeItem | null>(null);

  const handleOpenAddRecipeModal = () => {
    setEditingRecipe(null);
    setRecipeNameInput('');
    setRecipeCategoryInput('miga');
    setRecipeReqLevelInput('1');
    setRecipeCostInput('20');
    setRecipePriceInput('40');
    setShowRecipeModal(true);
  };

  const handleOpenEditRecipeModal = (recipe: RecipeItem) => {
    setEditingRecipe(recipe);
    setRecipeNameInput(recipe.name);
    setRecipeCategoryInput(recipe.category);
    setRecipeReqLevelInput(recipe.requiredLevel.toString());
    setRecipeCostInput(recipe.costChapas.toString());
    setRecipePriceInput(recipe.sellPriceChapas.toString());
    setShowRecipeModal(true);
  };

  const handleSaveRecipe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipeNameInput.trim()) {
      alert('Por favor ingrese el nombre del producto.');
      return;
    }
    playBeep();
    const reqLevel = parseInt(recipeReqLevelInput) >= 1 ? parseInt(recipeReqLevelInput) : 1;
    const cost = isNaN(parseFloat(recipeCostInput)) ? 0 : Math.max(0, parseFloat(recipeCostInput));
    const price = isNaN(parseFloat(recipePriceInput)) ? 0 : Math.max(0, parseFloat(recipePriceInput));

    if (editingRecipe) {
      setState(prev => ({
        ...prev,
        recipes: prev.recipes.map(r => r.id === editingRecipe.id ? {
          ...r,
          name: recipeNameInput.trim(),
          category: recipeCategoryInput,
          requiredLevel: reqLevel,
          costChapas: cost,
          sellPriceChapas: price
        } : r),
        lastQuickLog: `[RECETA EDITADA] Se actualizó "${recipeNameInput.trim()}".`
      }));
    } else {
      const newRecipe: RecipeItem = {
        id: 'rec_' + Date.now(),
        name: recipeNameInput.trim(),
        category: recipeCategoryInput,
        requiredLevel: reqLevel,
        costChapas: cost,
        sellPriceChapas: price,
        stockDozen: 0
      };
      setState(prev => ({
        ...prev,
        recipes: [...prev.recipes, newRecipe],
        lastQuickLog: `[NUEVO PRODUCTO] Se añadió "${newRecipe.name}" al recetario.`
      }));
    }
    setShowRecipeModal(false);
  };

  const confirmDeleteRecipe = (recipe: RecipeItem) => {
    playBeep();
    setState(prev => ({
      ...prev,
      recipes: prev.recipes.filter(r => r.id !== recipe.id),
      lastQuickLog: `[PRODUCTO ELIMINADO] Se borró "${recipe.name}" del recetario.`
    }));
    setRecipeToDelete(null);
  };

  // AI Chat state
  const [chatMessages, setChatMessages] = useState<{ sender: 'user' | 'robco'; text: string }[]>([
    { sender: 'robco', text: 'Saludos, Morador. Soy el sintetizador táctico RobCo Gastronómica. ¿Qué consultamos hoy para dominar el Yermo con sándwiches?' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Save state on change
  useEffect(() => {
    localStorage.setItem('pipboy_robco_save_v1', JSON.stringify(state));
  }, [state]);

  // Calculate Level and Rank (Max Level 30) with progressive thresholds
  const calculateLevelAndXP = (netProfit: number) => {
    let lvl = 1;
    let threshold = 500;
    let currentXP = netProfit;
    let neededXP = 500;
    let step = 500;

    while (currentXP >= threshold && lvl < 30) {
      currentXP -= threshold;
      lvl++;
      step += 100; // 500, then 600, then 700, etc.
      threshold = step;
      neededXP = threshold;
    }

    if (lvl >= 30) {
      lvl = 30;
      currentXP = 0;
      neededXP = threshold;
    }

    return { level: lvl, xpCurrent: currentXP, xpNeeded: neededXP };
  };

  const { level, xpCurrent: xpCurrentLevel, xpNeeded: xpNeededForNext } = calculateLevelAndXP(state.netProfit);

  const getRankDetails = (lvl: number) => {
    if (lvl >= 30) return { name: 'Supervisor / Overseer', icon: '👑' };
    if (lvl >= 25) return { name: 'Segundo al Mando', icon: '⭐' };
    if (lvl >= 20) return { name: 'Jefe de Departamento', icon: '📊' };
    if (lvl >= 15) return { name: 'Oficial de Seguridad', icon: '🚨' };
    if (lvl >= 10) return { name: 'Técnico de Sistemas', icon: '💻' };
    if (lvl >= 5) return { name: 'Morador', icon: '🛡️' };
    return { name: 'Iniciado', icon: '🌱' };
  };

  const rankDetails = getRankDetails(level);
  const rank = `${rankDetails.icon} ${rankDetails.name}`;

  // Promotion Notification Modal State & Effect
  const [promotionModalData, setPromotionModalData] = useState<{ show: boolean; level: number; rankName: string; rankIcon: string }>({
    show: false,
    level: 1,
    rankName: 'Iniciado',
    rankIcon: '🌱'
  });

  const getRankMilestoneLevel = (lvl: number) => {
    if (lvl >= 30) return 30;
    if (lvl >= 25) return 25;
    if (lvl >= 20) return 20;
    if (lvl >= 15) return 15;
    if (lvl >= 10) return 10;
    if (lvl >= 5) return 5;
    return 1;
  };

  useEffect(() => {
    const currentMilestone = getRankMilestoneLevel(level);
    const lastMilestone = getRankMilestoneLevel(state.lastNotifiedLevel ?? 1);

    if (currentMilestone > lastMilestone) {
      const newRank = getRankDetails(level);
      playBeep();
      setPromotionModalData({
        show: true,
        level,
        rankName: newRank.name,
        rankIcon: newRank.icon
      });
      setState(prev => ({ ...prev, lastNotifiedLevel: level }));
    }
  }, [level, state.lastNotifiedLevel]);

  // Google Drive Cloud Sync State & Handlers
  const [driveUser, setDriveUser] = useState<User | null>(null);
  const [isDriveSyncing, setIsDriveSyncing] = useState(false);
  const [driveSyncMessage, setDriveSyncMessage] = useState('');

  useEffect(() => {
    const unsubscribe = initAuth(
      (user) => setDriveUser(user),
      () => setDriveUser(null)
    );
    return () => unsubscribe();
  }, []);

  const handleGoogleDriveLogin = async () => {
    try {
      setIsDriveSyncing(true);
      setDriveSyncMessage('Conectando con Google Drive...');
      const res = await googleSignIn();
      if (res) {
        setDriveUser(res.user);
        setDriveSyncMessage('¡Conectado a Google Drive con éxito!');
        playBeep();
      }
    } catch (err: any) {
      console.error(err);
      setDriveSyncMessage('Error al conectar con Google Drive.');
    } finally {
      setIsDriveSyncing(false);
    }
  };

  const handleGoogleDriveLogout = async () => {
    await logout();
    setDriveUser(null);
    setDriveSyncMessage('Sesión de Google Drive cerrada.');
    playBeep();
  };

  const handleSaveToDrive = async () => {
    try {
      setIsDriveSyncing(true);
      setDriveSyncMessage('Guardando copia en Google Drive...');
      playBeep();
      await saveBackupToDrive(state);
      setDriveSyncMessage('¡Progreso guardado en Google Drive correctamente!');
      playBeep();
    } catch (err: any) {
      console.error(err);
      setDriveSyncMessage('Error al guardar en Google Drive.');
    } finally {
      setIsDriveSyncing(false);
    }
  };

  const handleLoadFromDrive = async () => {
    const confirmed = window.confirm(
      '¿Restaurar progreso desde Google Drive? Esto sobrescribirá los datos actuales en este dispositivo.'
    );
    if (!confirmed) return;

    try {
      setIsDriveSyncing(true);
      setDriveSyncMessage('Restaurando desde Google Drive...');
      playBeep();
      const loadedState = await loadBackupFromDrive();
      if (loadedState) {
        setState(loadedState);
        setDriveSyncMessage('¡Progreso restaurado desde Google Drive con éxito!');
        playBeep();
      }
    } catch (err: any) {
      console.error(err);
      setDriveSyncMessage(err.message || 'Error al restaurar desde Google Drive.');
    } finally {
      setIsDriveSyncing(false);
    }
  };

  const handleExportToSheet = async () => {
    try {
      setIsDriveSyncing(true);
      setDriveSyncMessage('Creando planilla en Google Sheets...');
      playBeep();
      const sheetUrl = await exportPipBoyToGoogleSheet(state);
      setDriveSyncMessage('¡Planilla de Google Sheets creada con éxito!');
      playBeep();
      window.open(sheetUrl, '_blank');
    } catch (err: any) {
      console.error(err);
      setDriveSyncMessage('Error al exportar a Google Sheets.');
    } finally {
      setIsDriveSyncing(false);
    }
  };

  // Check and unlock perks automatically
  useEffect(() => {
    const updatedPerks = state.perks.map(perk => {
      if (!perk.active && state.netProfit >= perk.unlockedAtNetProfit) {
        return { ...perk, active: true };
      }
      return perk;
    });
    if (JSON.stringify(updatedPerks) !== JSON.stringify(state.perks)) {
      setState(prev => ({ ...prev, perks: updatedPerks }));
    }
  }, [state.netProfit]);

  // Sound beep simulation
  const playBeep = () => {
    if (!state.soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, audioCtx.currentTime); // A5
      gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.08);
    } catch (e) {
      // Audio context might be restricted before user interaction
    }
  };

  // Handle Quick Transaction
  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(quickAmount);
    if (!quickInput.trim() || isNaN(amount) || amount <= 0) {
      alert('Por favor ingrese una descripción válida y un monto mayor a 0.');
      return;
    }

    playBeep();

    let amountChapas = amount;
    let netProfitDelta = 0;

    if (quickType === 'sale') {
      amountChapas = amount; // Cash increases
      netProfitDelta = amount; // Net profit increases
    } else if (quickType === 'expense') {
      amountChapas = -amount; // Cash decreases
      netProfitDelta = -amount; // Operating expense reduces net profit
    } else if (quickType === 'purchase') {
      amountChapas = -amount; // Cash decreases
      netProfitDelta = -amount; // Purchase of supplies reduces net profit
    } else if (quickType === 'withdrawal') {
      amountChapas = -amount; // Cash decreases
      netProfitDelta = 0; // Personal withdrawal only affects available cash (owner draw)
    }

    const newCash = state.cash + amountChapas;
    const newNetProfit = Math.max(0, state.netProfit + netProfitDelta);

    const newTx: Transaction = {
      id: 'tx_' + Date.now(),
      date: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: quickType,
      description: quickInput.trim(),
      amountChapas: amountChapas,
      category: quickType === 'sale' ? 'Venta' : quickType === 'expense' ? 'Gasto Operativo' : quickType === 'purchase' ? 'Insumos' : 'Retiro Personal'
    };

    const formattedARS = (Math.abs(amountChapas) * 1000).toLocaleString();
    const sign = amountChapas >= 0 ? '+' : '';
    const logText = `[REGISTRO OK] ${sign}${amountChapas} Chapas ($${sign}${formattedARS} ARS) por "${quickInput.trim()}". | Caja actual: ${newCash} Chapas ($${(newCash * 1000).toLocaleString()} ARS).`;

    setState(prev => ({
      ...prev,
      cash: newCash,
      netProfit: newNetProfit,
      transactions: [newTx, ...prev.transactions],
      lastQuickLog: logText
    }));

    setQuickInput('');
    setQuickAmount('');
  };

  const confirmDeleteTransaction = (tx: Transaction) => {
    playBeep();
    let cashDelta = -tx.amountChapas;
    let netDelta = 0;

    if (tx.type === 'sale') {
      netDelta = -tx.amountChapas;
    } else if (tx.type === 'expense' || tx.type === 'purchase') {
      netDelta = -tx.amountChapas;
    } else if (tx.type === 'event') {
      netDelta = -tx.amountChapas;
    }

    const newCash = state.cash + cashDelta;
    const newNetProfit = Math.max(0, state.netProfit + netDelta);
    const updatedTransactions = state.transactions.filter(t => t.id !== tx.id);

    setState(prev => ({
      ...prev,
      cash: newCash,
      netProfit: newNetProfit,
      transactions: updatedTransactions,
      lastQuickLog: `[OPERACIÓN ELIMINADA] Se borró "${tx.description}". Caja actual: ${newCash} Chapas.`
    }));
    setTransactionToDelete(null);
  };

  // Trigger Random Wasteland Event
  const triggerRandomEvent = () => {
    playBeep();
    const events = [
      { text: '¡Caravana de Gancedo saqueada! Conseguiste harina y fiambre barato.', reward: 30 },
      { text: 'Tormenta de Radiación ácida dañó el stock de pan lactal.', reward: -20 },
      { text: 'Colonos sedientos de Vault 111 compraron todo tu stock de sándwiches triples.', reward: 60 },
      { text: 'Inspección de mutarachas en la despensa: gastaste en repelente.', reward: -15 },
      { text: 'Un comerciante solitario te pagó con chapas pre-guerra de oro.', reward: 40 }
    ];
    const rand = events[Math.floor(Math.random() * events.length)];
    const newCash = state.cash + rand.reward;
    const newNet = rand.reward > 0 ? state.netProfit + rand.reward : Math.max(0, state.netProfit + rand.reward);

    const newTx: Transaction = {
      id: 'ev_' + Date.now(),
      date: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'event',
      description: `Encuentro Yermo: ${rand.text}`,
      amountChapas: rand.reward,
      category: 'Evento'
    };

    setState(prev => ({
      ...prev,
      cash: newCash,
      netProfit: newNet,
      transactions: [newTx, ...prev.transactions],
      lastQuickLog: `[ENCUENTRO] ${rand.text} (${rand.reward >= 0 ? '+' : ''}${rand.reward} Chapas).`
    }));
  };

  // Produce/Buy Recipe stock
  const handleProduceRecipe = (recipeId: string) => {
    playBeep();
    const recipe = state.recipes.find(r => r.id === recipeId);
    if (!recipe) return;

    if (state.cash < recipe.costChapas) {
      alert(`[ERROR] Fondos insuficientes en Caja. Necesitas ${recipe.costChapas} Chapas ($${(recipe.costChapas * 1000).toLocaleString()} ARS).`);
      return;
    }

    const newCash = state.cash - recipe.costChapas;
    const updatedRecipes = state.recipes.map(r => r.id === recipeId ? { ...r, stockDozen: r.stockDozen + 1 } : r);

    const newTx: Transaction = {
      id: 'prod_' + Date.now(),
      date: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'purchase',
      description: `Producción de 1 lote: ${recipe.name}`,
      amountChapas: -recipe.costChapas,
      category: 'Producción'
    };

    setState(prev => ({
      ...prev,
      cash: newCash,
      recipes: updatedRecipes,
      transactions: [newTx, ...prev.transactions],
      lastQuickLog: `[PRODUCCIÓN OK] -${recipe.costChapas} Chapas ($${(recipe.costChapas * 1000).toLocaleString()} ARS) para producir ${recipe.name}.`
    }));
  };

  // Sell a Dozen Stock
  const handleSellRecipeStock = (recipeId: string) => {
    playBeep();
    const recipe = state.recipes.find(r => r.id === recipeId);
    if (!recipe || recipe.stockDozen <= 0) {
      alert('[ALERTA] No hay stock disponible de este producto para vender. ¡Produce más!');
      return;
    }

    const hasPerk1 = state.perks.find(p => p.id === 'p1')?.active;
    const effectiveSellPrice = hasPerk1 ? Math.round(recipe.sellPriceChapas * 1.1) : recipe.sellPriceChapas;
    const margin = effectiveSellPrice - recipe.costChapas;

    const newCash = state.cash + effectiveSellPrice;
    const newNetProfit = state.netProfit + margin;

    const updatedRecipes = state.recipes.map(r => r.id === recipeId ? { ...r, stockDozen: r.stockDozen - 1 } : r);

    const newTx: Transaction = {
      id: 'sale_' + Date.now(),
      date: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'sale',
      description: `Venta de 1 lote: ${recipe.name}`,
      amountChapas: effectiveSellPrice,
      category: 'Venta'
    };

    setState(prev => ({
      ...prev,
      cash: newCash,
      netProfit: newNetProfit,
      recipes: updatedRecipes,
      transactions: [newTx, ...prev.transactions],
      lastQuickLog: `[VENTA EXITOSA] +${effectiveSellPrice} Chapas ($${(effectiveSellPrice * 1000).toLocaleString()} ARS) | Ganancia neta +${margin} Chapas.`
    }));
  };

  // Send message to RobCo AI Assistant
  const handleAiSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isAiLoading) return;

    const userText = chatInput.trim();
    setChatInput('');
    setChatMessages(prev => [...prev, { sender: 'user', text: userText }]);
    setIsAiLoading(true);
    playBeep();

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          context: {
            level,
            rank,
            cash: state.cash,
            netProfit: state.netProfit,
            inventory: state.recipes.map(r => ({ name: r.name, stock: r.stockDozen }))
          }
        })
      });
      const data = await res.json();
      setChatMessages(prev => [...prev, { sender: 'robco', text: data.reply || '[SYS_ERR] Respuesta vacía de RobCo AI.' }]);
    } catch (err) {
      setChatMessages(prev => [...prev, { sender: 'robco', text: '[SYS_ERR] Fallo en enlace neural con servidor RobCo. Operando con protocolos de respaldo Vault-Tec.' }]);
    } finally {
      setIsAiLoading(false);
    }
  };

  // Theme styling classes
  const themeColors = {
    green: {
      primary: 'text-[#00ff66]',
      border: 'border-[#00ff66]',
      bg: 'bg-[#001105]',
      panelBg: 'bg-[#00220a]',
      glow: 'shadow-[0_0_15px_rgba(0,255,102,0.3)]',
      accent: 'bg-[#00ff66] text-black hover:bg-[#00cc52]',
      subtext: 'text-[#00aa44]',
      badge: 'border-[#00ff66] text-[#00ff66]'
    },
    amber: {
      primary: 'text-[#ffb000]',
      border: 'border-[#ffb000]',
      bg: 'bg-[#1a1100]',
      panelBg: 'bg-[#2b1d00]',
      glow: 'shadow-[0_0_15px_rgba(255,176,0,0.3)]',
      accent: 'bg-[#ffb000] text-black hover:bg-[#cc8800]',
      subtext: 'text-[#cca000]',
      badge: 'border-[#ffb000] text-[#ffb000]'
    },
    blue: {
      primary: 'text-[#00bfff]',
      border: 'border-[#00bfff]',
      bg: 'bg-[#000e1a]',
      panelBg: 'bg-[#001b33]',
      glow: 'shadow-[0_0_15px_rgba(0,191,255,0.3)]',
      accent: 'bg-[#00bfff] text-black hover:bg-[#0099cc]',
      subtext: 'text-[#0088cc]',
      badge: 'border-[#00bfff] text-[#00bfff]'
    }
  };

  const t = themeColors[state.theme];

  // Calculate Main Campaign Progress & Infinite Quest System
  const mainCampaign = getCampaignStage(state.mainCampaignIndex ?? 0);
  const mainQuestProgress = Math.min(100, Math.max(0, Math.round((state.netProfit / mainCampaign.targetNetProfit) * 100)));
  const canClaimMainQuest = state.netProfit >= mainCampaign.targetNetProfit;

  const handleClaimMainCampaign = () => {
    playBeep();
    const todayStr = new Date().toLocaleDateString();
    const newlyCompleted: CompletedCampaign = {
      stage: mainCampaign.stage,
      title: mainCampaign.title,
      badge: mainCampaign.badge,
      date: todayStr
    };
    setState(prev => ({
      ...prev,
      mainCampaignIndex: (prev.mainCampaignIndex ?? 0) + 1,
      completedCampaigns: [...(prev.completedCampaigns || []), newlyCompleted],
      lastQuickLog: `[MISIÓN PRINCIPAL COMPLETADA] ${mainCampaign.title} - Recompensa: ${mainCampaign.badge}`
    }));
  };

  return (
    <div className={`min-h-screen ${t.bg} ${t.primary} font-mono select-none relative overflow-x-hidden transition-colors duration-300`}>
      
      {/* CRT Scanline & Flicker Overlays */}
      {state.crtScanlines && (
        <div className="absolute inset-0 pointer-events-none z-50 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%)] bg-[length:100%_4px]" />
      )}
      {state.crtFlicker && (
        <div className="absolute inset-0 pointer-events-none z-40 animate-pulse opacity-10 bg-white" />
      )}

      {/* Main Container / Pip-Boy Chassis */}
      <div className="max-w-4xl mx-auto p-2 sm:p-4 pb-20 relative z-10">
        
        {/* PIP-BOY HEADER */}
        <header className={`border-2 ${t.border} ${t.panelBg} ${t.glow} p-3 sm:p-4 mb-4 rounded-lg relative`}>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <div>
              <div className="text-xs tracking-widest opacity-70">ROBCO INDUSTRIES (TM) TERMINAL V4.18.0</div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-wider flex items-center gap-2">
                <Terminal className="w-6 h-6 animate-pulse" />
                PIP-BOY 3000 MK IV <span className="text-xs px-2 py-0.5 border rounded">AEY ELAB.</span>
              </h1>
            </div>
            
            {/* Quick Settings / Theme toggles & PWA Install Button */}
            <div className="flex items-center gap-2 text-xs flex-wrap">
              <PWAInstallButton themeClass={t} />
              <button 
                onClick={() => setState(prev => ({ ...prev, theme: prev.theme === 'green' ? 'amber' : prev.theme === 'amber' ? 'blue' : 'green' }))}
                className={`px-2.5 py-1 border ${t.border} hover:opacity-80 transition cursor-pointer`}
                title="Cambiar color de fósforo"
              >
                COLOR: {state.theme.toUpperCase()}
              </button>
              <button 
                onClick={() => setState(prev => ({ ...prev, crtScanlines: !prev.crtScanlines }))}
                className={`px-2.5 py-1 border ${t.border} hover:opacity-80 transition cursor-pointer`}
                title="Alternar líneas CRT"
              >
                CRT: {state.crtScanlines ? 'ON' : 'OFF'}
              </button>
              <button 
                onClick={() => setState(prev => ({ ...prev, soundEnabled: !prev.soundEnabled }))}
                className={`p-1.5 border ${t.border} hover:opacity-80 transition cursor-pointer`}
                title="Sonido"
              >
                {state.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Status Bar */}
          <div className="mt-3 pt-3 border-t border-dashed border-current opacity-90 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs sm:text-sm">
            <div><span className="opacity-70">ESTADO:</span> <span className="font-bold">EN LÍNEA</span></div>
            <div><span className="opacity-70">RANGO:</span> <span className="font-bold">{rank}</span></div>
            <div><span className="opacity-70">SALDO DISPONIBLE:</span> <span className="font-bold">{state.cash} Chapas (${(state.cash * 1000).toLocaleString()} ARS)</span></div>
            <div><span className="opacity-70">GANANCIA NETA:</span> <span className="font-bold">{state.netProfit} Chapas (${(state.netProfit * 1000).toLocaleString()} ARS)</span></div>
          </div>
        </header>

        {/* MODO CARGA RÁPIDA (Quick Transaction Ticker Bar) */}
        <section className={`border-2 ${t.border} ${t.panelBg} p-3 mb-4 rounded-lg`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase font-bold tracking-widest flex items-center gap-1">
              <Zap className="w-3.5 h-3.5" /> [MODO CARGA RÁPIDA - TICKET YERMO]
            </span>
            <button 
              onClick={() => setShowAllTransactionsModal(true)}
              className="text-xs px-2.5 py-1 border border-dashed hover:bg-white/10 transition cursor-pointer flex items-center gap-1 font-bold"
              title="Ver todas las operaciones cargadas hasta el momento"
            >
              <FileText className="w-3.5 h-3.5" /> VER TODAS LAS OPERACIONES
            </button>
          </div>

          <form onSubmit={handleQuickSubmit} className="flex flex-col sm:flex-row gap-2">
            <select 
              value={quickType}
              onChange={(e: any) => setQuickType(e.target.value)}
              className={`bg-black ${t.border} border p-2 text-xs sm:text-sm outline-none cursor-pointer`}
            >
              <option value="sale">(+) Ingreso por Venta</option>
              <option value="expense">(-) Gasto Operativo / Combustible</option>
              <option value="purchase">(-) Compra de Insumos</option>
              <option value="withdrawal">(-) Retiro Personal</option>
            </select>

            <input 
              type="text" 
              placeholder="Descripción (ej: 3 docenas de miga a Colonos)" 
              value={quickInput}
              onChange={e => setQuickInput(e.target.value)}
              className={`flex-1 bg-black ${t.border} border p-2 text-xs sm:text-sm outline-none placeholder:opacity-40`}
            />

            <input 
              type="number" 
              placeholder="Monto (Chapas)" 
              value={quickAmount}
              onChange={e => setQuickAmount(e.target.value)}
              className={`w-full sm:w-32 bg-black ${t.border} border p-2 text-xs sm:text-sm outline-none placeholder:opacity-40`}
            />

            <button 
              type="submit" 
              className={`px-4 py-2 font-bold text-xs sm:text-sm ${t.accent} transition flex items-center justify-center gap-1 cursor-pointer`}
            >
              <PlusCircle className="w-4 h-4" /> REGISTRAR
            </button>
          </form>

          {/* Last log ticket message */}
          <div className="mt-2 p-2.5 border border-dashed border-current bg-black/60 font-mono">
            <div className="text-[10px] uppercase opacity-75 mb-1 font-bold">[INFORMACIÓN DE LA ÚLTIMA OPERACIÓN REGISTRADA]</div>
            <div className="text-xs opacity-95">{state.lastQuickLog}</div>
          </div>
        </section>

        {/* NAVIGATION TABS - VERTICAL STACK */}
        <nav className="flex flex-col gap-1.5 mb-4">
          {[
            { id: 'stats', label: '1. STATS & PROGRESO', icon: Shield },
            { id: 'inventory', label: '2. PRODUCCIÓN & INVENTARIO', icon: Package },
            { id: 'missions', label: '3. MISIONES', icon: TrendingUp },
            { id: 'journal', label: '4. REGISTRO', icon: FileText },
            { id: 'robco_ai', label: '5. ROBCO AI & RADIO', icon: Radio },
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => { playBeep(); setActiveTab(tab.id as any); }}
                className={`w-full text-left px-3.5 py-2.5 text-xs sm:text-sm font-bold border ${isActive ? `${t.badge} bg-white/15` : 'border-current opacity-75 hover:opacity-100'} transition flex items-center justify-between cursor-pointer`}
              >
                <span className="flex items-center gap-2">
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </span>
                <span className="opacity-60 text-xs">{isActive ? '[ACTIVO]' : '[SELECT]'}</span>
              </button>
            );
          })}
        </nav>

        {/* TAB 1: STATS & PROGRESO */}
        {activeTab === 'stats' && (
          <div className="space-y-4 animate-fadeIn">
            <div className={`border-2 ${t.border} ${t.panelBg} p-4 rounded-lg`}>
              <h2 className="text-lg font-bold mb-3 flex items-center gap-2 border-b border-current pb-1">
                <Award className="w-5 h-5" /> EXPEDIENTE: AEY ELABORACIONES (AEY ELAB.)
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="space-y-2 border border-dashed border-current p-3">
                  <div><span className="opacity-70">Emprendimiento:</span> <span className="font-bold">AEY Elaboraciones (AEY Elab.)</span></div>
                  <div><span className="opacity-70">Nivel Actual:</span> <span className="font-bold text-base">Nivel {level}</span></div>
                  <div><span className="opacity-70">Rango RobCo:</span> <span className="font-bold">{rankDetails.icon} {rankDetails.name}</span></div>
                  <div><span className="opacity-70">Progreso de Nivel (XP Net Profit):</span> {xpCurrentLevel} / {xpNeededForNext} Chapas</div>
                  {/* XP Bar */}
                  <div className="w-full bg-black border border-current h-4 p-0.5">
                    <div 
                      className="h-full bg-current transition-all duration-500" 
                      style={{ width: `${Math.min(100, (xpCurrentLevel / xpNeededForNext) * 100)}%` }} 
                    />
                  </div>
                </div>

                <div className="space-y-2 border border-dashed border-current p-3">
                  <div><span className="opacity-70">Caja Disponible (Líquido):</span> <span className="font-bold text-base">{state.cash} Chapas</span></div>
                  <div><span className="opacity-70">Equivalente ARS:</span> <span className="font-bold">${(state.cash * 1000).toLocaleString()} ARS</span></div>
                  <div><span className="opacity-70">Ganancia Neta Acumulada:</span> <span className="font-bold">{state.netProfit} Chapas</span></div>
                  <div><span className="opacity-70">Meta Principal (10k Chapas):</span> {mainQuestProgress}% completado</div>
                </div>
              </div>
            </div>

            {/* VAULT-TEC ID BADGE */}
            <VaultTecBadge level={level} rankDetails={rankDetails} xpCurrent={xpCurrentLevel} xpNeeded={xpNeededForNext} themeClass={t} />

            {/* GOOGLE DRIVE CLOUD SYNC WIDGET */}
            <div className={`border-2 ${t.border} ${t.panelBg} p-4 rounded-lg space-y-3 font-mono text-xs`}>
              <h3 className="text-sm font-bold flex items-center justify-between border-b border-current pb-1">
                <span className="flex items-center gap-2">
                  <Cloud className="w-4 h-4" /> RESPALDO EN NUBE (GOOGLE DRIVE)
                </span>
                <span className="opacity-75 text-[10px]">
                  {driveUser ? `CONECTADO: ${driveUser.email || driveUser.displayName}` : 'DESCONECTADO'}
                </span>
              </h3>

              <p className="opacity-80 text-xs">
                Sincroniza y guarda todo el progreso de tu Pip-Boy (chapas, recetario, nivel, misiones) directamente en tu cuenta personal de Google Drive para no perder nada.
              </p>

              {driveSyncMessage && (
                <div className="p-2 border border-dashed border-current bg-black/50 text-amber-300 font-bold">
                  &gt; {driveSyncMessage}
                </div>
              )}

              <div className="flex flex-wrap gap-2 pt-1">
                {!driveUser ? (
                  <button
                    onClick={handleGoogleDriveLogin}
                    disabled={isDriveSyncing}
                    className="gsi-material-button px-3 py-2 border border-current bg-black hover:bg-white/10 transition flex items-center gap-2 cursor-pointer font-bold text-xs"
                  >
                    <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-4 h-4">
                      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                      <path fill="none" d="M0 0h48v48H0z"></path>
                    </svg>
                    <span>VINCULAR GOOGLE DRIVE</span>
                  </button>
                ) : (
                  <>
                    <button
                      onClick={handleSaveToDrive}
                      disabled={isDriveSyncing}
                      className={`px-3 py-2 font-bold ${t.accent} transition flex items-center gap-1.5 cursor-pointer`}
                    >
                      <Save className="w-3.5 h-3.5" /> GUARDAR PROGRESO EN DRIVE
                    </button>
                    <button
                      onClick={handleLoadFromDrive}
                      disabled={isDriveSyncing}
                      className={`px-3 py-2 font-bold border ${t.border} hover:bg-white/15 transition flex items-center gap-1.5 cursor-pointer`}
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> CARGAR DESDE DRIVE
                    </button>
                    <button
                      onClick={handleExportToSheet}
                      disabled={isDriveSyncing}
                      className={`px-3 py-2 font-bold border ${t.border} hover:bg-white/15 transition flex items-center gap-1.5 cursor-pointer`}
                    >
                      <FileText className="w-3.5 h-3.5" /> EXPORTAR A SHEETS
                    </button>
                    <button
                      onClick={handleGoogleDriveLogout}
                      disabled={isDriveSyncing}
                      className="px-3 py-2 font-bold border border-red-500 text-red-400 hover:bg-red-950 transition cursor-pointer"
                    >
                      CERRAR SESIÓN
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Perks Section */}
            <div className={`border-2 ${t.border} ${t.panelBg} p-4 rounded-lg`}>
              <h3 className="text-base font-bold mb-3 flex items-center justify-between border-b border-current pb-1">
                <span className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4" /> PERKS Y VENTAJAS TÁCTICAS DESBLOQUEADAS
                </span>
                <button
                  onClick={() => setShowAddPerkModal(true)}
                  className={`px-2.5 py-1 text-xs font-bold border ${t.border} hover:bg-white/10 transition cursor-pointer flex items-center gap-1`}
                >
                  <PlusCircle className="w-3.5 h-3.5" /> AÑADIR HABILIDAD
                </button>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {state.perks.map(perk => (
                  <div key={perk.id} className={`p-3 border ${perk.active ? t.border : 'border-dashed opacity-75'} bg-black/30 flex flex-col justify-between`}>
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-bold text-sm">{perk.name}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs px-1.5 py-0.5 border">
                            {perk.active ? 'ACTIVO' : `REQ: ${perk.unlockedAtNetProfit} Chapas`}
                          </span>
                          <button
                            onClick={() => setPerkToDelete(perk)}
                            className="px-1.5 py-0.5 border border-red-500 text-red-400 hover:bg-red-950 transition text-xs font-bold cursor-pointer"
                            title="Eliminar perk"
                          >
                            [X]
                          </button>
                        </div>
                      </div>
                      <p className="text-xs opacity-80">{perk.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: INVENTARIO & PRODUCCIÓN */}
        {activeTab === 'inventory' && (
          <div className="space-y-4 animate-fadeIn">
            <div className={`border-2 ${t.border} ${t.panelBg} p-4 rounded-lg`}>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3 border-b border-current pb-2">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <Package className="w-5 h-5" /> RECETARIO Y FABRICACIÓN DE SUMINISTROS
                </h2>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs opacity-75">Los precios reflejan 1 Lote estándar.</span>
                  <button
                    onClick={handleOpenAddRecipeModal}
                    className={`px-2.5 py-1 text-xs font-bold border ${t.border} hover:bg-white/10 transition cursor-pointer flex items-center gap-1`}
                  >
                    <PlusCircle className="w-3.5 h-3.5" /> AGREGAR PRODUCTO
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {state.recipes.map(recipe => {
                  const canUnlock = level >= recipe.requiredLevel;
                  const netMargin = recipe.sellPriceChapas - recipe.costChapas;
                  const marginPercent = recipe.costChapas > 0 ? Math.round((netMargin / recipe.costChapas) * 100) : 100;

                  return (
                    <div key={recipe.id} className={`p-3 border ${canUnlock ? t.border : 'border-dashed opacity-50'} bg-black/40 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3`}>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm sm:text-base">{recipe.name}</span>
                          {!canUnlock && <span className="text-xs border px-1 border-red-500 text-red-400">Req. Nivel {recipe.requiredLevel}</span>}
                        </div>
                        <div className="text-xs opacity-80 flex flex-wrap gap-3">
                          <span>Costo Insumos: <b>{recipe.costChapas} Chapas (${(recipe.costChapas * 1000).toLocaleString()})</b></span>
                          <span>Precio Venta: <b>{recipe.sellPriceChapas} Chapas (${(recipe.sellPriceChapas * 1000).toLocaleString()})</b></span>
                          <span>Margen: <span className="text-emerald-400 font-bold">+{netMargin} Chapas ({marginPercent}%)</span></span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                        <div className="text-center px-2 py-1 border border-current bg-black/60">
                          <div className="text-[10px] opacity-75">STOCK</div>
                          <div className="font-bold text-sm">{recipe.stockDozen} doc.</div>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap justify-end">
                          {canUnlock && (
                            <div className="flex gap-1.5">
                              <button 
                                onClick={() => handleProduceRecipe(recipe.id)}
                                className={`px-2.5 py-1.5 text-xs font-bold border ${t.border} hover:bg-white/10 transition cursor-pointer flex items-center gap-1`}
                                title="Fabricar 1 lote"
                              >
                                <PlusCircle className="w-3 h-3" /> FABRICAR
                              </button>
                              <button 
                                onClick={() => handleSellRecipeStock(recipe.id)}
                                disabled={recipe.stockDozen <= 0}
                                className={`px-2.5 py-1.5 text-xs font-bold ${recipe.stockDozen > 0 ? t.accent : 'opacity-40 cursor-not-allowed'} transition flex items-center gap-1 cursor-pointer`}
                                title="Vender 1 lote"
                              >
                                <DollarSign className="w-3 h-3" /> VENDER
                              </button>
                            </div>
                          )}
                          <div className="flex gap-1">
                            <button
                              onClick={() => handleOpenEditRecipeModal(recipe)}
                              className={`px-2 py-1.5 text-xs font-bold border ${t.border} hover:bg-white/10 transition cursor-pointer`}
                              title="Editar producto"
                            >
                              EDITAR
                            </button>
                            <button
                              onClick={() => setRecipeToDelete(recipe)}
                              className="px-2 py-1.5 border border-red-500 text-red-400 hover:bg-red-950 transition text-xs font-bold cursor-pointer"
                              title="Eliminar producto"
                            >
                              [X]
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: MISIONES */}
        {activeTab === 'missions' && (
          <div className="space-y-4 animate-fadeIn">
            <div className={`border-2 ${t.border} ${t.panelBg} p-4 rounded-lg`}>
              <h2 className="text-lg font-bold mb-3 flex items-center gap-2 border-b border-current pb-1">
                <TrendingUp className="w-5 h-5" /> MISIONES PRINCIPALES Y SECUNDARIAS
              </h2>

              <div className="space-y-4 text-sm">
                <div className="border border-dashed border-current p-3 bg-black/30 space-y-3">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-1">
                    <span className="font-bold text-base flex items-center gap-2">
                      <Award className="w-5 h-5" /> Misión Principal (Fase {mainCampaign.stage}): {mainCampaign.title}
                    </span>
                    <span className="font-bold text-xs px-2 py-0.5 border border-amber-400 text-amber-300">
                      META: {mainCampaign.targetNetProfit.toLocaleString()} Chapas
                    </span>
                  </div>
                  <p className="text-xs opacity-90">{mainCampaign.desc}</p>
                  
                  <div className="w-full bg-black border border-current h-5 p-0.5">
                    <div className="h-full bg-current transition-all duration-500" style={{ width: `${mainQuestProgress}%` }} />
                  </div>

                  <div className="text-xs opacity-80 flex flex-col sm:flex-row justify-between gap-2 items-start sm:items-center">
                    <span>Progreso actual: <b>{state.netProfit} Chapas</b> (${(state.netProfit * 1000).toLocaleString()} ARS) [{mainQuestProgress}%]</span>
                    <span>🏆 Recompensa: <b>{mainCampaign.badge}</b></span>
                  </div>

                  {canClaimMainQuest && (
                    <button
                      onClick={handleClaimMainCampaign}
                      className={`w-full py-2.5 text-xs sm:text-sm font-bold ${t.accent} transition cursor-pointer flex items-center justify-center gap-2 animate-pulse`}
                    >
                      <Sparkles className="w-4 h-4" /> [¡MISIÓN CUMPLIDA! RECLAMAR MEDALLA Y AVANZAR A NUEVA MISIÓN]
                    </button>
                  )}

                  {/* Completed Campaign Medals History */}
                  {state.completedCampaigns && state.completedCampaigns.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-dashed border-current space-y-2">
                      <div className="text-xs font-bold opacity-75">MEDALLAS Y MISIONES PRINCIPALES COMPLETADAS:</div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {state.completedCampaigns.map((cc, idx) => (
                          <div key={idx} className="p-2 border border-emerald-500/60 bg-emerald-950/20 text-xs flex justify-between items-center">
                            <div>
                              <div className="font-bold text-emerald-300">Fase {cc.stage}: {cc.title}</div>
                              <div className="opacity-80">🏆 {cc.badge}</div>
                            </div>
                            <span className="text-[10px] opacity-65">{cc.date}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Secondary Missions Section */}
                <div className="border border-dashed border-current p-3 bg-black/30">
                  <h3 className="font-bold mb-2 flex items-center gap-1">
                    <Sparkles className="w-4 h-4" /> MISIONES SECUNDARIAS Y LOGROS
                  </h3>

                  {/* Add Mission Form */}
                  <form onSubmit={handleAddSecondaryMission} className="flex flex-col sm:flex-row gap-2 mb-3">
                    <input 
                      type="text" 
                      placeholder="Título de la misión secundaria..." 
                      value={newMissionTitle}
                      onChange={e => setNewMissionTitle(e.target.value)}
                      className={`flex-1 bg-black ${t.border} border p-2 text-xs outline-none placeholder:opacity-45`}
                    />
                    <input 
                      type="text" 
                      placeholder="Insignia / Logro recompensa..." 
                      value={newMissionBadge}
                      onChange={e => setNewMissionBadge(e.target.value)}
                      className={`flex-1 bg-black ${t.border} border p-2 text-xs outline-none placeholder:opacity-45`}
                    />
                    <button 
                      type="submit" 
                      className={`px-3 py-2 font-bold text-xs ${t.accent} transition cursor-pointer flex items-center justify-center gap-1 shrink-0`}
                    >
                      <PlusCircle className="w-3.5 h-3.5" /> AÑADIR MISIÓN
                    </button>
                  </form>

                  {/* Missions List */}
                  <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                    {state.secondaryMissions.length === 0 ? (
                      <div className="text-xs opacity-60 text-center py-4">No hay misiones secundarias registradas. ¡Crea una nueva!</div>
                    ) : (
                      state.secondaryMissions.map(m => (
                        <div key={m.id} className={`p-3 border ${m.completed ? 'border-emerald-500/60 bg-emerald-950/30' : 'border-current bg-black/50'} flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2`}>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-xs sm:text-sm">{m.title}</span>
                              <span className={`text-[10px] px-1.5 py-0.5 border ${m.completed ? 'border-emerald-400 text-emerald-300' : 'border-amber-400 text-amber-300'}`}>
                                {m.completed ? 'COMPLETADA' : 'PENDIENTE'}
                              </span>
                            </div>
                            <div className="text-[11px] opacity-80 flex flex-wrap gap-3">
                              <span>🏆 Recompensa: <b>{m.rewardBadge}</b></span>
                              <span>📅 Inicio: {m.startDate}</span>
                              {m.finishDate && <span>🏁 Fin: {m.finishDate}</span>}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                            {!m.completed && (
                              <button 
                                onClick={() => handleCompleteSecondaryMission(m.id)}
                                className={`px-2.5 py-1 text-xs font-bold ${t.accent} transition cursor-pointer`}
                              >
                                COMPLETAR
                              </button>
                            )}
                            <button 
                              onClick={() => handleDeleteSecondaryMission(m.id)}
                              className="px-2 py-1 border border-red-500 text-red-400 hover:bg-red-950 transition text-xs font-bold cursor-pointer"
                              title="Borrar misión"
                            >
                              [X]
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>



                <div className="border border-dashed border-current p-3">
                  <h3 className="font-bold mb-1 flex items-center gap-1">
                    <ChevronRight className="w-4 h-4" /> REGLAS DE ORO ROBCO
                  </h3>
                  <ul className="text-xs space-y-1.5 opacity-80 list-disc list-inside">
                    <li>1 Chapa = $1,000 ARS (conversión estricta).</li>
                    <li><b>Caja Disponible:</b> Dinero líquido real en tu bolsillo.</li>
                    <li><b>Ganancia Neta:</b> Ingresos menos costos operativos y de lo vendido (sólo esto sube de nivel).</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: DIARIO DE BITÁCORA */}
        {activeTab === 'journal' && (
          <div className="space-y-4 animate-fadeIn">
            <div className={`border-2 ${t.border} ${t.panelBg} p-4 rounded-lg`}>
              <div className="flex justify-between items-center mb-3 border-b border-current pb-2">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <FileText className="w-5 h-5" /> REGISTRO GENERAL DE OPERACIONES
                </h2>
                <button 
                  onClick={() => setShowRestartModal(true)}
                  className="text-xs px-3 py-1 border border-red-500 text-red-400 hover:bg-red-950 transition cursor-pointer font-bold"
                >
                  REINICIAR
                </button>
              </div>

              <div className="space-y-2 max-h-96 overflow-y-auto pr-2 font-mono text-xs">
                {state.transactions.length === 0 ? (
                  <div className="text-center opacity-60 py-8">No hay registros en la bitácora todavía. ¡Usa la Carga Rápida!</div>
                ) : (
                  state.transactions.map(tx => (
                    <div key={tx.id} className="p-2.5 border border-dashed border-current bg-black/40 flex justify-between items-center gap-2">
                      <div>
                        <div className="opacity-60 text-[10px]">{tx.date} | [{tx.category.toUpperCase()}]</div>
                        <div className="font-bold">{tx.description}</div>
                      </div>
                      <div className={`font-bold text-sm ${tx.amountChapas >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {tx.amountChapas >= 0 ? '+' : ''}{tx.amountChapas} Chapas (${(tx.amountChapas * 1000).toLocaleString()} ARS)
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: ROBCO AI & RADIO */}
        {activeTab === 'robco_ai' && (
          <div className="space-y-4 animate-fadeIn">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              
              {/* Radio Yermo panel */}
              <div className={`border-2 ${t.border} ${t.panelBg} p-4 rounded-lg flex flex-col justify-between`}>
                <div>
                  <h3 className="font-bold mb-2 flex items-center gap-2 border-b border-current pb-1 text-sm">
                    <Radio className="w-4 h-4 animate-spin" /> RADIO YERMO FM 104.5
                  </h3>
                  <div className="space-y-2 text-xs opacity-90 my-3">
                    <div className="p-2 border border-dashed border-current bg-black/50">
                      <div className="text-[10px] opacity-70">REPRODUCIENDO AHORA:</div>
                      <div className="font-bold">"El vals de la miga atómica" - The Ink Spots</div>
                    </div>
                    <p className="opacity-80">Transmisión oficial de la resistencia gastronómica de Buenos Aires post-cataclismo.</p>
                  </div>
                </div>

                <div className="p-2 border border-current bg-black/60 text-[11px]">
                  <div className="text-[10px] opacity-70 mb-1">NOTICIERO DEL YERMO:</div>
                  <p className="animate-pulse">"Se reportan caravanas hambrientas en la ruta 7 exigiendo sándwiches triples de roquefort..."</p>
                </div>
              </div>

              {/* RobCo AI Chat Assistant */}
              <div className={`sm:col-span-2 border-2 ${t.border} ${t.panelBg} p-4 rounded-lg flex flex-col h-[450px]`}>
                <h3 className="font-bold mb-2 flex items-center gap-2 border-b border-current pb-1 text-sm">
                  <Cpu className="w-4 h-4 animate-pulse" /> CONSULTA TÁCTICA CON ASISTENTE ROBCO AI
                </h3>

                {/* Messages scroll area */}
                <div className="flex-1 overflow-y-auto space-y-3 p-2 my-2 bg-black/40 border border-dashed border-current text-xs">
                  {chatMessages.map((msg, index) => (
                    <div key={index} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                      <div className="text-[10px] opacity-60 mb-0.5">
                        {msg.sender === 'user' ? 'MORADOR' : 'ROBCO AI (VAULT-TEC)'}
                      </div>
                      <div className={`p-2.5 max-w-[85%] border ${msg.sender === 'user' ? 'border-current bg-white/10' : 'border-dashed border-current bg-black/60'}`}>
                        {msg.text}
                      </div>
                    </div>
                  ))}
                  {isAiLoading && (
                    <div className="text-xs opacity-70 animate-pulse">[ROBCO AI CONSULTANDO NÚCLEO DE IA...]</div>
                  )}
                </div>

                {/* Input box */}
                <form onSubmit={handleAiSend} className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="Consulta estrategia, precios o recetas a RobCo AI..." 
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    className={`flex-1 bg-black ${t.border} border p-2 text-xs outline-none placeholder:opacity-40`}
                  />
                  <button 
                    type="submit" 
                    disabled={isAiLoading}
                    className={`px-4 py-2 font-bold text-xs ${t.accent} transition flex items-center gap-1 cursor-pointer`}
                  >
                    <Send className="w-3.5 h-3.5" /> ENVIAR
                  </button>
                </form>
              </div>

            </div>
          </div>
        )}

        {/* ALL TRANSACTIONS MODAL */}
      {showAllTransactionsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 font-mono">
          <div className={`w-full max-w-2xl max-h-[85vh] flex flex-col border-2 ${t.border} ${t.panelBg} p-5 rounded-lg shadow-2xl`}>
            <div className="flex justify-between items-center mb-3 border-b border-current pb-2">
              <h3 className="text-base font-bold flex items-center gap-2">
                <FileText className="w-5 h-5" /> HISTORIAL COMPLETO DE OPERACIONES CARGADAS
              </h3>
              <button 
                onClick={() => setShowAllTransactionsModal(false)}
                className="text-xs px-2.5 py-1 border border-red-500 text-red-400 hover:bg-red-950 transition cursor-pointer"
              >
                CERRAR
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-2 text-xs">
              {state.transactions.length === 0 ? (
                <div className="text-center opacity-60 py-8">No hay operaciones registradas aún.</div>
              ) : (
                state.transactions.map(tx => (
                  <div key={tx.id} className="p-2.5 border border-dashed border-current bg-black/50 flex justify-between items-center gap-2">
                    <div>
                      <div className="opacity-60 text-[10px]">{tx.date} | [{tx.category.toUpperCase()}]</div>
                      <div className="font-bold">{tx.description}</div>
                      <div className={`font-bold text-xs mt-0.5 ${tx.amountChapas >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {tx.amountChapas >= 0 ? '+' : ''}{tx.amountChapas} Chapas (${(tx.amountChapas * 1000).toLocaleString()} ARS)
                      </div>
                    </div>
                    <button
                      onClick={() => setTransactionToDelete(tx)}
                      className="px-2.5 py-1 border border-red-500 text-red-400 hover:bg-red-950 transition text-xs font-bold cursor-pointer shrink-0"
                      title="Borrar operación"
                    >
                      [X]
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-dashed border-current text-xs text-center opacity-80">
              Total de operaciones registradas: {state.transactions.length}
            </div>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE MODAL */}
      {transactionToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 font-mono">
          <div className={`w-full max-w-sm border-2 border-red-500 ${t.panelBg} p-5 rounded-lg shadow-2xl`}>
            <h3 className="text-base font-bold mb-2 text-red-400">[ALERTA DE SISTEMA] ¿BORRAR REGISTRO?</h3>
            <p className="text-xs mb-4 opacity-90 leading-relaxed">
              ¿Realmente deseas borrar esta operación?<br/><br/>
              <b>"{transactionToDelete.description}"</b><br/>
              Monto: {transactionToDelete.amountChapas} Chapas (${(transactionToDelete.amountChapas * 1000).toLocaleString()} ARS)
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => confirmDeleteTransaction(transactionToDelete)}
                className="flex-1 py-2 text-xs font-bold bg-red-600 text-white hover:bg-red-700 transition cursor-pointer"
              >
                SÍ, BORRAR
              </button>
              <button
                onClick={() => setTransactionToDelete(null)}
                className={`flex-1 py-2 text-xs font-bold border ${t.border} hover:bg-white/10 transition cursor-pointer`}
              >
                CANCELAR
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RESTART CONFIRMATION MODAL */}
      {showRestartModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 font-mono">
          <div className={`w-full max-w-sm border-2 border-red-500 ${t.panelBg} p-5 rounded-lg shadow-2xl`}>
            <h3 className="text-base font-bold mb-2 text-red-400">[ALERTA] REINICIO DE TERMINAL</h3>
            <p className="text-xs mb-3 opacity-90 leading-relaxed">
              Estás a punto de borrar todos los datos, progreso y transacciones de la partida. Para confirmar, ingresa el código de seguridad: <b>Fallout</b>
            </p>
            <input 
              type="text"
              placeholder="Ingresa código (Fallout)"
              value={restartCodeInput}
              onChange={e => { setRestartCodeInput(e.target.value); setRestartError(false); }}
              className="w-full bg-black border border-red-500 p-2 text-xs mb-2 text-white outline-none"
            />
            {restartError && (
              <div className="text-[11px] text-red-400 mb-2 font-bold">¡Código incorrecto! Debe ser "Fallout".</div>
            )}
            <div className="flex gap-2 mt-2">
              <button
                onClick={() => {
                  if (restartCodeInput.trim() === 'Fallout') {
                    localStorage.removeItem('pipboy_robco_save_v1');
                    window.location.reload();
                  } else {
                    setRestartError(true);
                  }
                }}
                className="flex-1 py-2 text-xs font-bold bg-red-600 text-white hover:bg-red-700 transition cursor-pointer"
              >
                CONFIRMAR REINICIO
              </button>
              <button
                onClick={() => { setShowRestartModal(false); setRestartCodeInput(''); setRestartError(false); }}
                className={`flex-1 py-2 text-xs font-bold border ${t.border} hover:bg-white/10 transition cursor-pointer`}
              >
                CANCELAR
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD PERK MODAL */}
      {showAddPerkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 font-mono">
          <div className={`w-full max-w-md border-2 ${t.border} ${t.panelBg} p-5 rounded-lg shadow-2xl`}>
            <h3 className="text-base font-bold mb-3 flex items-center gap-2 border-b border-current pb-1">
              <Sparkles className="w-5 h-5" /> AÑADIR NUEVA HABILIDAD / PERK
            </h3>
            <form onSubmit={handleAddPerk} className="space-y-3 text-xs">
              <div>
                <label className="block opacity-75 mb-1">Nombre de la Habilidad / Perk:</label>
                <input 
                  type="text"
                  placeholder="Ej: Negociador Maestro"
                  value={newPerkName}
                  onChange={e => setNewPerkName(e.target.value)}
                  className={`w-full bg-black ${t.border} border p-2 outline-none`}
                />
              </div>
              <div>
                <label className="block opacity-75 mb-1">Descripción de la ventaja:</label>
                <textarea 
                  placeholder="Ej: +15% de margen en ventas especiales..."
                  value={newPerkDesc}
                  onChange={e => setNewPerkDesc(e.target.value)}
                  rows={3}
                  className={`w-full bg-black ${t.border} border p-2 outline-none resize-none`}
                />
              </div>
              <div>
                <label className="block opacity-75 mb-1">Requisito en Chapas (Ganancia Neta):</label>
                <input 
                  type="number"
                  placeholder="500"
                  value={newPerkReq}
                  onChange={e => setNewPerkReq(e.target.value)}
                  className={`w-full bg-black ${t.border} border p-2 outline-none`}
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className={`flex-1 py-2 font-bold ${t.accent} transition cursor-pointer`}
                >
                  GUARDAR HABILIDAD
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddPerkModal(false)}
                  className={`flex-1 py-2 font-bold border ${t.border} hover:bg-white/10 transition cursor-pointer`}
                >
                  CANCELAR
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE PERK MODAL */}
      {perkToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 font-mono">
          <div className={`w-full max-w-sm border-2 border-red-500 ${t.panelBg} p-5 rounded-lg shadow-2xl`}>
            <h3 className="text-base font-bold mb-2 text-red-400">[ALERTA] ¿ELIMINAR HABILIDAD?</h3>
            <p className="text-xs mb-4 opacity-90 leading-relaxed">
              ¿Estás seguro de eliminar la ventaja táctica?<br/><br/>
              <b>"{perkToDelete.name}"</b>
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => confirmDeletePerk(perkToDelete)}
                className="flex-1 py-2 text-xs font-bold bg-red-600 text-white hover:bg-red-700 transition cursor-pointer"
              >
                SÍ, ELIMINAR
              </button>
              <button
                onClick={() => setPerkToDelete(null)}
                className={`flex-1 py-2 text-xs font-bold border ${t.border} hover:bg-white/10 transition cursor-pointer`}
              >
                CANCELAR
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RECIPE / PRODUCT MODAL */}
      {showRecipeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 font-mono">
          <div className={`w-full max-w-md border-2 ${t.border} ${t.panelBg} p-5 rounded-lg shadow-2xl`}>
            <h3 className="text-base font-bold mb-3 flex items-center gap-2 border-b border-current pb-1">
              <Package className="w-5 h-5" /> {editingRecipe ? 'EDITAR PRODUCTO / RECETA' : 'NUEVO PRODUCTO / RECETA'}
            </h3>
            <form onSubmit={handleSaveRecipe} className="space-y-3 text-xs">
              <div>
                <label className="block opacity-75 mb-1">Nombre del Producto:</label>
                <input 
                  type="text"
                  placeholder="Ej: Miga Especial de Bondiola"
                  value={recipeNameInput}
                  onChange={e => setRecipeNameInput(e.target.value)}
                  className={`w-full bg-black ${t.border} border p-2 outline-none`}
                />
              </div>
              <div>
                <label className="block opacity-75 mb-1">Categoría:</label>
                <select 
                  value={recipeCategoryInput}
                  onChange={e => setRecipeCategoryInput(e.target.value as any)}
                  className={`w-full bg-black ${t.border} border p-2 outline-none cursor-pointer`}
                >
                  <option value="miga">Sándwich de Miga</option>
                  <option value="especial">Especial / Premium</option>
                  <option value="panaderia">Panadería (Pebetes/Chips)</option>
                  <option value="catering">Catering / Mayorista</option>
                </select>
              </div>
              <div>
                <label className="block opacity-75 mb-1">Nivel requerido en el Yermo:</label>
                <input 
                  type="number"
                  placeholder="1"
                  value={recipeReqLevelInput}
                  onChange={e => setRecipeReqLevelInput(e.target.value)}
                  className={`w-full bg-black ${t.border} border p-2 outline-none`}
                />
              </div>
              <div>
                <label className="block opacity-75 mb-1">Costo de Insumos (Chapas):</label>
                <input 
                  type="number"
                  placeholder="20"
                  value={recipeCostInput}
                  onChange={e => setRecipeCostInput(e.target.value)}
                  className={`w-full bg-black ${t.border} border p-2 outline-none`}
                />
              </div>
              <div>
                <label className="block opacity-75 mb-1">Precio de Venta (Chapas):</label>
                <input 
                  type="number"
                  placeholder="40"
                  value={recipePriceInput}
                  onChange={e => setRecipePriceInput(e.target.value)}
                  className={`w-full bg-black ${t.border} border p-2 outline-none`}
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className={`flex-1 py-2 font-bold ${t.accent} transition cursor-pointer`}
                >
                  GUARDAR PRODUCTO
                </button>
                <button
                  type="button"
                  onClick={() => setShowRecipeModal(false)}
                  className={`flex-1 py-2 font-bold border ${t.border} hover:bg-white/10 transition cursor-pointer`}
                >
                  CANCELAR
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE RECIPE MODAL */}
      {recipeToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 font-mono">
          <div className={`w-full max-w-sm border-2 border-red-500 ${t.panelBg} p-5 rounded-lg shadow-2xl`}>
            <h3 className="text-base font-bold mb-2 text-red-400">[ALERTA] ¿ELIMINAR PRODUCTO?</h3>
            <p className="text-xs mb-4 opacity-90 leading-relaxed">
              ¿Estás seguro de eliminar este producto del recetario?<br/><br/>
              <b>"{recipeToDelete.name}"</b>
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => confirmDeleteRecipe(recipeToDelete)}
                className="flex-1 py-2 text-xs font-bold bg-red-600 text-white hover:bg-red-700 transition cursor-pointer"
              >
                SÍ, ELIMINAR
              </button>
              <button
                onClick={() => setRecipeToDelete(null)}
                className={`flex-1 py-2 text-xs font-bold border ${t.border} hover:bg-white/10 transition cursor-pointer`}
              >
                CANCELAR
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PROMOTION NOTIFICATION MODAL */}
      {promotionModalData.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 font-mono animate-fadeIn">
          <div className={`w-full max-w-md border-2 ${t.border} ${t.panelBg} ${t.glow} p-6 rounded-lg shadow-2xl text-center space-y-4`}>
            <div className="text-4xl animate-bounce">{promotionModalData.rankIcon}</div>
            <h3 className="text-lg font-bold tracking-wider">¡ASCENSO DE RANGO VAULT-TEC!</h3>
            
            <div className="bg-black/60 border border-current p-4 text-left font-mono text-xs space-y-2 leading-relaxed">
              <div className="animate-pulse">&gt; ACTUALIZANDO CREDENCIALES DE VAULT-TEC...</div>
              <div className="text-emerald-400">&gt; NIVEL ALCANZADO: Nivel {promotionModalData.level}</div>
              <div className="text-amber-400 font-bold">&gt; NUEVO RANGO ASIGNADO: {promotionModalData.rankName} {promotionModalData.rankIcon}</div>
              <div>&gt; NIVEL DE AUTORIZACIÓN ACTUALIZADO.</div>
            </div>

            <button
              onClick={() => { playBeep(); setPromotionModalData(prev => ({ ...prev, show: false })); }}
              className={`w-full py-3 text-xs sm:text-sm font-bold ${t.accent} transition cursor-pointer`}
            >
              [CONTINUAR MISIÓN EN EL YERMO]
            </button>
          </div>
        </div>
      )}

      {/* FOOTER */}
        <footer className="mt-8 text-center text-xs opacity-65 border-t border-dashed border-current pt-4">
          ROBCO INDUSTRIES (TM) - SISTEMA DE GESTIÓN GASTRONÓMICA PARA EL YERMO ARGENTINO. 1 CHAPA = $1,000 ARS.
        </footer>

      </div>
    </div>
  );
}
