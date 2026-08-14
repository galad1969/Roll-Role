/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useDiceRoller } from './hooks/useDiceRoller';
import { DiceType } from './types';
import { Dices, Trash2, Save, RotateCcw, Plus, Minus, History, Bookmark, Settings2, Sun, Moon, Download, Upload } from 'lucide-react';

const DICE_TYPES: { type: DiceType; label: string; shape: string }[] = [
  { type: 'd4', label: 'D4', shape: 'clip-path-triangle' },
  { type: 'd6', label: 'D6', shape: 'rounded-md' },
  { type: 'd8', label: 'D8', shape: 'rotate-45 rounded-sm' },
  { type: 'd10', label: 'D10', shape: 'clip-path-diamond' },
  { type: 'd12', label: 'D12', shape: 'rounded-full' },
  { type: 'd20', label: 'D20', shape: 'clip-path-hexagon' },
  { type: 'd100', label: 'D100', shape: 'rounded-full' },
];

export default function App() {
  const {
    groups,
    activeGroupId,
    setActiveGroupId,
    addGroup,
    removeGroup,
    updateGroup,
    addDie,
    removeDie,
    clearAllGroups,
    rollDice,
    history,
    clearHistory,
    savedPools,
    saveCurrentPool,
    deleteSavedPool,
    loadSavedPool,
    importSavedPools,
    exportSavedPools,
  } = useDiceRoller();

  const [poolNameInput, setPoolNameInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isRolling, setIsRolling] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [expandedOptions, setExpandedOptions] = useState<Set<string>>(new Set());

  const toggleOptions = (groupId: string) => {
    setExpandedOptions(prev => {
      const next = new Set(prev);
      if (next.has(groupId)) next.delete(groupId);
      else next.add(groupId);
      return next;
    });
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        importSavedPools(content);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      document.documentElement.style.colorScheme = 'dark';
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.style.colorScheme = 'light';
    }
  }, [isDarkMode]);

  const isEverythingEmpty = groups.every(g => 
    Object.values(g.pool).reduce((a, b) => (a as number) + (b as number), 0) === 0 && g.modifier === 0
  );

  const handleSavePool = () => {
    if (poolNameInput.trim()) {
      saveCurrentPool(poolNameInput.trim());
      setPoolNameInput('');
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFCF0] dark:bg-slate-950 text-[#4B3B36] dark:text-slate-200 font-sans overflow-x-hidden transition-colors">
      <div className="absolute top-4 right-4 md:top-8 md:right-8 z-50">
        <button 
          onClick={() => setIsDarkMode(!isDarkMode)}
          className="p-3 bg-white/50 dark:bg-slate-800/50 backdrop-blur rounded-full border-2 border-[#4B3B36] dark:border-slate-700 hover:scale-110 transition-transform"
        >
          {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </div>

      {/* HEADER HERO */}
      <header className="pt-16 pb-8 px-6 md:px-12 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b-4 border-[#4B3B36] dark:border-slate-800 pb-8">
          <div>
            <h1 className="text-5xl md:text-7xl font-black tracking-tight text-[#4B3B36] dark:text-slate-100 font-serif leading-none">
              Roll & <br /> Role
            </h1>
            <p className="mt-4 font-mono text-lg md:text-xl font-semibold max-w-md text-[#4B3B36]/80 dark:text-slate-300">
              Générez vos lancers, combinez des actions et sauvegardez vos combos favoris.
            </p>
          </div>
          <div className="hidden md:flex text-[#4B3B36] dark:text-slate-400">
             {/* Decorative sketch-like element */}
             <Dices size={120} strokeWidth={1} />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 md:px-12 py-8 pb-40 lg:pb-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
        
        {/* LEFT COLUMN: BUILDER */}
        <section className="lg:col-span-7 space-y-12">
          
          {/* DICE SELECTOR */}
          <div>
            <h2 className="text-2xl font-bold mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[#4B3B36] dark:text-slate-100">
              <span>1. Ajoutez des dés</span>
              {groups.length > 1 && (
                <span className="text-sm font-normal opacity-80 text-emerald-700 dark:text-emerald-400 font-mono font-bold">
                  Ajout vers: {groups.find(g => g.id === activeGroupId)?.name || '...'}
                </span>
              )}
            </h2>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
              {DICE_TYPES.map(({ type, label }) => (
                <button
                  key={type}
                  onClick={() => addDie(type)}
                  className="flex flex-col items-center justify-center p-6 border-2 border-[#4B3B36] dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-[#4B3B36] dark:text-slate-100 font-bold hover:bg-emerald-600 dark:hover:bg-emerald-600 hover:text-white dark:hover:text-white hover:border-emerald-600 dark:hover:border-emerald-600 shadow-sm transition-all active:scale-95 group relative"
                >
                  <span className="text-xl font-black text-[#4B3B36] dark:text-slate-100 group-hover:text-white dark:group-hover:text-white transition-colors">{label}</span>
                  <div className="absolute top-2 right-2 bg-[#4B3B36] dark:bg-emerald-500 text-white text-xs font-mono px-2 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                    +1
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* CURRENT POOL */}
          <div className={`bg-emerald-600 dark:bg-emerald-900/60 dark:border dark:border-emerald-700/50 p-6 sm:p-8 rounded-3xl shadow-xl ${isRolling ? 'animate-shake' : ''}`}>
            <div className="flex items-center justify-between mb-6 text-white">
               <h2 className="text-2xl font-bold flex items-center justify-between">2. Actions du Tour</h2>
               <div className="flex gap-2">
                 <button onClick={addGroup} className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-1 transition-colors">
                   <Plus size={16} /> Action
                 </button>
                 <button 
                    onClick={clearAllGroups} 
                    className="p-2 hover:bg-white/20 rounded-full transition-colors"
                    title="Vider tout"
                  >
                    <Trash2 size={24} />
                 </button>
               </div>
            </div>
            
            <div className="space-y-4">
              {groups.map((group, index) => {
                const totalDice = Object.values(group.pool).reduce((a, b) => (a as number) + (b as number), 0);
                const isActive = activeGroupId === group.id;

                return (
                  <div 
                    key={group.id} 
                    onClick={() => setActiveGroupId(group.id)}
                    className={`p-5 rounded-2xl border-4 transition-colors cursor-pointer ${
                      isActive 
                        ? 'bg-[#FDFCF0] dark:bg-slate-900 border-[#4B3B36] dark:border-emerald-400 text-[#4B3B36] dark:text-slate-100 shadow-md' 
                        : 'bg-white/15 dark:bg-slate-900/50 border-transparent text-white hover:border-white/50'
                    }`}
                  >
                     <div className="flex justify-between items-center mb-4">
                        <input
                           type="text"
                           value={group.name}
                           onChange={e => updateGroup(group.id, { name: e.target.value })}
                           onClick={(e) => { e.stopPropagation(); setActiveGroupId(group.id); }}
                           className="bg-transparent font-black uppercase text-xl md:text-2xl outline-none placeholder-opacity-50 w-full text-current"
                           placeholder={`Action ${index + 1} (ex: Attaque)`}
                        />
                        {groups.length > 1 && (
                          <button onClick={(e) => { e.stopPropagation(); removeGroup(group.id); }} className="hover:text-red-500 ml-2">
                            <Trash2 size={20}/>
                          </button>
                        )}
                     </div>

                     <div className="font-mono text-lg font-bold flex flex-wrap gap-4 items-center">
                        {totalDice === 0 && group.modifier === 0 ? (
                          <span className="opacity-60 italic text-sm">Vide - Cliquez sur les dés au-dessus</span>
                        ) : (
                          <>
                            {(Object.entries(group.pool) as [DiceType, number][]).map(([die, count]) => {
                              if (count === 0) return null;
                              return (
                                <div key={die} className={`flex items-center gap-2 border-2 px-3 py-1 rounded-lg ${isActive ? 'bg-white dark:bg-slate-800 border-[#4B3B36] dark:border-slate-700 text-[#4B3B36] dark:text-slate-100' : 'bg-white/10 border-white/50 text-white'}`}>
                                  <span>{count} {die.toUpperCase()}</span>
                                  <div className="flex flex-col gap-1 ml-2">
                                    <button onClick={(e) => { e.stopPropagation(); updateGroup(group.id, { pool: { ...group.pool, [die]: group.pool[die] + 1 } }); }} className="hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300"><Plus size={14}/></button>
                                    <button onClick={(e) => { e.stopPropagation(); updateGroup(group.id, { pool: { ...group.pool, [die]: Math.max(0, group.pool[die] - 1) } }); }} className="hover:text-red-500 dark:hover:text-red-400"><Minus size={14}/></button>
                                  </div>
                                </div>
                              );
                            })}
                            
                            {/* MODIFIER */}
                            <div className={`flex items-center gap-2 border-2 px-3 py-1 rounded-lg ${isActive ? 'bg-white dark:bg-slate-800 border-[#4B3B36] dark:border-slate-700 text-[#4B3B36] dark:text-slate-100' : 'bg-white/10 border-white/50 text-white'}`}>
                              <span>Mod: {group.modifier > 0 ? `+${group.modifier}` : group.modifier}</span>
                              <div className="flex flex-col gap-1 ml-2">
                                <button onClick={(e) => { e.stopPropagation(); updateGroup(group.id, { modifier: group.modifier + 1 }); }} className="hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300"><Plus size={14}/></button>
                                <button onClick={(e) => { e.stopPropagation(); updateGroup(group.id, { modifier: group.modifier - 1 }); }} className="hover:text-red-500 dark:hover:text-red-400"><Minus size={14}/></button>
                              </div>
                            </div>
                          </>
                        )}
                     </div>

                     {/* ADVANCED OPTIONS TOGGLE */}
                     <div className="mt-4 border-t border-current/20 pt-3">
                       <button 
                         onClick={(e) => { e.stopPropagation(); toggleOptions(group.id); }}
                         className="flex items-center gap-2 text-sm opacity-90 hover:opacity-100 font-bold transition-opacity"
                       >
                         <Settings2 size={16} />
                         {expandedOptions.has(group.id) ? 'Masquer les règles' : 'Règles spécifiques & Paliers'}
                       </button>
                     </div>

                     {/* ADVANCED OPTIONS CONTENT */}
                     {expandedOptions.has(group.id) && (
                       <div className="mt-4 space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
                         {/* MODE SELECTOR */}
                         <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 text-xs sm:text-sm font-bold font-mono">
                            <div className="flex flex-wrap items-center gap-2">
                              {[
                                { value: 'sum', label: 'Somme' },
                                { value: 'keep_highest', label: 'Avantage (Max)' },
                                { value: 'keep_lowest', label: 'Désavantage (Min)' },
                                { value: 'drop_lowest', label: 'Sans le + bas' },
                                { value: 'count_successes', label: 'Réussites' },
                              ].map(m => {
                                const isSelected = group.mode === m.value;
                                return (
                                  <button
                                    key={m.value}
                                    onClick={(e) => { e.stopPropagation(); updateGroup(group.id, { mode: m.value as any }); }}
                                    className={`px-3 py-1.5 rounded-lg border-2 font-bold transition-colors ${
                                      isSelected 
                                      ? (isActive ? 'bg-emerald-600 dark:bg-emerald-500 text-white border-emerald-600 dark:border-emerald-500' : 'bg-white dark:bg-emerald-500 text-emerald-800 dark:text-white border-white dark:border-emerald-500') 
                                      : (isActive ? 'bg-white dark:bg-slate-800 text-[#4B3B36] dark:text-slate-200 border-[#4B3B36] dark:border-slate-600 hover:bg-black/5 dark:hover:bg-slate-700' : 'bg-transparent text-white border-white/50 hover:bg-white/10')
                                    }`}
                                  >
                                    {m.label}
                                  </button>
                                );
                              })}
                              
                              {group.mode === 'count_successes' && (
                                <div className={`flex items-center gap-2 border-2 px-3 py-1.5 rounded-lg font-bold ${isActive ? 'bg-white dark:bg-slate-800 border-[#4B3B36] dark:border-slate-600 text-[#4B3B36] dark:text-slate-100' : 'bg-white/10 border-white/50 text-white'}`}>
                                  <span>Seuil (≥ {group.target ?? 6})</span>
                                  <div className="flex flex-col gap-1 ml-2">
                                    <button onClick={(e) => { e.stopPropagation(); updateGroup(group.id, { target: (group.target ?? 6) + 1 }); }} className="hover:text-emerald-700 dark:text-emerald-400"><Plus size={14}/></button>
                                    <button onClick={(e) => { e.stopPropagation(); updateGroup(group.id, { target: Math.max(1, (group.target ?? 6) - 1) }); }} className="hover:text-red-500 dark:hover:text-red-400"><Minus size={14}/></button>
                                  </div>
                                </div>
                              )}
                            </div>
                         </div>

                         {/* EXTRA OPTIONS */}
                         <div className="flex flex-wrap items-center gap-6 text-xs sm:text-sm font-bold font-mono">
                            <label className="flex items-center gap-2 cursor-pointer group-hover:opacity-100 transition-opacity">
                              <input 
                                type="checkbox" 
                                checked={group.highlightCrit || false}
                                onChange={(e) => updateGroup(group.id, { highlightCrit: e.target.checked })}
                                onClick={e => e.stopPropagation()}
                                className="rounded w-4 h-4 cursor-pointer accent-emerald-600"
                              />
                              <span className="opacity-90">Surligner critiques (max)</span>
                            </label>
                            
                            <div className="flex items-center gap-2">
                              <span className="opacity-90">Paliers de réussite :</span>
                              <select
                                value={group.thresholdSystem || 'none'}
                                onChange={(e) => updateGroup(group.id, { thresholdSystem: e.target.value as any })}
                                onClick={e => e.stopPropagation()}
                                className={`bg-transparent outline-none cursor-pointer border-b-2 font-bold ${isActive ? 'border-[#4B3B36] dark:border-slate-400 text-[#4B3B36] dark:text-slate-100' : 'border-white/50 text-white'} pb-1 appearance-none pr-4`}
                              >
                                <option value="none" className="bg-white text-[#4B3B36] dark:bg-slate-800 dark:text-slate-200">Aucun</option>
                                <option value="custom" className="bg-white text-[#4B3B36] dark:bg-slate-800 dark:text-slate-200">Personnalisé...</option>
                              </select>
                            </div>
                         </div>

                         {/* CUSTOM THRESHOLD UI */}
                         {group.thresholdSystem === 'custom' && (
                           <div className="w-full p-4 bg-black/10 dark:bg-slate-950 rounded-xl space-y-3 text-sm font-mono font-bold border border-black/10 dark:border-slate-700" onClick={e => e.stopPropagation()}>
                             <div className="text-xs opacity-80 mb-2 font-normal italic text-[#4B3B36] dark:text-slate-300">L'évaluation se fait de haut en bas.</div>
                             {(group.customThresholds || []).map((ct, idx) => (
                               <div key={ct.id} className={`flex flex-wrap items-center gap-2 p-2.5 rounded-lg border ${isActive ? 'bg-white dark:bg-slate-800 border-gray-300 dark:border-slate-700 text-[#4B3B36] dark:text-slate-100' : 'bg-white/20 dark:bg-slate-800 border-white/20 dark:border-slate-700 text-white'}`}>
                                 <span className="text-xs opacity-70 w-4 font-bold">{idx + 1}.</span>
                                 <span className="font-bold">Total</span>
                                 <select 
                                   value={ct.operator} 
                                   onChange={e => {
                                     const newCTs = [...(group.customThresholds || [])];
                                     newCTs[idx].operator = e.target.value as any;
                                     updateGroup(group.id, { customThresholds: newCTs });
                                   }}
                                   className="bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-600 text-[#4B3B36] dark:text-slate-100 px-2.5 py-1.5 rounded-md outline-none focus:ring-2 focus:ring-emerald-500 font-bold"
                                 >
                                   <option value="<=" className="bg-white text-[#4B3B36] dark:bg-slate-800 dark:text-slate-200">≤</option>
                                   <option value="<" className="bg-white text-[#4B3B36] dark:bg-slate-800 dark:text-slate-200">&lt;</option>
                                   <option value="=" className="bg-white text-[#4B3B36] dark:bg-slate-800 dark:text-slate-200">=</option>
                                   <option value=">=" className="bg-white text-[#4B3B36] dark:bg-slate-800 dark:text-slate-200">≥</option>
                                   <option value=">" className="bg-white text-[#4B3B36] dark:bg-slate-800 dark:text-slate-200">&gt;</option>
                                   <option value="between" className="bg-white text-[#4B3B36] dark:bg-slate-800 dark:text-slate-200">Entre</option>
                                 </select>
                                 <input 
                                   type="number" 
                                   value={ct.value} 
                                   onChange={e => {
                                     const newCTs = [...(group.customThresholds || [])];
                                     newCTs[idx].value = parseInt(e.target.value) || 0;
                                     updateGroup(group.id, { customThresholds: newCTs });
                                   }}
                                   className="w-16 bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-600 text-[#4B3B36] dark:text-slate-100 px-2.5 py-1.5 rounded-md outline-none text-center font-bold focus:ring-2 focus:ring-emerald-500"
                                 />
                                 {ct.operator === 'between' && (
                                   <>
                                     <span className="opacity-80 font-bold">et</span>
                                     <input 
                                       type="number" 
                                       value={ct.valueMax ?? 0} 
                                       onChange={e => {
                                         const newCTs = [...(group.customThresholds || [])];
                                         newCTs[idx].valueMax = parseInt(e.target.value) || 0;
                                         updateGroup(group.id, { customThresholds: newCTs });
                                       }}
                                       className="w-16 bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-600 text-[#4B3B36] dark:text-slate-100 px-2.5 py-1.5 rounded-md outline-none text-center font-bold focus:ring-2 focus:ring-emerald-500"
                                     />
                                   </>
                                 )}
                                 <span className="opacity-80 font-bold">→</span>
                                 <input 
                                   type="text"
                                   placeholder="Label (ex: Succès)"
                                   value={ct.label}
                                   onChange={e => {
                                     const newCTs = [...(group.customThresholds || [])];
                                     newCTs[idx].label = e.target.value;
                                     updateGroup(group.id, { customThresholds: newCTs });
                                   }}
                                   className="flex-1 min-w-[120px] bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-600 text-[#4B3B36] dark:text-slate-100 px-2.5 py-1.5 rounded-md outline-none font-bold placeholder:text-gray-400 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-emerald-500"
                                 />
                                 <select
                                   value={ct.color}
                                   onChange={e => {
                                     const newCTs = [...(group.customThresholds || [])];
                                     newCTs[idx].color = e.target.value as any;
                                     updateGroup(group.id, { customThresholds: newCTs });
                                   }}
                                   className={`bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-600 px-2.5 py-1.5 rounded-md outline-none font-bold focus:ring-2 focus:ring-emerald-500 ${
                                     ct.color === 'red' ? 'text-red-600 dark:text-red-400' :
                                     ct.color === 'green' ? 'text-green-600 dark:text-green-400' :
                                     ct.color === 'yellow' ? 'text-yellow-600 dark:text-yellow-400' :
                                     ct.color === 'blue' ? 'text-blue-600 dark:text-blue-400' :
                                     ct.color === 'purple' ? 'text-purple-600 dark:text-purple-400' :
                                     'text-gray-600 dark:text-gray-300'
                                   }`}
                                 >
                                   <option value="gray" className="bg-white text-[#4B3B36] dark:bg-slate-800 dark:text-slate-200">Gris</option>
                                   <option value="red" className="bg-white text-[#4B3B36] dark:bg-slate-800 dark:text-slate-200">Rouge</option>
                                   <option value="yellow" className="bg-white text-[#4B3B36] dark:bg-slate-800 dark:text-slate-200">Jaune</option>
                                   <option value="green" className="bg-white text-[#4B3B36] dark:bg-slate-800 dark:text-slate-200">Vert</option>
                                   <option value="blue" className="bg-white text-[#4B3B36] dark:bg-slate-800 dark:text-slate-200">Bleu</option>
                                   <option value="purple" className="bg-white text-[#4B3B36] dark:bg-slate-800 dark:text-slate-200">Violet</option>
                                 </select>
                                 <button 
                                   onClick={() => {
                                     const newCTs = [...(group.customThresholds || [])];
                                     newCTs.splice(idx, 1);
                                     updateGroup(group.id, { customThresholds: newCTs });
                                   }}
                                   className="p-2 bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-slate-300 rounded-md hover:bg-red-500 hover:text-white dark:hover:bg-red-500 dark:hover:text-white transition-colors"
                                   title="Supprimer la règle"
                                 >
                                   <Trash2 size={16} />
                                 </button>
                               </div>
                             ))}
                             <button
                               onClick={() => {
                                 const newCTs = [...(group.customThresholds || [])];
                                 newCTs.push({
                                   id: Math.random().toString(36).substring(2, 9),
                                   operator: '<=',
                                   value: 0,
                                   valueMax: 0,
                                   label: 'Nouvelle règle',
                                   color: 'gray'
                                 });
                                 updateGroup(group.id, { customThresholds: newCTs });
                               }}
                               className="mt-2 flex items-center gap-1.5 px-4 py-2 bg-white dark:bg-slate-800 border border-black/10 dark:border-slate-700 hover:bg-gray-100 dark:hover:bg-slate-700 text-[#4B3B36] dark:text-slate-100 font-bold rounded-lg transition-colors shadow-sm"
                             >
                               <Plus size={16} /> Ajouter une condition
                             </button>
                           </div>
                         )}
                       </div>
                     )}
                  </div>
                );
              })}
            </div>

            <div className="fixed bottom-0 left-0 right-0 z-50 p-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t-2 border-gray-200 dark:border-slate-800 shadow-[0_-10px_40px_rgba(0,0,0,0.1)] lg:static lg:bg-transparent lg:border-none lg:shadow-none lg:p-0 lg:mt-8">
              {/* Show mini result on mobile if rolled */}
              <div className="lg:hidden mb-3">
                {history.length > 0 ? (
                  <div className="flex flex-col gap-1">
                    <span className="font-bold text-gray-500 text-[10px] uppercase tracking-widest">Dernier résultat</span>
                    <div className="flex flex-wrap items-center gap-2">
                       {history[0].groups.map((res, idx) => (
                         <div key={idx} className="flex items-center gap-1.5 bg-black/5 dark:bg-white/10 px-2 py-1 rounded-md">
                           <span className="font-bold text-xs uppercase">{res.name}:</span>
                           <span className="font-black text-sm text-emerald-700 dark:text-emerald-500">{res.total}</span>
                           {res.tierLabel && (
                             <span className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded text-white ${res.tierColor === 'text-red-500' || res.tierColor?.includes('red') ? 'bg-red-500' : res.tierColor === 'text-green-500' || res.tierColor?.includes('green') ? 'bg-green-500' : res.tierColor === 'text-yellow-500' || res.tierColor?.includes('yellow') ? 'bg-yellow-500' : res.tierColor === 'text-blue-500' || res.tierColor?.includes('blue') ? 'bg-blue-500' : res.tierColor === 'text-purple-500' || res.tierColor?.includes('purple') ? 'bg-purple-500' : 'bg-gray-500'}`}>
                               {res.tierLabel}
                             </span>
                           )}
                         </div>
                       ))}
                    </div>
                  </div>
                ) : (
                  <div>Prêt à lancer</div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-4 lg:sticky lg:bottom-4 lg:z-20 lg:bg-emerald-600/95 lg:dark:bg-emerald-800/95 lg:backdrop-blur-md lg:p-4 lg:-mx-4 lg:rounded-2xl lg:border-2 lg:border-white/20 lg:shadow-[0_-4px_25px_rgba(0,0,0,0.15)]">
                <button 
                  onClick={() => {
                    setIsRolling(true);
                    if (typeof navigator !== 'undefined' && navigator.vibrate) {
                      navigator.vibrate(200);
                    }
                    setTimeout(() => {
                      rollDice();
                      setIsRolling(false);
                    }, 400);
                  }}
                  disabled={isEverythingEmpty || isRolling}
                  className="flex-1 bg-[#4B3B36] hover:bg-[#342825] text-[#FDFCF0] text-xl font-black uppercase py-4 rounded-xl transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2 shadow-lg"
                >
                  <Dices size={24} />
                  Lancer l'action
                </button>
                
                {!isSaving ? (
                  <button 
                    onClick={() => setIsSaving(true)}
                    disabled={isEverythingEmpty}
                    className="bg-white text-emerald-700 dark:text-emerald-500 px-6 font-black uppercase py-4 rounded-xl hover:bg-opacity-90 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg"
                  >
                    <Save size={20} />
                    Sauvegarder
                  </button>
                ) : (
                  <div className="flex bg-white rounded-xl overflow-hidden p-1 flex-1 sm:flex-none shadow-lg border-2 border-white">
                    <input 
                      type="text" 
                      value={poolNameInput}
                      onChange={e => setPoolNameInput(e.target.value)}
                      placeholder="Nom global (ex: Mon Combo)"
                      className="px-4 py-2 text-[#4B3B36] font-mono font-bold outline-none w-full"
                      autoFocus
                    />
                    <button onClick={handleSavePool} className="bg-emerald-600 text-white px-4 rounded-lg font-bold hover:bg-opacity-90 transition-all active:scale-95">
                      OK
                    </button>
                    <button onClick={() => setIsSaving(false)} className="px-3 text-[#4B3B36] hover:bg-gray-100 rounded-lg ml-1">
                      X
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT COLUMN: HISTORY & SAVED */}
        <section className="lg:col-span-5 flex flex-col gap-12">
          
          {/* HISTORY */}
          <div className="order-1">
             <div className="flex items-center justify-between mb-6 text-[#4B3B36] dark:text-slate-100">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <History size={26} />
                  Historique
                </h2>
                <button onClick={clearHistory} className="text-xs font-mono font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg border border-[#4B3B36]/30 dark:border-slate-700 hover:bg-red-500 hover:text-white dark:hover:bg-red-600 transition-colors flex items-center gap-1.5">
                  <RotateCcw size={14} /> Vider
                </button>
             </div>
             <div id="historique-container" className="bg-[#4B3B36] dark:bg-slate-900 dark:border-2 dark:border-slate-800 text-[#FDFCF0] dark:text-slate-100 rounded-2xl p-6 h-[500px] overflow-y-auto shadow-inner space-y-6">
                {history.length === 0 ? (
                  <p className="font-mono text-gray-400 dark:text-slate-500 italic text-center mt-32">L'historique est vide. Faites rouler des dés !</p>
                ) : (
                  history.map(entry => (
                    <div key={entry.id} className="border-b-2 border-gray-600 dark:border-slate-800 border-dashed pb-6 mb-2 last:border-0">
                       <div className="mb-3 text-gray-400 dark:text-slate-400 text-xs font-mono">
                          {new Date(entry.timestamp).toLocaleTimeString()}
                       </div>
                       
                       <div className="space-y-4">
                         {entry.groups.map((res, i) => (
                            <div key={i} className="bg-white/5 dark:bg-slate-800/60 rounded-xl p-3 border border-white/10 dark:border-slate-700/60">
                               <div className="flex justify-between items-baseline mb-2">
                                  <div className="flex flex-col">
                                    <span className="font-black uppercase tracking-wide text-sm">{res.name}</span>
                                    {res.tierLabel && (
                                      <span className={`text-xs uppercase tracking-widest font-bold mt-1 ${res.tierColor || 'text-white'}`}>
                                        ► {res.tierLabel}
                                      </span>
                                    )}
                                  </div>
                                  <span className="text-2xl font-bold text-emerald-400 dark:text-emerald-400">{res.total}</span>
                               </div>
                               <div className="font-mono text-xs space-y-1">
                                 <div className="flex flex-wrap gap-2 text-gray-300 dark:text-slate-300">
                                   Pool: {(Object.entries(res.pool) as [DiceType, number][])
                                     .filter(([_, count]) => count > 0)
                                     .map(([die, count]) => `${count}${die.toUpperCase()}`)
                                     .join(' + ')
                                   }
                                   {res.modifier !== 0 && ` ${res.modifier > 0 ? '+' : ''}${res.modifier}`}
                                   
                                   {res.mode && res.mode !== 'sum' && (
                                     <span>
                                       [{
                                          res.mode === 'keep_highest' ? 'Avantage' :
                                          res.mode === 'keep_lowest' ? 'Désavantage' :
                                          res.mode === 'drop_lowest' ? 'Sans le min' :
                                          res.mode === 'count_successes' ? `Réussites (≥ ${res.target ?? 6})` : ''
                                       }]
                                     </span>
                                   )}
                                 </div>
                                 <div className="flex flex-wrap gap-2 mt-3">
                                   {res.details.map((d, j) => {
                                      let critClasses = '';
                                      if (res.highlightCrit && d.isKept) {
                                        if (d.isMax) critClasses = 'ring-2 ring-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]';
                                        if (d.isMin) critClasses = 'ring-2 ring-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]';
                                      }
                                      const diceShape = DICE_TYPES.find(dt => dt.type === d.die)?.shape || 'rounded-md';
                                      return (
                                       <span key={j} className={`inline-flex items-center gap-1.5 px-3 py-1.5 font-black transition-all ${
                                         d.isKept 
                                         ? `bg-[#FDFCF0] dark:bg-slate-950 text-[#4B3B36] dark:text-slate-100 shadow-md scale-105 border border-transparent dark:border-slate-700 ${diceShape}` 
                                         : `bg-transparent border-2 border-gray-500 dark:border-slate-700 text-gray-500 dark:text-slate-500 opacity-60 scale-95 ${diceShape}`
                                       } ${critClasses}`}>
                                         <span className="opacity-70 text-[10px] font-mono leading-none pt-0.5">{d.die.toUpperCase()}</span>
                                         <span className={`${d.isKept ? 'text-lg' : 'text-base'} ${d.isKept && !critClasses ? 'text-emerald-700 dark:text-emerald-400 font-black' : ''} ${critClasses && d.isMax ? 'text-green-600 dark:text-green-400' : ''} ${critClasses && d.isMin ? 'text-red-600 dark:text-red-400' : ''} leading-none`}>{d.result}</span>
                                       </span>
                                      );
                                   })}
                                 </div>
                               </div>
                            </div>
                         ))}
                       </div>
                    </div>
                  ))
                )}
             </div>
          </div>

          {/* SAVED POOLS */}
          <div className="order-2">
            <div className="flex items-center justify-between mb-6 text-[#4B3B36] dark:text-slate-100">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Bookmark size={26} />
                Favoris
              </h2>
              <div className="flex items-center gap-2">
                 <button onClick={exportSavedPools} title="Exporter" className="p-2 bg-white border-2 border-[#4B3B36] rounded-xl hover:bg-gray-100 dark:bg-slate-800 dark:border-slate-700 dark:hover:bg-slate-700 text-[#4B3B36] dark:text-slate-100 transition-colors shadow-sm">
                    <Download size={18} />
                 </button>
                 <label title="Importer" className="p-2 bg-white border-2 border-[#4B3B36] rounded-xl hover:bg-gray-100 cursor-pointer dark:bg-slate-800 dark:border-slate-700 dark:hover:bg-slate-700 text-[#4B3B36] dark:text-slate-100 transition-colors shadow-sm">
                    <Upload size={18} />
                    <input type="file" accept=".json" className="hidden" onChange={handleImport} />
                 </label>
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 border-4 border-[#4B3B36] dark:border-slate-700 rounded-2xl p-6 min-h-[200px] shadow-sm max-h-[300px] overflow-y-auto text-[#4B3B36] dark:text-slate-100">
              {savedPools.length === 0 ? (
                <p className="font-mono text-gray-500 dark:text-slate-500 italic text-center mt-10">Aucun lancer favori pour le moment.</p>
              ) : (
                <div className="space-y-4 font-mono font-bold">
                  {savedPools.map(saved => (
                    <div key={saved.id} className="group border-b-2 border-dashed border-gray-200 dark:border-slate-800 pb-3 last:border-0">
                      <div className="flex items-start justify-between">
                        <button 
                          onClick={() => loadSavedPool(saved)}
                          className="flex-1 text-left hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors pr-4"
                        >
                          <div className="text-base text-[#4B3B36] dark:text-slate-100">{saved.name}</div>
                          <div className="text-xs text-gray-600 dark:text-slate-400 mt-1">
                            {saved.groups.map(g => (
                               <span key={g.id} className="block">
                                 • {g.name}: {(Object.entries(g.pool) as [DiceType, number][]).filter(([_,c]) => c>0).map(([d,c])=>`${c}${d}`).join('+')}
                                 {g.modifier !== 0 && (g.modifier > 0 ? `+${g.modifier}` : g.modifier)}
                                 {g.mode !== 'sum' && ` (${g.mode === 'count_successes' ? `Réussites ≥ ${g.target ?? 6}` : g.mode})`}
                               </span>
                            ))}
                          </div>
                        </button>
                        <button onClick={() => deleteSavedPool(saved.id)} className="text-gray-400 hover:text-red-500 dark:text-slate-500 dark:hover:text-red-400 transition-colors p-1" title="Supprimer">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          
        </section>

      </main>
      
      {/* FOOTER */}
      <footer className="mt-12 py-8 pb-40 lg:pb-8 bg-emerald-600 text-white text-center font-mono text-sm font-bold">
         <p>Roll & Role • Outil MJ & Joueurs</p>
         <p className="mt-2 text-[#FDFCF0]/70">Les historiques et favoris sont sauvegardés localement sur votre navigateur.</p>
      </footer>
    </div>
  );
}
