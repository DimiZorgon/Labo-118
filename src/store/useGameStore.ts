import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import { ATOM_BY_Z, NOBLE_GAS_BY_PERIOD } from '../data/atoms';
import { ACHIEVEMENTS } from '../data/achievements';
import { MISSIONS } from '../data/missions';
import { MOLECULES, MOLECULE_BY_HASH, MOLECULE_BY_ID } from '../data/molecules';
import {
  canAcceptMoreBonds,
  computeCanonicalGraphHash,
  computeDisplayFormula,
  deduceBondOrders,
  parseRawMoleculeGraph,
  saturateWithHydrogens,
} from '../engine/chemistry';
import { solveMoleculeGeometry3D } from '../engine/geometry3d';
import {
  ATOM_DISCOVERY_NA,
  calculatePassiveNaAvailable,
  computeCurrentPeriod,
  computeDailyStreak,
  DAILY_MOLECULE_BONUS_NA,
  evaluateAchievement,
  evaluateMissionProgress,
  getDailyMoleculeForDate,
  getFreeHintRemainingMs,
  getQuizMoleculeForDate,
  getTodayIsoDate,
  HINT_COSTS,
  INITIAL_NA_BALANCE,
  isMoleculeCraftable,
  isQuiz3DAnswerMatch,
  isQuizAnswerCorrect,
  pickHintTargetMolecule,
  QUIZ_3D_REWARD_NA,
} from '../engine/progression';
import type {
  ActiveTool,
  ActiveView,
  DifficultyMode,
  GraphEdge,
  GraphNode,
  HintState,
  MoleculeDefinition,
  UserDiscoveryRecord,
  WorkbenchSnapshot,
} from '../types/chemistry';
import {
  getAchievementText,
  getAtomName,
  setLocale as setI18nLocale,
  t,
  type LocaleCode,
} from '../i18n';
import { normalizePathname, resolveRouteFromPathname } from '../seo/metadata';
import { soundEngine } from '../utils/soundEngine';

const initialUrlRoute =
  typeof window !== 'undefined' ? resolveRouteFromPathname(window.location.pathname) : null;

let nextUid = 1;
function genId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${nextUid++}`;
}

const memoryMap = new Map<string, string>();
const safeStorage: StateStorage = {
  getItem: (name) => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage.getItem(name);
      }
    } catch {
      // Fallback to in-memory storage (private browsing / restricted storage)
    }
    return memoryMap.get(name) ?? null;
  },
  setItem: (name, value) => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(name, value);
        return;
      }
    } catch {
      // Fallback on QuotaExceededError / SecurityError
    }
    memoryMap.set(name, value);
  },
  removeItem: (name) => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(name);
        return;
      }
    } catch {
      // Fallback
    }
    memoryMap.delete(name);
  },
};

export interface DiscoveryEvent {
  molecule: MoleculeDefinition;
  isDailyChallenge: boolean;
  rewardNa: number;
}

export interface NotificationToast {
  id: string;
  title: string;
  body?: string;
  tone: 'info' | 'success' | 'warning' | 'noble';
}

interface GameState {
  // Navigation & onboarding
  activeView: ActiveView;
  hasChosenDifficulty: boolean;
  difficultyMode: DifficultyMode;
  locale: LocaleCode;
  muted: boolean;

  // 3D Workbench state
  nodes: GraphNode[];
  edges: GraphEdge[];
  charge: number;
  history: WorkbenchSnapshot[];
  selectedAtomZ: number;
  activeTool: ActiveTool;
  linkSourceNodeId: string | null;
  cameraResetTrigger: number;
  lastMatchedMoleculeId: string | null;
  currentFormula: string;
  statusBanner: string | null;

  // Player progression
  unlockedAtoms: number[];
  discoveredMolecules: Record<string, UserDiscoveryRecord>;
  claimedMissions: string[];
  unlockedAchievements: string[];
  naBalance: number;
  lastPassiveClaimAt: string;
  lastFreeHintAt: string | null;
  activeHint: HintState | null;
  dailyStreak: number;
  completedDailyDates: string[];
  completedQuizDates: string[];
  quizCompletionsCount: number;
  solvedQuizMoleculeIds: string[];
  quizChallengeDate: string | null;
  quizMoleculeId: string | null;

  // Modals / feedback
  pendingDiscovery: DiscoveryEvent | null;
  toasts: NotificationToast[];

  // Actions — UI & settings
  setActiveView: (view: ActiveView) => void;
  chooseDifficulty: (mode: DifficultyMode) => void;
  setDifficultyMode: (mode: DifficultyMode) => void;
  setLocale: (locale: LocaleCode) => void;
  toggleMute: () => void;
  dismissDiscovery: () => void;
  dismissToast: (id: string) => void;
  pushToast: (toast: Omit<NotificationToast, 'id'>) => void;

  // Actions — 3D Workbench
  setSelectedAtomZ: (z: number) => void;
  setActiveTool: (tool: ActiveTool) => void;
  setLinkSourceNodeId: (id: string | null) => void;
  triggerCameraRecenter: () => void;
  addAtomAtPosition: (
    z: number,
    position: [number, number, number],
    snapToNodeId?: string | null
  ) => boolean;
  bondNodes: (sourceId: string, targetId: string) => boolean;
  beginAtomMove: () => void;
  moveAtomPosition: (nodeId: string, position: [number, number, number]) => void;
  finishAtomMove: (nodeId: string, snapToNodeId?: string | null) => boolean;
  removeAtom: (nodeId: string) => void;
  removeEdge: (edgeId: string) => void;
  setCharge: (delta: number) => void;
  resetCharge: () => void;
  fillHydrogens: () => number;
  undo: () => void;
  clearWorkbench: () => void;
  loadMoleculeInLab: (moleculeId: string) => void;

  // Actions — Progression, Missions, Hints & Economy
  claimMission: (missionId: string) => boolean;
  claimPassiveNa: () => number;
  ensureQuizChallenge: () => string;
  submitQuizAnswer: (answer: string) => boolean;
  submitQuiz3DAnswer: (
    moleculeId: string,
    answer: string
  ) => { correct: boolean; rewardNa: number; alreadySolved: boolean };
  ensureHintTarget: (forceNew?: boolean) => void;
  unlockNextHintTier: (useFree: boolean) => boolean;
  exportSaveData: () => string;
  importSaveData: (rawJson: string) => { ok: boolean; error?: string };
  resetAllProgress: () => void;
}

function evaluateWorkbenchMatch(
  nodes: GraphNode[],
  edges: GraphEdge[],
  charge: number
): { formula: string; matched: MoleculeDefinition | null } {
  if (nodes.length === 0) return { formula: '', matched: null };
  const formula = computeDisplayFormula(nodes, charge);
  const hash = computeCanonicalGraphHash(nodes, edges, charge);
  const matched = MOLECULE_BY_HASH.get(hash) ?? null;
  return { formula: matched ? matched.formula : formula, matched };
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => {
      const checkAchievementsAndMissions = () => {
        const state = get();
        const unlockedSet = new Set(state.unlockedAtoms);
        const discoveredSet = new Set(Object.keys(state.discoveredMolecules));
        const currentPeriod = computeCurrentPeriod(unlockedSet);
        const snapshot = {
          unlockedAtoms: unlockedSet,
          discoveredMolecules: discoveredSet,
          currentPeriod,
          dailyCompletionsCount: state.completedDailyDates.length,
          quizCompletionsCount: Math.max(
            state.quizCompletionsCount,
            state.completedQuizDates.length
          ),
        };

        const newlyUnlockedAch: string[] = [];
        let bonusNa = 0;

        for (const ach of ACHIEVEMENTS) {
          if (state.unlockedAchievements.includes(ach.id)) continue;
          if (evaluateAchievement(ach, snapshot, MOLECULES)) {
            newlyUnlockedAch.push(ach.id);
            bonusNa += ach.reward_na;
          }
        }

        if (newlyUnlockedAch.length > 0) {
          set((s) => ({
            unlockedAchievements: [...s.unlockedAchievements, ...newlyUnlockedAch],
            naBalance: s.naBalance + bonusNa,
          }));
          for (const id of newlyUnlockedAch) {
            const def = ACHIEVEMENTS.find((a) => a.id === id);
            if (def) {
              const achText = getAchievementText(def, state.locale);
              get().pushToast({
                title: t('toasts.achievementUnlocked', { title: achText.title }, state.locale),
                body: `+${def.reward_na} Nₐ`,
                tone: def.is_noble_badge ? 'noble' : 'success',
              });
            }
          }
        }
      };

      const applyGraphUpdate = (
        nextNodesRaw: GraphNode[],
        nextEdgesRaw: GraphEdge[],
        nextCharge: number,
        recordHistory = true,
        relaxGeometry = true
      ) => {
        const prev = get();
        const history = recordHistory
          ? [...prev.history.slice(-24), { nodes: prev.nodes, edges: prev.edges, charge: prev.charge }]
          : prev.history;

        const deducedEdges = deduceBondOrders(nextNodesRaw, nextEdgesRaw, nextCharge);
        const relaxedNodes = relaxGeometry
          ? solveMoleculeGeometry3D(nextNodesRaw, deducedEdges, nextCharge, 90)
          : nextNodesRaw;

        const { formula, matched } = evaluateWorkbenchMatch(relaxedNodes, deducedEdges, nextCharge);

        // Check new discovery & Daily Molecule completion
        let pendingDiscovery = prev.pendingDiscovery;
        let nextDiscovered = prev.discoveredMolecules;
        let nextNa = prev.naBalance;
        let nextDailyDates = prev.completedDailyDates;
        let nextStreak = prev.dailyStreak;
        let nextActiveHint = prev.activeHint;

        if (matched) {
          const isNew = !prev.discoveredMolecules[matched.id];
          const currentPeriod = computeCurrentPeriod(new Set(prev.unlockedAtoms));
          const today = getTodayIsoDate();
          const dailyMol = getDailyMoleculeForDate(today, MOLECULES);
          const isDailyHit =
            currentPeriod >= 3 &&
            dailyMol.id === matched.id &&
            !prev.completedDailyDates.includes(today);

          if (isNew || isDailyHit) {
            const rewardNa = (isNew ? matched.reward_na : 0) + (isDailyHit ? DAILY_MOLECULE_BONUS_NA : 0);
            nextNa += rewardNa;

            if (isNew) {
              nextDiscovered = {
                ...prev.discoveredMolecules,
                [matched.id]: {
                  moleculeId: matched.id,
                  discoveredAt: new Date().toISOString(),
                  discoveredVia: isDailyHit ? 'daily' : 'sandbox',
                },
              };
            }
            if (isDailyHit) {
              nextDailyDates = [...prev.completedDailyDates, today];
              nextStreak = computeDailyStreak(nextDailyDates, today);
            }
            if (prev.activeHint?.targetMoleculeId === matched.id) {
              nextActiveHint = null;
            }

            pendingDiscovery = {
              molecule: matched,
              isDailyChallenge: isDailyHit,
              rewardNa,
            };
            soundEngine.playMoleculeDiscovered();
          }
        }

        set({
          nodes: relaxedNodes,
          edges: deducedEdges,
          charge: nextCharge,
          history,
          lastMatchedMoleculeId: matched?.id ?? null,
          currentFormula: formula,
          discoveredMolecules: nextDiscovered,
          naBalance: nextNa,
          completedDailyDates: nextDailyDates,
          dailyStreak: nextStreak,
          pendingDiscovery,
          activeHint: nextActiveHint,
          statusBanner: null,
        });

        if (pendingDiscovery && pendingDiscovery !== prev.pendingDiscovery) {
          checkAchievementsAndMissions();
        }
      };

      return {
        activeView: initialUrlRoute?.view ?? 'lab',
        hasChosenDifficulty: false,
        difficultyMode: 'simplified',
        locale: initialUrlRoute?.locale ?? 'fr',
        muted: false,

        nodes: [],
        edges: [],
        charge: 0,
        history: [],
        selectedAtomZ: 1,
        activeTool: 'place',
        linkSourceNodeId: null,
        cameraResetTrigger: 0,
        lastMatchedMoleculeId: null,
        currentFormula: '',
        statusBanner: null,

        unlockedAtoms: [1], // Départ : Hydrogène (H) uniquement !
        discoveredMolecules: {},
        claimedMissions: [],
        unlockedAchievements: [],
        naBalance: INITIAL_NA_BALANCE,
        lastPassiveClaimAt: new Date().toISOString(),
        lastFreeHintAt: null,
        activeHint: null,
        dailyStreak: 0,
        completedDailyDates: [],
        completedQuizDates: [],
        quizCompletionsCount: 0,
        solvedQuizMoleculeIds: [],
        quizChallengeDate: null,
        quizMoleculeId: null,

        pendingDiscovery: null,
        toasts: [],

        setActiveView: (view) => {
          soundEngine.playButtonClick();
          set({ activeView: view, linkSourceNodeId: null });
        },

        chooseDifficulty: (mode) => {
          soundEngine.playButtonClick();
          set({ difficultyMode: mode, hasChosenDifficulty: true });
        },

        setDifficultyMode: (mode) => {
          soundEngine.playButtonClick();
          const locale = get().locale;
          set({ difficultyMode: mode });
          get().pushToast({
            title:
              mode === 'strict'
                ? t('toasts.strictEnabled', undefined, locale)
                : t('toasts.simplifiedEnabled', undefined, locale),
            tone: 'info',
          });
        },

        setLocale: (locale) => {
          soundEngine.playButtonClick();
          setI18nLocale(locale);
          set({ locale });
        },

        toggleMute: () => {
          const next = !get().muted;
          soundEngine.setMuted(next);
          set({ muted: next });
          if (!next) soundEngine.playButtonClick();
        },

        dismissDiscovery: () => {
          soundEngine.playButtonClick();
          set({ pendingDiscovery: null });
        },

        dismissToast: (id) => {
          set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
        },

        pushToast: (toast) => {
          const id = genId('toast');
          set((s) => ({ toasts: [...s.toasts.slice(-3), { ...toast, id }] }));
          if (typeof window !== 'undefined') {
            window.setTimeout(() => {
              set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
            }, 4600);
          }
        },

        setSelectedAtomZ: (z) => {
          soundEngine.playButtonClick();
          set({ selectedAtomZ: z, activeTool: 'place', linkSourceNodeId: null });
        },

        setActiveTool: (tool) => {
          soundEngine.playButtonClick();
          set({ activeTool: tool, linkSourceNodeId: null });
        },

        setLinkSourceNodeId: (id) => {
          set({ linkSourceNodeId: id });
        },

        triggerCameraRecenter: () => {
          soundEngine.playButtonClick();
          set((s) => ({ cameraResetTrigger: s.cameraResetTrigger + 1 }));
        },

        addAtomAtPosition: (z, position, snapToNodeId = null) => {
          const state = get();
          if (!state.unlockedAtoms.includes(z)) return false;
          const atom = ATOM_BY_Z.get(z);
          if (!atom) return false;

          if (atom.is_noble_gas && snapToNodeId) {
            soundEngine.playSoftReject();
            set({
              statusBanner: t(
                'lab.status.nobleGasInert',
                { name: getAtomName(atom, state.locale), symbol: atom.symbol },
                state.locale
              ),
            });
            return false;
          }

          // Check target valence if snapping to an existing node
          if (snapToNodeId) {
            const targetOk = canAcceptMoreBonds(
              snapToNodeId,
              state.nodes,
              state.edges,
              state.difficultyMode,
              state.charge
            );
            if (!targetOk) {
              const targetNode = state.nodes.find((n) => n.id === snapToNodeId);
              soundEngine.playSoftReject();
              set({
                statusBanner: t(
                  'lab.status.valenceBlocked',
                  { symbol: targetNode?.symbol ?? '?' },
                  state.locale
                ),
              });
              return false;
            }
          }

          const newNode: GraphNode = {
            id: genId('atom'),
            atomicNumber: z,
            symbol: atom.symbol,
            position,
          };

          const nextNodes = [...state.nodes, newNode];
          const nextEdges = snapToNodeId
            ? [
                ...state.edges,
                {
                  id: genId('edge'),
                  source: snapToNodeId,
                  target: newNode.id,
                  order: 1 as const,
                },
              ]
            : state.edges;

          if (snapToNodeId) soundEngine.playBondSnap();
          else soundEngine.playAtomPop();

          applyGraphUpdate(nextNodes, nextEdges, state.charge, true, true);
          return true;
        },

        bondNodes: (sourceId, targetId) => {
          const state = get();
          if (sourceId === targetId) return false;
          const alreadyExists = state.edges.some(
            (e) =>
              (e.source === sourceId && e.target === targetId) ||
              (e.source === targetId && e.target === sourceId)
          );
          if (alreadyExists) {
            set({
              linkSourceNodeId: null,
              statusBanner: t('lab.status.alreadyBonded', undefined, state.locale),
            });
            return false;
          }

          const okA = canAcceptMoreBonds(
            sourceId,
            state.nodes,
            state.edges,
            state.difficultyMode,
            state.charge
          );
          const okB = canAcceptMoreBonds(
            targetId,
            state.nodes,
            state.edges,
            state.difficultyMode,
            state.charge
          );

          if (!okA || !okB) {
            const blockedNode = state.nodes.find((n) => n.id === (!okA ? sourceId : targetId));
            soundEngine.playSoftReject();
            set({
              linkSourceNodeId: null,
              statusBanner: t(
                'lab.status.valenceBlocked',
                { symbol: blockedNode?.symbol ?? '?' },
                state.locale
              ),
            });
            return false;
          }

          soundEngine.playBondSnap();
          const nextEdges: GraphEdge[] = [
            ...state.edges,
            { id: genId('edge'), source: sourceId, target: targetId, order: 1 },
          ];
          set({ linkSourceNodeId: null });
          applyGraphUpdate(state.nodes, nextEdges, state.charge, true, true);
          return true;
        },

        beginAtomMove: () => {
          const prev = get();
          set({
            history: [
              ...prev.history.slice(-24),
              { nodes: prev.nodes, edges: prev.edges, charge: prev.charge },
            ],
          });
        },

        moveAtomPosition: (nodeId, position) => {
          set((s) => ({
            nodes: s.nodes.map((n) => (n.id === nodeId ? { ...n, position } : n)),
          }));
        },

        finishAtomMove: (nodeId, snapToNodeId = null) => {
          const state = get();
          if (!snapToNodeId || snapToNodeId === nodeId) {
            return false;
          }
          const alreadyExists = state.edges.some(
            (e) =>
              (e.source === nodeId && e.target === snapToNodeId) ||
              (e.source === snapToNodeId && e.target === nodeId)
          );
          if (alreadyExists) return false;

          const okA = canAcceptMoreBonds(
            nodeId,
            state.nodes,
            state.edges,
            state.difficultyMode,
            state.charge
          );
          const okB = canAcceptMoreBonds(
            snapToNodeId,
            state.nodes,
            state.edges,
            state.difficultyMode,
            state.charge
          );
          if (!okA || !okB) {
            const blockedNode = state.nodes.find((n) => n.id === (!okA ? nodeId : snapToNodeId));
            soundEngine.playSoftReject();
            set({
              statusBanner: t(
                'lab.status.valenceBlocked',
                { symbol: blockedNode?.symbol ?? '?' },
                state.locale
              ),
            });
            return false;
          }

          soundEngine.playBondSnap();
          const nextEdges: GraphEdge[] = [
            ...state.edges,
            { id: genId('edge'), source: nodeId, target: snapToNodeId, order: 1 },
          ];
          // History snapshot was already pushed in beginAtomMove()
          applyGraphUpdate(state.nodes, nextEdges, state.charge, false, true);
          return true;
        },

        removeAtom: (nodeId) => {
          const state = get();
          const nextNodes = state.nodes.filter((n) => n.id !== nodeId);
          const nextEdges = state.edges.filter((e) => e.source !== nodeId && e.target !== nodeId);
          soundEngine.playTrash();
          set({ linkSourceNodeId: null });
          applyGraphUpdate(nextNodes, nextEdges, nextNodes.length === 0 ? 0 : state.charge, true, true);
        },

        removeEdge: (edgeId) => {
          const state = get();
          const nextEdges = state.edges.filter((e) => e.id !== edgeId);
          soundEngine.playTrash();
          applyGraphUpdate(state.nodes, nextEdges, state.charge, true, true);
        },

        setCharge: (delta) => {
          const state = get();
          const currentPeriod = computeCurrentPeriod(new Set(state.unlockedAtoms));
          if (currentPeriod < 3) {
            soundEngine.playSoftReject();
            get().pushToast({
              title: t('toasts.ionsLockedTitle', undefined, state.locale),
              body: t('toasts.ionsLockedBody', undefined, state.locale),
              tone: 'warning',
            });
            return;
          }
          const nextCharge = Math.max(-4, Math.min(4, state.charge + delta));
          if (nextCharge === state.charge) return;
          soundEngine.playButtonClick();
          applyGraphUpdate(state.nodes, state.edges, nextCharge, true, true);
        },

        resetCharge: () => {
          const state = get();
          if (state.charge === 0) return;
          soundEngine.playButtonClick();
          applyGraphUpdate(state.nodes, state.edges, 0, true, true);
        },

        fillHydrogens: () => {
          const state = get();
          if (state.nodes.length === 0) return 0;
          const res = saturateWithHydrogens(
            state.nodes,
            state.edges,
            state.charge,
            () => genId('h'),
            MOLECULES
          );
          if (res.addedCount === 0) {
            set({ statusBanner: t('lab.status.alreadySaturated', undefined, state.locale) });
            return 0;
          }
          soundEngine.playBondSnap();
          applyGraphUpdate(res.nodes, res.edges, state.charge, true, true);
          if (res.hasMoreHydrogenation && !get().pendingDiscovery) {
            set({
              statusBanner: t(
                'lab.status.moreHydrogenation',
                { count: res.addedCount },
                state.locale
              ),
            });
          }
          return res.addedCount;
        },

        undo: () => {
          const state = get();
          if (state.history.length === 0) return;
          const prevSnap = state.history[state.history.length - 1];
          soundEngine.playButtonClick();
          const { formula, matched } = evaluateWorkbenchMatch(
            prevSnap.nodes,
            prevSnap.edges,
            prevSnap.charge
          );
          set({
            nodes: prevSnap.nodes,
            edges: prevSnap.edges,
            charge: prevSnap.charge,
            history: state.history.slice(0, -1),
            linkSourceNodeId: null,
            currentFormula: formula,
            lastMatchedMoleculeId: matched?.id ?? null,
            statusBanner: null,
          });
        },

        clearWorkbench: () => {
          const state = get();
          if (state.nodes.length === 0 && state.charge === 0) return;
          soundEngine.playTrash();
          set({
            history: [
              ...state.history.slice(-24),
              { nodes: state.nodes, edges: state.edges, charge: state.charge },
            ],
            nodes: [],
            edges: [],
            charge: 0,
            linkSourceNodeId: null,
            currentFormula: '',
            lastMatchedMoleculeId: null,
            statusBanner: null,
          });
        },

        loadMoleculeInLab: (moleculeId) => {
          const mol = MOLECULE_BY_ID.get(moleculeId);
          if (!mol) return;
          const { nodes, edges } = parseRawMoleculeGraph(mol.graph_json, mol.charge);
          const seeded: GraphNode[] = nodes.map((n) => ({
            ...n,
            position: [0, 0, 0],
          }));
          const solved = solveMoleculeGeometry3D(seeded, edges, mol.charge, 110);
          soundEngine.playAtomPop();
          set({
            activeView: 'lab',
            nodes: solved,
            edges,
            charge: mol.charge,
            currentFormula: mol.formula,
            lastMatchedMoleculeId: mol.id,
            linkSourceNodeId: null,
            statusBanner: null,
          });
        },

        claimMission: (missionId) => {
          const state = get();
          if (state.claimedMissions.includes(missionId)) return false;
          const mission = MISSIONS.find((m) => m.id === missionId);
          if (!mission) return false;

          const unlockedSet = new Set(state.unlockedAtoms);
          const currentPeriod = computeCurrentPeriod(unlockedSet);
          if (mission.required_period > currentPeriod) return false;

          const progress = evaluateMissionProgress(
            mission,
            {
              unlockedAtoms: unlockedSet,
              discoveredMolecules: new Set(Object.keys(state.discoveredMolecules)),
              currentPeriod,
              dailyCompletionsCount: state.completedDailyDates.length,
              quizCompletionsCount: Math.max(
                state.quizCompletionsCount,
                state.completedQuizDates.length
              ),
            },
            MOLECULES
          );
          if (!progress.isComplete) return false;

          const isNewAtomUnlocked =
            mission.reward_atomic_number !== null &&
            !state.unlockedAtoms.includes(mission.reward_atomic_number);

          const nextUnlocked = isNewAtomUnlocked
            ? [...state.unlockedAtoms, mission.reward_atomic_number!].sort((a, b) => a - b)
            : state.unlockedAtoms;

          const atomRewardNa = isNewAtomUnlocked ? ATOM_DISCOVERY_NA : 0;
          const totalRewardNa = mission.reward_na + atomRewardNa;

          const nextClaimed = [...state.claimedMissions, missionId];
          const unlockedAtomObj =
            mission.reward_atomic_number !== null
              ? ATOM_BY_Z.get(mission.reward_atomic_number)
              : undefined;

          if (mission.is_period_gate) {
            soundEngine.playNobleBadge();
          } else {
            soundEngine.playMissionComplete();
          }

          set({
            unlockedAtoms: nextUnlocked,
            claimedMissions: nextClaimed,
            naBalance: state.naBalance + totalRewardNa,
          });

          if (mission.is_period_gate && unlockedAtomObj) {
            const unlockedPeriod = Object.entries(NOBLE_GAS_BY_PERIOD).find(
              ([, z]) => z === unlockedAtomObj.atomic_number
            );
            const nextPeriodNum = unlockedPeriod ? Math.min(7, Number(unlockedPeriod[0]) + 1) : 7;
            const atomName = getAtomName(unlockedAtomObj, state.locale);
            get().pushToast({
              title: t('toasts.nobleEarned', { name: atomName }, state.locale),
              body:
                unlockedAtomObj.atomic_number === 118
                  ? t('toasts.tableCompleted', { na: totalRewardNa }, state.locale)
                  : `${t('toasts.periodUnlocked', { period: nextPeriodNum, na: totalRewardNa }, state.locale)}${
                      nextPeriodNum === 3 ? t('toasts.period3Bonus', undefined, state.locale) : ''
                    }`,
              tone: 'noble',
            });
          } else if (unlockedAtomObj) {
            get().pushToast({
              title: t(
                'toasts.elementUnlocked',
                { symbol: unlockedAtomObj.symbol, name: getAtomName(unlockedAtomObj, state.locale) },
                state.locale
              ),
              body: `+${totalRewardNa} Nₐ`,
              tone: 'success',
            });
          }

          checkAchievementsAndMissions();
          return true;
        },

        claimPassiveNa: () => {
          const state = get();
          const available = calculatePassiveNaAvailable(state.lastPassiveClaimAt);
          if (available <= 0) return 0;
          soundEngine.playMissionComplete();
          set({
            naBalance: state.naBalance + available,
            lastPassiveClaimAt: new Date().toISOString(),
          });
          get().pushToast({
            title: t('toasts.passiveClaimed', { amount: available }, state.locale),
            body: t('toasts.passiveBody', undefined, state.locale),
            tone: 'success',
          });
          return available;
        },

        ensureQuizChallenge: () => {
          const state = get();
          const today = getTodayIsoDate();
          if (
            state.quizChallengeDate === today &&
            state.quizMoleculeId &&
            MOLECULE_BY_ID.has(state.quizMoleculeId)
          ) {
            return state.quizMoleculeId;
          }

          const molecule = getQuizMoleculeForDate(today, new Set(state.unlockedAtoms), MOLECULES);
          set({ quizChallengeDate: today, quizMoleculeId: molecule.id });
          return molecule.id;
        },

        submitQuizAnswer: (answer) => {
          const state = get();
          const today = getTodayIsoDate();
          if (state.completedQuizDates.includes(today)) return false;

          const moleculeId =
            state.quizChallengeDate === today && state.quizMoleculeId
              ? state.quizMoleculeId
              : get().ensureQuizChallenge();
          const molecule = MOLECULE_BY_ID.get(moleculeId);
          if (!molecule) {
            throw new Error(`Quiz 3D challenge references unknown molecule "${moleculeId}".`);
          }
          if (!isQuizAnswerCorrect(answer, molecule)) {
            soundEngine.playSoftReject();
            return false;
          }

          const alreadySolved = state.solvedQuizMoleculeIds.includes(molecule.id);
          set({
            completedQuizDates: [...state.completedQuizDates, today],
            quizCompletionsCount: state.quizCompletionsCount + 1,
            solvedQuizMoleculeIds: alreadySolved
              ? state.solvedQuizMoleculeIds
              : [...state.solvedQuizMoleculeIds, molecule.id],
            naBalance: state.naBalance + QUIZ_3D_REWARD_NA,
          });
          soundEngine.playMissionComplete();
          get().pushToast({
            title: t('quiz.correct', undefined, state.locale),
            body: `+${QUIZ_3D_REWARD_NA} Nₐ`,
            tone: 'success',
          });
          checkAchievementsAndMissions();
          return true;
        },

        submitQuiz3DAnswer: (moleculeId, answer) => {
          const state = get();
          const mol = MOLECULE_BY_ID.get(moleculeId);
          const alreadySolved = state.solvedQuizMoleculeIds.includes(moleculeId);
          if (!mol) {
            return { correct: false, rewardNa: 0, alreadySolved: false };
          }
          if (!isQuiz3DAnswerMatch(mol, answer)) {
            soundEngine.playSoftReject();
            return { correct: false, rewardNa: 0, alreadySolved };
          }

          const rewardNa = alreadySolved ? 0 : QUIZ_3D_REWARD_NA;
          const nextSolved = alreadySolved
            ? state.solvedQuizMoleculeIds
            : [...state.solvedQuizMoleculeIds, moleculeId];

          set({
            quizCompletionsCount: state.quizCompletionsCount + 1,
            solvedQuizMoleculeIds: nextSolved,
            naBalance: state.naBalance + rewardNa,
          });
          soundEngine.playMissionComplete();
          if (rewardNa > 0) {
            get().pushToast({
              title: t('quiz.correct', undefined, state.locale),
              body: `+${rewardNa} Nₐ`,
              tone: 'success',
            });
          }
          checkAchievementsAndMissions();
          return { correct: true, rewardNa, alreadySolved };
        },

        ensureHintTarget: (forceNew = false) => {
          const state = get();
          const unlockedSet = new Set(state.unlockedAtoms);
          const discoveredSet = new Set(Object.keys(state.discoveredMolecules));
          const currentPeriod = computeCurrentPeriod(unlockedSet);

          if (
            !forceNew &&
            state.activeHint &&
            !discoveredSet.has(state.activeHint.targetMoleculeId)
          ) {
            return;
          }

          const picked = pickHintTargetMolecule(
            unlockedSet,
            discoveredSet,
            currentPeriod,
            forceNew ? state.activeHint?.targetMoleculeId : undefined,
            MOLECULES
          );

          set({
            activeHint: picked ? { targetMoleculeId: picked.id, unlockedLevel: 0 } : null,
          });
        },

        unlockNextHintTier: (useFree) => {
          const state = get();
          if (!state.activeHint) return false;
          if (state.activeHint.unlockedLevel >= 3) return false;

          const nextLevel = (state.activeHint.unlockedLevel + 1) as 1 | 2 | 3;

          if (useFree) {
            if (getFreeHintRemainingMs(state.lastFreeHintAt) > 0) return false;
            soundEngine.playButtonClick();
            set({
              activeHint: { ...state.activeHint, unlockedLevel: nextLevel },
              lastFreeHintAt: new Date().toISOString(),
            });
            return true;
          }

          const cost = HINT_COSTS[nextLevel];
          if (state.naBalance < cost) {
            soundEngine.playSoftReject();
            return false;
          }

          soundEngine.playButtonClick();
          set({
            naBalance: state.naBalance - cost,
            activeHint: { ...state.activeHint, unlockedLevel: nextLevel },
          });
          return true;
        },

        exportSaveData: () => {
          const s = get();
          return JSON.stringify(
            {
              app: 'labo-118',
              version: 1,
              exportedAt: new Date().toISOString(),
              data: {
                hasChosenDifficulty: s.hasChosenDifficulty,
                difficultyMode: s.difficultyMode,
                locale: s.locale,
                muted: s.muted,
                unlockedAtoms: s.unlockedAtoms,
                discoveredMolecules: s.discoveredMolecules,
                claimedMissions: s.claimedMissions,
                unlockedAchievements: s.unlockedAchievements,
                naBalance: s.naBalance,
                lastPassiveClaimAt: s.lastPassiveClaimAt,
                lastFreeHintAt: s.lastFreeHintAt,
                dailyStreak: s.dailyStreak,
                completedDailyDates: s.completedDailyDates,
                completedQuizDates: s.completedQuizDates,
                quizCompletionsCount: s.quizCompletionsCount,
                solvedQuizMoleculeIds: s.solvedQuizMoleculeIds,
                quizChallengeDate: s.quizChallengeDate,
                quizMoleculeId: s.quizMoleculeId,
              },
            },
            null,
            2
          );
        },

        importSaveData: (rawJson) => {
          const currentLocale = get().locale;
          try {
            const parsed: unknown = JSON.parse(rawJson);
            if (!parsed || typeof parsed !== 'object') {
              return { ok: false, error: t('settings.importError', undefined, currentLocale) };
            }
            const root = parsed as Record<string, unknown>;
            const payload =
              root.app === 'labo-118' && root.data && typeof root.data === 'object'
                ? (root.data as Record<string, unknown>)
                : root;

            if (!Array.isArray(payload.unlockedAtoms)) {
              return { ok: false, error: t('settings.importError', undefined, currentLocale) };
            }

            const validAtoms = new Set<number>([1]);
            for (const item of payload.unlockedAtoms) {
              if (typeof item === 'number' && Number.isInteger(item) && item >= 1 && item <= 118) {
                validAtoms.add(item);
              }
            }
            const unlockedAtoms = Array.from(validAtoms).sort((a, b) => a - b);

            const discoveredMolecules: Record<string, UserDiscoveryRecord> = {};
            if (payload.discoveredMolecules && typeof payload.discoveredMolecules === 'object') {
              for (const [molId, rec] of Object.entries(
                payload.discoveredMolecules as Record<string, unknown>
              )) {
                if (!MOLECULE_BY_ID.has(molId) || !rec || typeof rec !== 'object') continue;
                const r = rec as Record<string, unknown>;
                discoveredMolecules[molId] = {
                  moleculeId: molId,
                  discoveredAt:
                    typeof r.discoveredAt === 'string' ? r.discoveredAt : new Date().toISOString(),
                  discoveredVia: r.discoveredVia === 'daily' ? 'daily' : 'sandbox',
                };
              }
            }

            const validMissionIds = new Set(MISSIONS.map((m) => m.id));
            const claimedMissions = Array.isArray(payload.claimedMissions)
              ? Array.from(
                  new Set(
                    payload.claimedMissions.filter(
                      (id): id is string => typeof id === 'string' && validMissionIds.has(id)
                    )
                  )
                )
              : [];

            const validAchIds = new Set(ACHIEVEMENTS.map((a) => a.id));
            const unlockedAchievements = Array.isArray(payload.unlockedAchievements)
              ? Array.from(
                  new Set(
                    payload.unlockedAchievements.filter(
                      (id): id is string => typeof id === 'string' && validAchIds.has(id)
                    )
                  )
                )
              : [];

            const completedDailyDates = Array.isArray(payload.completedDailyDates)
              ? Array.from(
                  new Set(
                    payload.completedDailyDates.filter(
                      (d): d is string => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)
                    )
                  )
                ).sort()
              : [];
            const completedQuizDates = Array.isArray(payload.completedQuizDates)
              ? Array.from(
                  new Set(
                    payload.completedQuizDates.filter(
                      (d): d is string => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)
                    )
                  )
                ).sort()
              : [];
            const solvedQuizMoleculeIds = Array.isArray(payload.solvedQuizMoleculeIds)
              ? Array.from(
                  new Set(
                    payload.solvedQuizMoleculeIds.filter(
                      (id): id is string => typeof id === 'string' && MOLECULE_BY_ID.has(id)
                    )
                  )
                )
              : [];
            const parsedQuizCount =
              typeof payload.quizCompletionsCount === 'number' &&
              Number.isFinite(payload.quizCompletionsCount)
                ? Math.max(0, Math.floor(payload.quizCompletionsCount))
                : 0;
            const quizCompletionsCount = Math.max(parsedQuizCount, completedQuizDates.length);
            const quizChallengeDate =
              typeof payload.quizChallengeDate === 'string' &&
              /^\d{4}-\d{2}-\d{2}$/.test(payload.quizChallengeDate)
                ? payload.quizChallengeDate
                : null;
            const importedUnlockedAtoms = new Set(unlockedAtoms);
            const importedQuizMolecule =
              typeof payload.quizMoleculeId === 'string'
                ? MOLECULE_BY_ID.get(payload.quizMoleculeId)
                : undefined;
            const quizMoleculeId =
              importedQuizMolecule &&
              quizChallengeDate &&
              isMoleculeCraftable(
                importedQuizMolecule,
                importedUnlockedAtoms,
                computeCurrentPeriod(importedUnlockedAtoms)
              )
                ? importedQuizMolecule.id
                : null;

            const naBalance =
              typeof payload.naBalance === 'number' && Number.isFinite(payload.naBalance)
                ? Math.max(0, Math.floor(payload.naBalance))
                : INITIAL_NA_BALANCE;
            const difficultyMode: DifficultyMode =
              payload.difficultyMode === 'strict' ? 'strict' : 'simplified';
            const nextLocale: LocaleCode =
              payload.locale === 'en' ? 'en' : payload.locale === 'fr' ? 'fr' : currentLocale;
            const muted = typeof payload.muted === 'boolean' ? payload.muted : get().muted;
            const hasChosenDifficulty =
              typeof payload.hasChosenDifficulty === 'boolean' ? payload.hasChosenDifficulty : true;
            const lastPassiveClaimAt =
              typeof payload.lastPassiveClaimAt === 'string'
                ? payload.lastPassiveClaimAt
                : new Date().toISOString();
            const lastFreeHintAt =
              typeof payload.lastFreeHintAt === 'string' ? payload.lastFreeHintAt : null;

            soundEngine.setMuted(muted);
            setI18nLocale(nextLocale);

            set({
              hasChosenDifficulty,
              difficultyMode,
              locale: nextLocale,
              muted,
              nodes: [],
              edges: [],
              charge: 0,
              history: [],
              selectedAtomZ: 1,
              activeTool: 'place',
              linkSourceNodeId: null,
              lastMatchedMoleculeId: null,
              currentFormula: '',
              statusBanner: null,
              unlockedAtoms,
              discoveredMolecules,
              claimedMissions,
              unlockedAchievements,
              naBalance,
              lastPassiveClaimAt,
              lastFreeHintAt,
              activeHint: null,
              completedDailyDates,
              completedQuizDates,
              quizCompletionsCount,
              solvedQuizMoleculeIds,
              quizChallengeDate: quizMoleculeId ? quizChallengeDate : null,
              quizMoleculeId,
              dailyStreak: computeDailyStreak(completedDailyDates, getTodayIsoDate()),
              pendingDiscovery: null,
            });

            soundEngine.playMissionComplete();
            get().pushToast({
              title: t('settings.importSuccess', undefined, nextLocale),
              tone: 'success',
            });
            return { ok: true };
          } catch {
            soundEngine.playSoftReject();
            return { ok: false, error: t('settings.importError', undefined, currentLocale) };
          }
        },

        resetAllProgress: () => {
          soundEngine.playTrash();
          set({
            nodes: [],
            edges: [],
            charge: 0,
            history: [],
            selectedAtomZ: 1,
            activeTool: 'place',
            linkSourceNodeId: null,
            lastMatchedMoleculeId: null,
            currentFormula: '',
            statusBanner: null,
            unlockedAtoms: [1],
            discoveredMolecules: {},
            claimedMissions: [],
            unlockedAchievements: [],
            naBalance: INITIAL_NA_BALANCE,
            lastPassiveClaimAt: new Date().toISOString(),
            lastFreeHintAt: null,
            activeHint: null,
            dailyStreak: 0,
            completedDailyDates: [],
            completedQuizDates: [],
            quizCompletionsCount: 0,
            solvedQuizMoleculeIds: [],
            quizChallengeDate: null,
            quizMoleculeId: null,
            pendingDiscovery: null,
            hasChosenDifficulty: false,
          });
        },
      };
    },
    {
      name: 'labo-118-save-v1',
      storage: createJSONStorage(() => safeStorage),
      partialize: (state) => ({
        hasChosenDifficulty: state.hasChosenDifficulty,
        difficultyMode: state.difficultyMode,
        locale: state.locale,
        muted: state.muted,
        unlockedAtoms: state.unlockedAtoms,
        discoveredMolecules: state.discoveredMolecules,
        claimedMissions: state.claimedMissions,
        unlockedAchievements: state.unlockedAchievements,
        naBalance: state.naBalance,
        lastPassiveClaimAt: state.lastPassiveClaimAt,
        lastFreeHintAt: state.lastFreeHintAt,
        dailyStreak: state.dailyStreak,
        completedDailyDates: state.completedDailyDates,
        completedQuizDates: state.completedQuizDates,
        quizCompletionsCount: state.quizCompletionsCount,
        solvedQuizMoleculeIds: state.solvedQuizMoleculeIds,
        quizChallengeDate: state.quizChallengeDate,
        quizMoleculeId: state.quizMoleculeId,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          soundEngine.setMuted(state.muted);
          if (typeof window !== 'undefined') {
            const urlRoute = resolveRouteFromPathname(window.location.pathname);
            if (urlRoute && normalizePathname(window.location.pathname) !== '/') {
              state.activeView = urlRoute.view;
              state.locale = urlRoute.locale;
            }
          }
          setI18nLocale(state.locale ?? 'fr');
        }
      },
    }
  )
);
