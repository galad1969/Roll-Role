import { useState, useEffect, useCallback } from 'react';
import { DicePool, DiceType, RollHistoryEntry, SavedPool, RollResultDetail, RollMode, RollGroupConfig, RollGroupResult } from '../types';

const createEmptyPool = (): DicePool => ({
  d4: 0, d6: 0, d8: 0, d10: 0, d12: 0, d20: 0, d100: 0,
});

const createDefaultGroup = (name = 'Action principale'): RollGroupConfig => ({
  id: crypto.randomUUID(),
  name,
  pool: createEmptyPool(),
  modifier: 0,
  mode: 'sum',
  target: 6,
  highlightCrit: false,
  thresholdSystem: 'none',
  customThresholds: []
});

export function useDiceRoller() {
  const [groups, setGroups] = useState<RollGroupConfig[]>([createDefaultGroup()]);
  const [activeGroupId, setActiveGroupId] = useState<string>('');
  const [history, setHistory] = useState<RollHistoryEntry[]>([]);
  const [savedPools, setSavedPools] = useState<SavedPool[]>([]);

  useEffect(() => {
    if (groups.length > 0 && !groups.find(g => g.id === activeGroupId)) {
      setActiveGroupId(groups[0].id);
    }
  }, [groups, activeGroupId]);

  // Load from localStorage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('rpg_dice_history');
    const savedPoolsData = localStorage.getItem('rpg_dice_pools');

    if (savedHistory) {
      try {
        const parsed = JSON.parse(savedHistory);
        const migrated = parsed.map((entry: any) => {
          if (entry.groups) return entry;
          return {
            id: entry.id,
            timestamp: entry.timestamp,
            groups: [{
              name: 'Lancer',
              details: entry.details || [],
              modifier: entry.modifier || 0,
              mode: entry.mode || 'sum',
              total: entry.total || 0,
              pool: entry.pool || createEmptyPool()
            }]
          };
        });
        setHistory(migrated);
      } catch (e) {}
    }

    if (savedPoolsData) {
      try {
        const parsed = JSON.parse(savedPoolsData);
        const migrated = parsed.map((p: any) => {
          if (p.groups) return p;
          return {
            id: p.id,
            name: p.name,
            groups: [{
              id: crypto.randomUUID(),
              name: 'Lancer',
              pool: p.pool || createEmptyPool(),
              modifier: p.modifier || 0,
              mode: p.mode || 'sum'
            }]
          };
        });
        setSavedPools(migrated);
      } catch (e) {}
    }
  }, []);

  // Save to localStorage when updated
  useEffect(() => {
    localStorage.setItem('rpg_dice_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('rpg_dice_pools', JSON.stringify(savedPools));
  }, [savedPools]);

  const addGroup = useCallback(() => {
    const newGroup = createDefaultGroup(`Action ${groups.length + 1}`);
    setGroups(prev => [...prev, newGroup]);
    setActiveGroupId(newGroup.id);
  }, [groups.length]);

  const removeGroup = useCallback((id: string) => {
    setGroups(prev => prev.length > 1 ? prev.filter(g => g.id !== id) : prev);
  }, []);

  const updateGroup = useCallback((id: string, updates: Partial<RollGroupConfig>) => {
    setGroups(prev => prev.map(g => g.id === id ? { ...g, ...updates } : g));
  }, []);

  const addDie = useCallback((die: DiceType) => {
    setGroups(prev => prev.map(g => {
        if (g.id === activeGroupId) {
            return { ...g, pool: { ...g.pool, [die]: g.pool[die] + 1 } };
        }
        return g;
    }));
  }, [activeGroupId]);

  const removeDie = useCallback((die: DiceType, targetGroupId?: string) => {
    const targetId = targetGroupId || activeGroupId;
    setGroups(prev => prev.map(g => {
        if (g.id === targetId) {
            return { ...g, pool: { ...g.pool, [die]: Math.max(0, g.pool[die] - 1) } };
        }
        return g;
    }));
  }, [activeGroupId]);

  const clearAllGroups = useCallback(() => {
    const reset = createDefaultGroup('Action principale');
    setGroups([reset]);
    setActiveGroupId(reset.id);
  }, []);

  const rollDice = useCallback(() => {
    const groupResults: RollGroupResult[] = [];
    
    groups.forEach(g => {
      let total = g.modifier;
      const details: RollResultDetail[] = [];

      // Roll all dice
      (Object.entries(g.pool) as [DiceType, number][]).forEach(([die, count]) => {
        if (count > 0) {
          const faces = parseInt(die.substring(1), 10);
          for (let i = 0; i < count; i++) {
            const result = Math.floor(Math.random() * faces) + 1;
            details.push({ 
              die, 
              result, 
              isKept: true, 
              isMax: result === faces,
              isMin: result === 1 
            });
          }
        }
      });

      if (details.length === 0 && g.modifier === 0) return; // Skip empty group

      // Apply modes
      if (details.length > 0) {
        if (g.mode === 'sum') {
          details.forEach(d => { total += d.result; });
        } else if (g.mode === 'keep_highest') {
          const max = Math.max(...details.map(d => d.result));
          let found = false;
          details.forEach(d => {
            if (!found && d.result === max) {
              found = true;
              total += d.result;
              d.isKept = true;
            } else {
              d.isKept = false;
            }
          });
        } else if (g.mode === 'keep_lowest') {
          const min = Math.min(...details.map(d => d.result));
          let found = false;
          details.forEach(d => {
            if (!found && d.result === min) {
              found = true;
              total += d.result;
              d.isKept = true;
            } else {
              d.isKept = false;
            }
          });
        } else if (g.mode === 'drop_lowest') {
          const min = Math.min(...details.map(d => d.result));
          let dropped = false;
          details.forEach(d => {
            if (!dropped && d.result === min) {
              dropped = true;
              d.isKept = false;
            } else {
              total += d.result;
              d.isKept = true;
            }
          });
        } else if (g.mode === 'count_successes') {
          const target = g.target ?? 6;
          total = g.modifier;
          details.forEach(d => {
            if (d.result >= target) {
              total += 1;
              d.isKept = true;
            } else {
              d.isKept = false;
            }
          });
        }
      }

      let tierLabel = undefined;
      let tierColor = undefined;
      if (g.thresholdSystem === 'custom' && g.customThresholds) {
        for (const t of g.customThresholds) {
          let match = false;
          if (t.operator === '<=') match = total <= t.value;
          else if (t.operator === '>=') match = total >= t.value;
          else if (t.operator === '=') match = total === t.value;
          else if (t.operator === '<') match = total < t.value;
          else if (t.operator === '>') match = total > t.value;
          else if (t.operator === 'between') match = total >= t.value && total <= (t.valueMax ?? t.value);

          if (match) {
            tierLabel = t.label;
            const colorMap: Record<string, string> = {
              red: 'text-red-600 dark:text-red-400',
              yellow: 'text-yellow-600 dark:text-yellow-400',
              green: 'text-green-600 dark:text-green-400',
              blue: 'text-blue-600 dark:text-blue-400',
              purple: 'text-purple-600 dark:text-purple-400',
              gray: 'text-gray-600 dark:text-gray-400'
            };
            tierColor = colorMap[t.color] || colorMap.gray;
            break;
          }
        }
      }

      groupResults.push({
        name: g.name,
        details,
        modifier: g.modifier,
        mode: g.mode,
        target: g.target,
        highlightCrit: g.highlightCrit,
        thresholdSystem: g.thresholdSystem,
        customThresholds: g.customThresholds,
        tierLabel,
        tierColor,
        total,
        pool: { ...g.pool }
      });
    });

    if (groupResults.length === 0) return;

    const newEntry: RollHistoryEntry = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      groups: groupResults
    };

    setHistory(prev => [newEntry, ...prev].slice(0, 50)); // Keep last 50 rolls
  }, [groups]);

  const saveCurrentPool = useCallback((name: string) => {
    const newPool: SavedPool = {
      id: crypto.randomUUID(),
      name,
      groups: groups.map(g => ({ ...g, id: crypto.randomUUID() })) // give fresh IDs
    };
    setSavedPools(prev => [...prev, newPool]);
  }, [groups]);

  const deleteSavedPool = useCallback((id: string) => {
    setSavedPools(prev => prev.filter(p => p.id !== id));
  }, []);

  const loadSavedPool = useCallback((saved: SavedPool) => {
    const loadedGroups = saved.groups.map(g => ({ ...g, id: crypto.randomUUID() }));
    setGroups(loadedGroups);
    setActiveGroupId(loadedGroups[0]?.id || '');
  }, []);

  const importSavedPools = useCallback((jsonString: string) => {
    try {
      const parsed = JSON.parse(jsonString);
      if (Array.isArray(parsed)) {
        const migrated = parsed.map((p: any) => {
          if (p.groups) return { ...p, id: crypto.randomUUID() }; // Ensure new IDs to avoid collision
          return {
            id: crypto.randomUUID(),
            name: p.name || 'Imported Pool',
            groups: [{
              id: crypto.randomUUID(),
              name: 'Lancer',
              pool: p.pool || createEmptyPool(),
              modifier: p.modifier || 0,
              mode: p.mode || 'sum'
            }]
          };
        });
        setSavedPools(prev => [...prev, ...migrated]);
        return true;
      }
      return false;
    } catch (e) {
      console.error("Failed to parse imported JSON", e);
      return false;
    }
  }, []);

  const exportSavedPools = useCallback(() => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(savedPools));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "dice-favorites.json");
    document.body.appendChild(downloadAnchorNode); // required for firefox
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  }, [savedPools]);

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  return {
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
  };
}
