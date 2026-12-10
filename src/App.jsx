import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Sun, Moon, Plus, Check, X, Play, Trash2, Menu, RotateCcw,
  MoreHorizontal, ArrowRight, ArrowLeft, ChevronRight, Award,
  AlertTriangle, Sparkles, Clock, Grid, CheckCircle2, Circle,
  Download, Upload, Flame, ShieldAlert, Sprout
} from 'lucide-react';

// ============================================================================
// 1. CONSTANTS, LEVELS, FOREST EVOLUTION & BOTANICAL CATALOG
// ============================================================================

const STORAGE_KEY = 'eden_v5_trees_only_eisenhower_state';

const LEVELS = [
  { level: 1, name: 'Seed', subtitle: 'A semente da intenção', minXp: 0 },
  { level: 2, name: 'Sprout', subtitle: 'Primeiros brotos de disciplina', minXp: 100 },
  { level: 3, name: 'Sapling', subtitle: 'Raízes firmes em crescimento', minXp: 300 },
  { level: 4, name: 'Roots', subtitle: 'Fundação profunda e consistente', minXp: 650 },
  { level: 5, name: 'Grove', subtitle: 'Um bosque de hábitos vivos', minXp: 1200 },
  { level: 6, name: 'Woodland', subtitle: 'Ecossistema em equilíbrio', minXp: 2000 },
  { level: 7, name: 'Forest', subtitle: 'Floresta densa e resiliente', minXp: 3200 },
  { level: 8, name: 'Canopy', subtitle: 'Copa elevada de maestria', minXp: 5000 },
  { level: 9, name: 'Sanctuary', subtitle: 'Santuário de propósito', minXp: 7500 },
  { level: 10, name: 'Eden', subtitle: 'Harmonia plena consigo e com o mundo', minXp: 11000 },
];

for (let n = 11; n <= 100; n++) {
  LEVELS.push({
    level: n,
    name: n <= 20 ? 'Ancient Grove' : n <= 40 ? 'Elder Forest' : 'Eternal Eden',
    subtitle: 'Patrimônio perene em evolução',
    minXp: LEVELS[n - 2].minXp + Math.round(4000 * Math.pow(n / 10, 0.6)),
  });
}

// Progressive Forest Matrix Tiers (6x6 -> 8x8 -> 10x10 -> 12x12)
const FOREST_STAGES = [
  {
    gridSize: 6,
    capacity: 36,
    nextGridSize: 8,
    badgeId: 'badge_6x6',
    badgeEmoji: '🏅',
    badgeTitle: 'Bosque Completo 6×6',
    badgeDesc: 'Preencheu todas as 36 parcelas da matriz 6×6 e expandiu a floresta para 8×8.',
    bonusXp: 150,
    bonusSeeds: 60,
  },
  {
    gridSize: 8,
    capacity: 64,
    nextGridSize: 10,
    badgeId: 'badge_8x8',
    badgeEmoji: '🌿',
    badgeTitle: 'Floresta Jovem 8×8',
    badgeDesc: 'Preencheu todas as 64 parcelas da matriz 8×8 e expandiu a floresta para 10×10.',
    bonusXp: 350,
    bonusSeeds: 120,
  },
  {
    gridSize: 10,
    capacity: 100,
    nextGridSize: 12,
    badgeId: 'badge_10x10',
    badgeEmoji: '🌳',
    badgeTitle: 'Santuário Denso 10×10',
    badgeDesc: 'Preencheu todas as 100 parcelas da matriz 10×10 e alcançou o Éden Ancestral 12×12.',
    bonusXp: 750,
    bonusSeeds: 250,
  },
  {
    gridSize: 12,
    capacity: 144,
    nextGridSize: 12,
    badgeId: 'badge_12x12',
    badgeEmoji: '👑',
    badgeTitle: 'Éden Ancestral 12×12',
    badgeDesc: 'Preencheu todas as 144 parcelas da matriz máxima 12×12!',
    bonusXp: 1500,
    bonusSeeds: 500,
  },
];

const PRIORITY_MAP = {
  P1: { ring: 'border-[#D1453B] text-[#D1453B]', badge: 'bg-[#D1453B]/10 text-[#D1453B]', dot: '#D1453B', label: 'P1 · Urgente & Importante' },
  P2: { ring: 'border-[#EB8909] text-[#EB8909]', badge: 'bg-[#EB8909]/10 text-[#EB8909]', dot: '#EB8909', label: 'P2 · Importante, Não Urgente' },
  P3: { ring: 'border-[#246FE0] text-[#246FE0]', badge: 'bg-[#246FE0]/10 text-[#246FE0]', dot: '#246FE0', label: 'P3 · Urgente, Não Importante' },
  P4: { ring: 'border-[#8F959E] text-[#8F959E]', badge: 'bg-[#8F959E]/10 text-[#8F959E]', dot: '#8F959E', label: 'P4 · Nem Urgente, Nem Importante' },
};

const EISENHOWER_QUADRANTS = [
  {
    id: 'Q1',
    priority: 'P1',
    title: 'Urgente & Importante',
    subtitle: 'Fazer Agora · Crises e prazos imediatos',
    emoji: '🔥',
    accentBorder: 'border-t-[#D1453B]',
    accentText: 'text-[#D1453B]',
  },
  {
    id: 'Q2',
    priority: 'P2',
    title: 'Importante, Não Urgente',
    subtitle: 'Agendar · Crescimento e estratégia',
    emoji: '🧭',
    accentBorder: 'border-t-[#EB8909]',
    accentText: 'text-[#EB8909]',
  },
  {
    id: 'Q3',
    priority: 'P3',
    title: 'Urgente, Não Importante',
    subtitle: 'Otimizar · Interrupções e rotinas rápidas',
    emoji: '⚡',
    accentBorder: 'border-t-[#246FE0]',
    accentText: 'text-[#246FE0]',
  },
  {
    id: 'Q4',
    priority: 'P4',
    title: 'Nem Urgente, Nem Importante',
    subtitle: 'Simplificar · Baixo impacto',
    emoji: '🪶',
    accentBorder: 'border-t-[#8F959E]',
    accentText: 'text-[#8F959E]',
  },
];

const SACRED_BIG_3 = [
  {
    id: 'alimentacao',
    name: 'Alimentação',
    emoji: '🥗',
    desc: 'Nutrição limpa e equilibrada',
    effectType: 'arid_soil',
    effectName: 'Solo Árido (24h)',
  },
  {
    id: 'sono',
    name: 'Sono',
    emoji: '😴',
    desc: 'Descanso reparador completo',
    effectType: 'dry_mist',
    effectName: 'Névoa Seca (24h)',
  },
  {
    id: 'exercicio',
    name: 'Exercício',
    emoji: '🏃',
    desc: 'Movimento físico e vitalidade',
    effectType: 'blight_spores',
    effectName: 'Praga Temporária (24h)',
  },
];

const NEGATIVE_EFFECT_CATALOG = [
  { id: 'gray_smoke', name: 'Fumaça Cinzenta', emoji: '🌫️', desc: 'Nuvem densa que paira sobre a copa das árvores.' },
  { id: 'blight_spores', name: 'Praga Temporária', emoji: '🦠', desc: 'Esporos sombrios enfraquecendo o microclima.' },
  { id: 'arid_soil', name: 'Solo Árido', emoji: '🏜️', desc: 'Ressecamento temporário da terra.' },
  { id: 'dry_mist', name: 'Névoa Seca', emoji: '💨', desc: 'Neblina fria que reduz o viço do bosque.' },
];

const TREE_SPECIES = [
  { id: 'carvalho', name: 'Carvalho', emoji: '🌳', scientific: 'Quercus robur', biome: 'Floresta Temperada', rarity: 'Comum', seedCost: 10, unlockedByDefault: true, characteristics: 'Tronco robusto, copa ampla e madeira resistente. Simboliza constância e longevidade.', canopyColor: '#2D5A3C', highlightColor: '#48825B', trunkColor: '#5C4033', shape: 'round' },
  { id: 'ipe_amarelo', name: 'Ipê-amarelo', emoji: '🌼', scientific: 'Handroanthus albus', biome: 'Cerrado e Mata Atlântica', rarity: 'Comum', seedCost: 15, unlockedByDefault: true, characteristics: 'Floração dourada exuberante no auge da estação seca.', canopyColor: '#D9A426', highlightColor: '#F2C64B', trunkColor: '#5A4638', shape: 'blossom' },
  { id: 'pinheiro', name: 'Pinheiro', emoji: '🌲', scientific: 'Pinus sylvestris', biome: 'Taiga e Montanhas', rarity: 'Comum', seedCost: 15, unlockedByDefault: true, characteristics: 'Conífera perene adaptada a climas rigorosos, verde o ano inteiro.', canopyColor: '#234936', highlightColor: '#376B51', trunkColor: '#4E3629', shape: 'conifer' },
  { id: 'oliveira', name: 'Oliveira', emoji: '🫒', scientific: 'Olea europaea', biome: 'Bosque Mediterrâneo', rarity: 'Comum', seedCost: 20, unlockedByDefault: true, characteristics: 'Folhagem verde-prateada, tronco retorcido e resistência extraordinária.', canopyColor: '#697D58', highlightColor: '#8CA378', trunkColor: '#6E5D4F', shape: 'olive' },
  { id: 'ipe_roxo', name: 'Ipê-roxo', emoji: '💜', scientific: 'Handroanthus impetiginosus', biome: 'Mata Atlântica', rarity: 'Incomum', seedCost: 25, unlockedByDefault: true, characteristics: 'Copa majestosa coberta por cachos violeta-rosados.', canopyColor: '#7D4678', highlightColor: '#A663A0', trunkColor: '#543D32', shape: 'blossom' },
  { id: 'jacaranda', name: 'Jacarandá', emoji: '🪻', scientific: 'Jacaranda mimosifolia', biome: 'Floresta Subtropical', rarity: 'Incomum', seedCost: 30, unlockedByDefault: true, characteristics: 'Folhas delicadas e flores azul-lavanda perfumadas.', canopyColor: '#5B67A8', highlightColor: '#7F8CD4', trunkColor: '#5C493E', shape: 'broad' },
  { id: 'cerejeira', name: 'Cerejeira', emoji: '🌸', scientific: 'Prunus serrulata', biome: 'Floresta Temperada Úmida', rarity: 'Incomum', seedCost: 35, unlockedByDefault: false, characteristics: 'Floração rosada que inspira presença e contemplação.', canopyColor: '#D6899B', highlightColor: '#F0B2C1', trunkColor: '#4D3633', shape: 'blossom' },
  { id: 'jabuticabeira', name: 'Jabuticabeira', emoji: '🫐', scientific: 'Plinia cauliflora', biome: 'Mata Atlântica', rarity: 'Incomum', seedCost: 35, unlockedByDefault: false, characteristics: 'Frutífera nativa cujos frutos nascem diretamente no tronco.', canopyColor: '#366844', highlightColor: '#528F63', trunkColor: '#755C48', shape: 'round' },
  { id: 'araucaria', name: 'Araucária', emoji: '🌲', scientific: 'Araucaria angustifolia', biome: 'Floresta Ombrófila Mista', rarity: 'Rara', seedCost: 45, unlockedByDefault: false, characteristics: 'Silhueta em candelabro que domina o dossel sul-brasileiro.', canopyColor: '#28523B', highlightColor: '#3E7858', trunkColor: '#594236', shape: 'araucaria' },
  { id: 'cedro', name: 'Cedro', emoji: '🌿', scientific: 'Cedrus libani', biome: 'Floresta Montana', rarity: 'Rara', seedCost: 50, unlockedByDefault: false, characteristics: 'Ramos horizontais em camadas majestosas e aroma calmante.', canopyColor: '#2F5E4E', highlightColor: '#4A8571', trunkColor: '#5C4334', shape: 'tiered' },
  { id: 'pau_brasil', name: 'Pau-brasil', emoji: '🍁', scientific: 'Paubrasilia echinata', biome: 'Mata Atlântica', rarity: 'Rara', seedCost: 55, unlockedByDefault: false, characteristics: 'Madeira avermelhada como brasa e flores amarelas aromáticas.', canopyColor: '#3A6B47', highlightColor: '#8F4738', trunkColor: '#693429', shape: 'broad' },
  { id: 'ginkgo', name: 'Ginkgo biloba', emoji: '🍂', scientific: 'Ginkgo biloba', biome: 'Floresta Temperada Antiga', rarity: 'Épica', seedCost: 65, unlockedByDefault: false, characteristics: 'Folhas em leque que se tornam douradas como ouro no outono.', canopyColor: '#C99E2C', highlightColor: '#E8C14D', trunkColor: '#635344', shape: 'fan' },
  { id: 'jequitiba', name: 'Jequitibá-rosa', emoji: '🌳', scientific: 'Cariniana legalis', biome: 'Mata Atlântica', rarity: 'Épica', seedCost: 80, unlockedByDefault: false, characteristics: 'Uma das maiores árvores brasileiras, atingindo 50 metros.', canopyColor: '#244D36', highlightColor: '#3E7A58', trunkColor: '#6E4E3E', shape: 'giant' },
  { id: 'baoba', name: 'Baobá', emoji: '🌴', scientific: 'Adansonia digitata', biome: 'Savana', rarity: 'Lendária', seedCost: 100, unlockedByDefault: false, characteristics: 'Tronco monumental que armazena até 120.000 litros de água.', canopyColor: '#4E7544', highlightColor: '#72A165', trunkColor: '#7D6352', shape: 'baobab' },
  { id: 'sequoia', name: 'Sequoia-gigante', emoji: '🌲', scientific: 'Sequoiadendron giganteum', biome: 'Floresta de Coníferas Gigantes', rarity: 'Lendária', seedCost: 120, unlockedByDefault: false, characteristics: 'O maior organismo vivo em volume na Terra.', canopyColor: '#1E4632', highlightColor: '#356E51', trunkColor: '#7A3E2B', shape: 'sequoia' },
];

const COUNTER_MILESTONE_TIERS = [
  { days: 3, label: '3 dias', xp: 40, seeds: 20 },
  { days: 7, label: '7 dias', xp: 90, seeds: 45 },
  { days: 14, label: '14 dias', xp: 180, seeds: 80 },
  { days: 30, label: '30 dias', xp: 400, seeds: 150 },
  { days: 90, label: '90 dias', xp: 1000, seeds: 350 },
];

// ============================================================================
// 2. DATE, LEVEL & RESET-TO-ZERO HELPERS
// ============================================================================

const localISO = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const todayISO = () => localISO(new Date());
const offsetDateISO = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return localISO(d);
};
const generateId = (prefix = 'id') => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

function getLevelInfo(xp) {
  let current = LEVELS[0];
  let next = LEVELS[1];
  for (let i = 0; i < LEVELS.length; i++) {
    if (xp >= LEVELS[i].minXp) {
      current = LEVELS[i];
      next = LEVELS[i + 1] || null;
    }
  }
  const progress = next
    ? Math.min(100, Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100))
    : 100;
  return { current, next, progress };
}

function createZeroedInitialState() {
  const today = todayISO();
  const tomorrow = offsetDateISO(1);

  return {
    theme: 'light',
    // ALL STATS AT ZERO + 50 STARTER SEEDS
    xp: 0,
    seeds: 50,
    gridSize: 6,
    earnedForestBadges: [],
    unlockedSpecies: ['carvalho', 'ipe_amarelo', 'pinheiro', 'oliveira', 'ipe_roxo', 'jacaranda'],
    nursery: [],
    focusSessions: [],
    trees: [], // ONLY TREES (NO DECORATIVE ELEMENTS)
    negativeEffects: [], // Temporary forest conditions from missed Big 3 or Detractor Habits
    ledger: [],

    // SACRED BIG 3
    big3: {
      date: today,
      checks: {
        alimentacao: false,
        sono: false,
        exercicio: false,
      },
      rewardedToday: {
        alimentacao: false,
        sono: false,
        exercicio: false,
      },
    },

    // PROJECTS WITH KANBAN SECTIONS
    projects: [
      { id: 'proj_1', name: 'Projeto Principal', emoji: '📁', color: '#246A4D' },
      { id: 'proj_2', name: 'Estudos & Foco', emoji: '📚', color: '#246FE0' },
    ],
    sections: [
      { id: 'sec_1_todo', projectId: 'proj_1', title: 'Seção 1 · A Fazer' },
      { id: 'sec_1_prog', projectId: 'proj_1', title: 'Seção 2 · Em Andamento' },
      { id: 'sec_1_done', projectId: 'proj_1', title: 'Seção 3 · Concluído' },
      { id: 'sec_2_todo', projectId: 'proj_2', title: 'Seção 1 · A Fazer' },
      { id: 'sec_2_prog', projectId: 'proj_2', title: 'Seção 2 · Em Andamento' },
      { id: 'sec_2_done', projectId: 'proj_2', title: 'Seção 3 · Concluído' },
    ],

    // SAMPLE TASKS STRICTLY NAMED Exemplo #1 .. Exemplo #6
    tasks: [
      {
        id: 'task_ex1',
        title: 'Exemplo #1',
        notes: '',
        projectId: 'proj_1',
        sectionId: 'sec_1_todo',
        priority: 'P1',
        quadrant: 'Q1',
        dueDate: today,
        duration: 25,
        completed: false,
        rewardClaimed: false,
      },
      {
        id: 'task_ex2',
        title: 'Exemplo #2',
        notes: '',
        projectId: 'proj_1',
        sectionId: 'sec_1_todo',
        priority: 'P2',
        quadrant: 'Q2',
        dueDate: today,
        duration: 25,
        completed: false,
        rewardClaimed: false,
      },
      {
        id: 'task_ex3',
        title: 'Exemplo #3',
        notes: '',
        projectId: 'proj_1',
        sectionId: 'sec_1_prog',
        priority: 'P3',
        quadrant: 'Q3',
        dueDate: today,
        duration: 15,
        completed: false,
        rewardClaimed: false,
      },
      {
        id: 'task_ex4',
        title: 'Exemplo #4',
        notes: '',
        projectId: 'proj_2',
        sectionId: 'sec_2_todo',
        priority: 'P4',
        quadrant: 'Q4',
        dueDate: today,
        duration: 15,
        completed: false,
        rewardClaimed: false,
      },
      {
        id: 'task_ex5',
        title: 'Exemplo #5',
        notes: '',
        projectId: 'proj_2',
        sectionId: 'sec_2_todo',
        priority: 'P2',
        quadrant: 'Q2',
        dueDate: tomorrow,
        duration: 50,
        completed: false,
        rewardClaimed: false,
      },
      {
        id: 'task_ex6',
        title: 'Exemplo #6',
        notes: '',
        projectId: 'proj_2',
        sectionId: 'sec_2_prog',
        priority: 'P1',
        quadrant: 'Q1',
        dueDate: tomorrow,
        duration: 25,
        completed: false,
        rewardClaimed: false,
      },
    ],

    // POSITIVE HABITS (STREAKS AT 0)
    habits: [
      {
        id: 'hab_1',
        name: 'Leitura Diária',
        emoji: '📖',
        streak: 0,
        bestStreak: 0,
        history: {},
        completedToday: false,
        rewardedToday: false,
      },
      {
        id: 'hab_2',
        name: 'Meditação & Respiração',
        emoji: '🧘',
        streak: 0,
        bestStreak: 0,
        history: {},
        completedToday: false,
        rewardedToday: false,
      },
      {
        id: 'hab_3',
        name: 'Hidratação (2L Água)',
        emoji: '💧',
        streak: 0,
        bestStreak: 0,
        history: {},
        completedToday: false,
        rewardedToday: false,
      },
    ],

    // BAD / DETRACTOR HABITS
    detractorHabits: [
      {
        id: 'det_1',
        name: 'Fumar',
        emoji: '🚬',
        effectType: 'gray_smoke',
        durationHours: 48,
        todayCount: 0,
        totalCount: 0,
        lastDate: today,
      },
      {
        id: 'det_2',
        name: 'Açúcar em excesso',
        emoji: '🍩',
        effectType: 'blight_spores',
        durationHours: 24,
        todayCount: 0,
        totalCount: 0,
        lastDate: today,
      },
      {
        id: 'det_3',
        name: 'Procrastinar no celular',
        emoji: '📱',
        effectType: 'dry_mist',
        durationHours: 24,
        todayCount: 0,
        totalCount: 0,
        lastDate: today,
      },
    ],

    // PRODUCTIVE-STYLE CHALLENGES
    challenges: [
      {
        id: 'ch_1',
        emoji: '🔥',
        title: 'Sprint de Foco 7 Dias',
        description: 'Complete pelo menos uma sessão de foco ou tarefa prioritária por 7 dias.',
        days: 7,
        completedDates: [],
        xpReward: 120,
        seedReward: 50,
        speciesId: 'cerejeira',
        rewardClaimed: false,
      },
      {
        id: 'ch_2',
        emoji: '🏛️',
        title: 'Guardião dos Big 3 (14 Dias)',
        description: 'Mantenha Alimentação, Sono e Exercício protegidos por 14 dias.',
        days: 14,
        completedDates: [],
        xpReward: 260,
        seedReward: 100,
        speciesId: 'ginkgo',
        rewardClaimed: false,
      },
    ],

    // DAYS SINCE COUNTERS
    counters: [
      {
        id: 'cnt_1',
        emoji: '🚭',
        title: 'Dias sem fumar',
        startedAt: new Date().toISOString(),
        simulatedExtraDays: 0,
        claimedTiers: [],
      },
      {
        id: 'cnt_2',
        emoji: '🍬',
        title: 'Dias sem açúcar',
        startedAt: new Date().toISOString(),
        simulatedExtraDays: 0,
        claimedTiers: [],
      },
    ],
  };
}

function hydrateState(raw) {
  const base = createZeroedInitialState();
  if (!raw || typeof raw !== 'object') return base;
  return {
    ...base,
    ...raw,
    big3: raw.big3 || base.big3,
    earnedForestBadges: Array.isArray(raw.earnedForestBadges) ? raw.earnedForestBadges : [],
    projects: Array.isArray(raw.projects) && raw.projects.length ? raw.projects : base.projects,
    sections: Array.isArray(raw.sections) && raw.sections.length ? raw.sections : base.sections,
    tasks: Array.isArray(raw.tasks) ? raw.tasks : base.tasks,
    habits: Array.isArray(raw.habits) ? raw.habits : base.habits,
    detractorHabits: Array.isArray(raw.detractorHabits) ? raw.detractorHabits : base.detractorHabits,
    challenges: Array.isArray(raw.challenges) ? raw.challenges : base.challenges,
    counters: Array.isArray(raw.counters) ? raw.counters : base.counters,
    trees: Array.isArray(raw.trees) ? raw.trees : [],
    negativeEffects: Array.isArray(raw.negativeEffects) ? raw.negativeEffects : [],
    nursery: Array.isArray(raw.nursery) ? raw.nursery : [],
    focusSessions: Array.isArray(raw.focusSessions) ? raw.focusSessions : [],
    ledger: Array.isArray(raw.ledger) ? raw.ledger : [],
    unlockedSpecies: Array.isArray(raw.unlockedSpecies) ? raw.unlockedSpecies : base.unlockedSpecies,
  };
}

// ============================================================================
// 3. WEB AUDIO API AMBIENT SOUNDSCAPE ENGINE
// ============================================================================

class AmbientSoundEngine {
  constructor() {
    this.ctx = null;
    this.sourceNode = null;
    this.gainNode = null;
    this.volume = 0.35;
  }
  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }
  stop() {
    if (this.sourceNode) {
      try {
        this.sourceNode.stop();
        this.sourceNode.disconnect();
      } catch (e) {}
      this.sourceNode = null;
    }
  }
  play(type, volume = this.volume) {
    this.volume = volume;
    if (type === 'none') {
      this.stop();
      return;
    }
    this.init();
    this.stop();

    const bufferSize = 2 * this.ctx.sampleRate;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);

    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      if (type === 'brown' || type === 'stream') {
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        output[i] *= 3.2;
      } else if (type === 'rain') {
        output[i] = white * (Math.random() > 0.995 ? 0.9 : 0.35);
      } else {
        output[i] = (lastOut + 0.05 * white) / 1.05;
        lastOut = output[i];
        output[i] *= 2.0;
      }
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    if (type === 'rain') {
      filter.type = 'bandpass';
      filter.frequency.value = 950;
      filter.Q.value = 0.6;
    } else if (type === 'wind') {
      filter.type = 'lowpass';
      filter.frequency.value = 340;
      filter.Q.value = 1.8;
    } else if (type === 'stream') {
      filter.type = 'bandpass';
      filter.frequency.value = 520;
      filter.Q.value = 0.9;
    } else {
      filter.type = 'lowpass';
      filter.frequency.value = 220;
    }

    const gain = this.ctx.createGain();
    gain.gain.value = volume * 0.4;

    whiteNoise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    whiteNoise.start(0);

    this.sourceNode = whiteNoise;
    this.gainNode = gain;
  }
}

const soundEngine = new AmbientSoundEngine();

// ============================================================================
// 4. BOTANICAL TREE SVG ARTWORK (15 SPECIES — ONLY TREES, NO PROPS)
// ============================================================================

function BotanicalTreeSVG({ speciesId, scale = 1, x = 0, y = 0, selected = false, dimmed = false, stage = 4 }) {
  const sp = TREE_SPECIES.find((s) => s.id === speciesId) || TREE_SPECIES[0];
  const opacity = dimmed ? 0.25 : 1;

  if (stage < 4) {
    return (
      <g transform={`translate(${x}, ${y}) scale(${scale})`} opacity={opacity}>
        <ellipse cx="0" cy="4" rx="14" ry="7" fill="rgba(0,0,0,0.08)" />
        {stage === 0 && <ellipse cx="0" cy="0" rx="5" ry="3.5" fill="#7A5230" stroke="#4A301A" strokeWidth="1" />}
        {stage === 1 && (
          <g>
            <path d="M0,2 Q0,-8 0,-12" stroke="#5A7247" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            <ellipse cx="-5" cy="-10" rx="5" ry="2.8" transform="rotate(-25 -5 -10)" fill="#6FA36A" />
            <ellipse cx="5" cy="-11" rx="5" ry="2.8" transform="rotate(25 5 -11)" fill="#4E8A68" />
          </g>
        )}
        {stage === 2 && (
          <g>
            <path d="M0,3 L0,-20" stroke={sp.trunkColor} strokeWidth="3" strokeLinecap="round" />
            <circle cx="0" cy="-24" r="11" fill={sp.canopyColor} />
            <circle cx="-4" cy="-26" r="6" fill={sp.highlightColor} />
          </g>
        )}
        {stage === 3 && (
          <g transform="scale(0.75)">
            <path d="M0,3 L0,-26" stroke={sp.trunkColor} strokeWidth="4.5" strokeLinecap="round" />
            <circle cx="0" cy="-32" r="17" fill={sp.canopyColor} />
            <circle cx="-6" cy="-36" r="10" fill={sp.highlightColor} />
          </g>
        )}
      </g>
    );
  }

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`} opacity={opacity} style={{ transition: 'opacity 0.25s ease' }}>
      <ellipse cx="0" cy="4" rx="18" ry="9" fill="rgba(18, 28, 22, 0.16)" />
      {selected && (
        <ellipse cx="0" cy="4" rx="22" ry="11" fill="none" stroke="#D97706" strokeWidth="2" strokeDasharray="3 2" />
      )}
      {sp.shape === 'conifer' && (
        <g>
          <rect x="-2.5" y="-12" width="5" height="14" rx="1.5" fill={sp.trunkColor} />
          <polygon points="0,-54 -19,-22 19,-22" fill={sp.canopyColor} />
          <polygon points="0,-64 -15,-36 15,-36" fill={sp.highlightColor} />
          <polygon points="0,-72 -10,-48 10,-48" fill={sp.canopyColor} />
        </g>
      )}
      {sp.shape === 'sequoia' && (
        <g>
          <path d="M-5,3 L-3,-26 L3,-26 L5,3 Z" fill={sp.trunkColor} />
          <polygon points="0,-76 -21,-32 21,-32" fill={sp.canopyColor} />
          <polygon points="0,-88 -16,-48 16,-48" fill={sp.highlightColor} />
          <polygon points="0,-96 -11,-64 11,-64" fill={sp.canopyColor} />
        </g>
      )}
      {sp.shape === 'araucaria' && (
        <g>
          <rect x="-2.5" y="-44" width="5" height="46" rx="2" fill={sp.trunkColor} />
          <path d="M-22,-42 Q0,-34 22,-42" stroke={sp.trunkColor} strokeWidth="2.5" fill="none" />
          <ellipse cx="-20" cy="-44" rx="8" ry="4" fill={sp.canopyColor} />
          <ellipse cx="20" cy="-44" rx="8" ry="4" fill={sp.canopyColor} />
          <ellipse cx="0" cy="-48" rx="14" ry="5.5" fill={sp.highlightColor} />
          <ellipse cx="-11" cy="-46" rx="7" ry="4" fill={sp.canopyColor} />
          <ellipse cx="11" cy="-46" rx="7" ry="4" fill={sp.canopyColor} />
        </g>
      )}
      {sp.shape === 'baobab' && (
        <g>
          <path d="M-9,3 C-10,-12 -7,-26 -6,-34 L6,-34 C7,-26 10,-12 9,3 Z" fill={sp.trunkColor} />
          <path d="M-6,-32 L-16,-42 M6,-32 L16,-42 M0,-34 L0,-44" stroke={sp.trunkColor} strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="0" cy="-47" rx="24" ry="9" fill={sp.canopyColor} />
          <ellipse cx="-8" cy="-50" rx="12" ry="6" fill={sp.highlightColor} />
          <ellipse cx="9" cy="-49" rx="11" ry="5.5" fill={sp.highlightColor} />
        </g>
      )}
      {sp.shape === 'blossom' && (
        <g>
          <path d="M-3,3 L-2,-22 L2,-22 L3,3 Z" fill={sp.trunkColor} />
          <path d="M0,-18 L-10,-28 M0,-20 L10,-27" stroke={sp.trunkColor} strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="-11" cy="-34" r="12" fill={sp.canopyColor} />
          <circle cx="11" cy="-33" r="12" fill={sp.canopyColor} />
          <circle cx="0" cy="-43" r="15" fill={sp.highlightColor} />
          <circle cx="-4" cy="-37" r="9" fill={sp.canopyColor} opacity="0.65" />
        </g>
      )}
      {sp.shape === 'olive' && (
        <g>
          <path d="M-3.5,3 Q-5,-10 -2,-20 L2,-20 Q5,-10 3.5,3 Z" fill={sp.trunkColor} />
          <ellipse cx="0" cy="-30" rx="20" ry="12" fill={sp.canopyColor} />
          <ellipse cx="-7" cy="-34" rx="11" ry="7" fill={sp.highlightColor} />
          <ellipse cx="8" cy="-31" rx="10" ry="6.5" fill={sp.highlightColor} />
        </g>
      )}
      {sp.shape === 'tiered' && (
        <g>
          <rect x="-2.5" y="-44" width="5" height="46" rx="2" fill={sp.trunkColor} />
          <ellipse cx="0" cy="-24" rx="22" ry="6" fill={sp.canopyColor} />
          <ellipse cx="0" cy="-35" rx="17" ry="5.5" fill={sp.highlightColor} />
          <ellipse cx="0" cy="-45" rx="12" ry="5" fill={sp.canopyColor} />
        </g>
      )}
      {sp.shape === 'fan' && (
        <g>
          <rect x="-2.5" y="-36" width="5" height="38" rx="2" fill={sp.trunkColor} />
          <path d="M0,-18 L-16,-36 Q0,-56 16,-36 Z" fill={sp.canopyColor} />
          <path d="M0,-24 L-12,-40 Q0,-54 12,-40 Z" fill={sp.highlightColor} />
        </g>
      )}
      {sp.shape === 'giant' && (
        <g>
          <path d="M-5,3 L-3.5,-36 L3.5,-36 L5,3 Z" fill={sp.trunkColor} />
          <circle cx="-13" cy="-44" r="13" fill={sp.canopyColor} />
          <circle cx="13" cy="-44" r="13" fill={sp.canopyColor} />
          <circle cx="0" cy="-54" r="17" fill={sp.highlightColor} />
          <circle cx="0" cy="-42" r="14" fill={sp.canopyColor} />
        </g>
      )}
      {(sp.shape === 'round' || sp.shape === 'broad') && (
        <g>
          <rect x="-3" y="-24" width="6" height="26" rx="2" fill={sp.trunkColor} />
          <circle cx="-10" cy="-31" r="12" fill={sp.canopyColor} />
          <circle cx="10" cy="-31" r="12" fill={sp.canopyColor} />
          <circle cx="0" cy="-39" r="15" fill={sp.highlightColor} />
          <circle cx="2" cy="-32" r="11" fill={sp.canopyColor} opacity="0.7" />
        </g>
      )}
    </g>
  );
}

function ForestNegativeEffectSVG({ effectType, x = 0, y = 0 }) {
  return (
    <g transform={`translate(${x}, ${y})`} className="pointer-events-none animate-pulse">
      {effectType === 'gray_smoke' && (
        <g opacity="0.82">
          <ellipse cx="-6" cy="-16" rx="14" ry="8" fill="#6B7280" />
          <ellipse cx="7" cy="-19" rx="12" ry="7" fill="#4B5563" />
          <ellipse cx="0" cy="-24" rx="15" ry="8" fill="#9CA3AF" />
        </g>
      )}
      {effectType === 'blight_spores' && (
        <g opacity="0.85">
          <circle cx="-8" cy="-12" r="3" fill="#8B5CF6" />
          <circle cx="7" cy="-16" r="2.5" fill="#EC4899" />
          <circle cx="0" cy="-22" r="3.5" fill="#6D28D9" />
          <ellipse cx="0" cy="-8" rx="14" ry="6" fill="rgba(109, 40, 217, 0.25)" />
        </g>
      )}
      {effectType === 'arid_soil' && (
        <g opacity="0.85">
          <ellipse cx="0" cy="0" rx="18" ry="9" fill="#B45309" opacity="0.45" />
          <path d="M-8,-1 L-2,1 L5,-2 M-3,2 L2,4 L9,1" stroke="#78350F" strokeWidth="1.3" fill="none" />
        </g>
      )}
      {effectType === 'dry_mist' && (
        <g opacity="0.78">
          <ellipse cx="0" cy="-12" rx="19" ry="7" fill="#D1D5DB" />
          <ellipse cx="-5" cy="-17" rx="13" ry="5" fill="#9CA3AF" />
        </g>
      )}
    </g>
  );
}

// ============================================================================
// 5. MAIN APPLICATION SHELL (TICKTICK DUAL NAVIGATION + RESET-TO-ZERO)
// ============================================================================

export default function App() {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return hydrateState(JSON.parse(saved));
    } catch (e) {
      console.error('Failed to load EDEN state:', e);
    }
    return createZeroedInitialState();
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error('Failed to persist EDEN state:', e);
    }
  }, [state]);

  // Daily rollover + expire temporary negative forest conditions
  useEffect(() => {
    const evaluateDailyState = () => {
      const today = todayISO();
      const nowIso = new Date().toISOString();

      setState((prev) => {
        const activeEffects = (prev.negativeEffects || []).filter((ef) => ef.expiresAt > nowIso);
        let nextBig3 = prev.big3 || {
          date: today,
          checks: { alimentacao: false, sono: false, exercicio: false },
          rewardedToday: { alimentacao: false, sono: false, exercicio: false },
        };

        // If previous day ended with missed Big 3 pillars, spawn 24h ecological effects
        if (nextBig3.date && nextBig3.date < today) {
          const missed = SACRED_BIG_3.filter((p) => !nextBig3.checks?.[p.id]);
          const expiresAt = new Date(Date.now() + 24 * 3600 * 1000).toISOString();
          missed.forEach((pillar, idx) => {
            activeEffects.push({
              id: generateId('neg_big3'),
              x: (idx * 2) % prev.gridSize,
              y: (idx + 1) % prev.gridSize,
              effectType: pillar.effectType,
              title: pillar.effectName,
              reason: `Big 3 (${pillar.name}) não cumprido`,
              expiresAt,
            });
          });

          nextBig3 = {
            date: today,
            checks: { alimentacao: false, sono: false, exercicio: false },
            rewardedToday: { alimentacao: false, sono: false, exercicio: false },
          };
        }

        const nextHabits = prev.habits.map((h) =>
          h.lastDate === today
            ? h
            : { ...h, lastDate: today, completedToday: Boolean(h.history?.[today]), rewardedToday: Boolean(h.history?.[today]) }
        );

        const nextDetractors = prev.detractorHabits.map((d) =>
          d.lastDate === today ? d : { ...d, todayCount: 0, lastDate: today }
        );

        return {
          ...prev,
          negativeEffects: activeEffects,
          big3: nextBig3,
          habits: nextHabits,
          detractorHabits: nextDetractors,
        };
      });
    };

    evaluateDailyState();
    const id = setInterval(evaluateDailyState, 20000);
    return () => clearInterval(id);
  }, []);

  // Navigation & Modal State
  const [activeTab, setActiveTab] = useState('today'); // today | eisenhower | projects | habits | focus | eden | challenges | counters | atlas
  const [selectedProjectId, setSelectedProjectId] = useState(state.projects[0]?.id || 'proj_1');
  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [projectsExpandedInMenu, setProjectsExpandedInMenu] = useState(true);
  const [toast, setToast] = useState(null);
  const [quickCaptureOpen, setQuickCaptureOpen] = useState(false);
  const [newProjectModalOpen, setNewProjectModalOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  // Global Focus Timer State
  const [focusConfig, setFocusConfig] = useState({
    durationMinutes: 25,
    linkedTaskId: '',
    speciesId: 'carvalho',
    ambientSound: 'none',
    volume: 0.35,
  });
  const [focusRunning, setFocusRunning] = useState(false);
  const [focusElapsedSec, setFocusElapsedSec] = useState(0);
  const [completedSessionModal, setCompletedSessionModal] = useState(null);

  const showToast = (message) => {
    setToast({ id: Date.now(), message });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 2900 ? null : prev));
    }, 3100);
  };

  // Theme Tokens
  const isDark = state.theme === 'dark';
  const ui = isDark
    ? {
        canvas: 'bg-[#141619] text-[#F0F2F5]',
        surface: 'bg-[#1C1F24] border-[#2A2E35]',
        subtle: 'bg-[#252930]',
        hover: 'hover:bg-[#252930]',
        border: 'border-[#2A2E35]',
        muted: 'text-[#8F959E]',
        primary: 'bg-[#38A169] hover:bg-[#48BB78] text-[#141619] font-semibold',
        accent: 'text-[#48BB78]',
        gold: 'text-[#F59E0B]',
        input: 'bg-[#141619] border-[#2A2E35] text-[#F0F2F5] placeholder-[#646A73] focus:border-[#38A169]',
      }
    : {
        canvas: 'bg-[#F7F8FA] text-[#1F2329]',
        surface: 'bg-white border-[#EAECEF]',
        subtle: 'bg-[#F0F2F5]',
        hover: 'hover:bg-[#F5F6F8]',
        border: 'border-[#EAECEF]',
        muted: 'text-[#646A73]',
        primary: 'bg-[#246A4D] hover:bg-[#1E5840] text-white font-semibold',
        accent: 'text-[#246A4D]',
        gold: 'text-[#D97706]',
        input: 'bg-white border-[#E2E5E9] text-[#1F2329] placeholder-[#9AA0A8] focus:border-[#246A4D]',
      };

  // ==========================================================================
  // CORE GAMEPLAY & TREE MATRIX EVOLUTION LOGIC (6x6 -> 8x8 -> 10x10 -> 12x12)
  // ==========================================================================

  const plantTreeWithMatrixCheck = (prevState, newTree) => {
    const updatedTrees = [...prevState.trees, newTree];
    let nextGridSize = prevState.gridSize;
    let nextBadges = [...(prevState.earnedForestBadges || [])];
    let bonusXp = 0;
    let bonusSeeds = 0;
    let unlockedBadgeTitle = null;

    const currentStage = FOREST_STAGES.find((st) => st.gridSize === prevState.gridSize);
    if (currentStage && updatedTrees.length >= currentStage.capacity) {
      if (!nextBadges.includes(currentStage.badgeId)) {
        nextBadges.push(currentStage.badgeId);
        bonusXp += currentStage.bonusXp;
        bonusSeeds += currentStage.bonusSeeds;
        unlockedBadgeTitle = currentStage.badgeTitle;
      }
      if (currentStage.nextGridSize > prevState.gridSize) {
        nextGridSize = currentStage.nextGridSize;
      }
    }

    if (unlockedBadgeTitle) {
      setTimeout(() => {
        showToast(`🏆 Evolução da Floresta! "${unlockedBadgeTitle}" conquistada! Matriz expandida para ${nextGridSize}×${nextGridSize}! (+${bonusXp} XP · +${bonusSeeds} 🌱)`);
      }, 60);
    }

    return {
      trees: updatedTrees,
      gridSize: nextGridSize,
      earnedForestBadges: nextBadges,
      xp: prevState.xp + bonusXp,
      seeds: prevState.seeds + bonusSeeds,
    };
  };

  // ==========================================================================
  // SACRED BIG 3 ACTIONS
  // ==========================================================================

  const toggleBig3 = (pillarId) => {
    const today = todayISO();
    setState((prev) => {
      const curChecks = prev.big3?.checks || {};
      const curRewarded = prev.big3?.rewardedToday || {};
      const nextVal = !curChecks[pillarId];
      const shouldAward = nextVal && !curRewarded[pillarId];
      const pillar = SACRED_BIG_3.find((p) => p.id === pillarId);

      if (shouldAward) {
        setTimeout(() => showToast(`${pillar?.emoji} Big 3 (${pillar?.name}) protegido! +10 XP · +5 🌱`), 30);
      }

      return {
        ...prev,
        xp: prev.xp + (shouldAward ? 10 : 0),
        seeds: prev.seeds + (shouldAward ? 5 : 0),
        big3: {
          date: today,
          checks: { ...curChecks, [pillarId]: nextVal },
          rewardedToday: { ...curRewarded, [pillarId]: curRewarded[pillarId] || nextVal },
        },
      };
    });
  };

  const simulateMissedBig3Yesterday = () => {
    setState((prev) => {
      const checks = prev.big3?.checks || {};
      const missed = SACRED_BIG_3.filter((p) => !checks[p.id]);
      if (missed.length === 0) {
        showToast('Todos os 3 Big 3 estão marcados hoje! A floresta está totalmente protegida.');
        return prev;
      }

      const expiresAt = new Date(Date.now() + 24 * 3600 * 1000).toISOString();
      const addedEffects = missed.map((pillar, idx) => ({
        id: generateId('neg_sim'),
        x: Math.floor(Math.random() * prev.gridSize),
        y: Math.floor(Math.random() * prev.gridSize),
        effectType: pillar.effectType,
        title: pillar.effectName,
        reason: `Big 3 (${pillar.name}) não cumprido`,
        expiresAt,
      }));

      setTimeout(() => {
        showToast(`⚠️ ${addedEffects.length} condição(ões) negativa(s) surgiram na floresta por 24h!`);
      }, 30);

      return {
        ...prev,
        negativeEffects: [...prev.negativeEffects, ...addedEffects],
      };
    });
  };

  // ==========================================================================
  // DETRACTOR (BAD) HABITS ACTION
  // ==========================================================================

  const triggerDetractorHabit = (detractorId) => {
    const today = todayISO();
    setState((prev) => {
      const det = prev.detractorHabits.find((d) => d.id === detractorId);
      if (!det) return prev;

      const efInfo = NEGATIVE_EFFECT_CATALOG.find((x) => x.id === det.effectType) || NEGATIVE_EFFECT_CATALOG[0];
      const expiresAt = new Date(Date.now() + det.durationHours * 3600 * 1000).toISOString();

      const newEffect = {
        id: generateId('neg_det'),
        x: Math.floor(Math.random() * prev.gridSize),
        y: Math.floor(Math.random() * prev.gridSize),
        effectType: det.effectType,
        title: `${efInfo.name} (${det.durationHours}h)`,
        reason: `Hábito detrator: ${det.name}`,
        expiresAt,
      };

      setTimeout(() => {
        showToast(`⚠️ "${det.name}" registrado. ${efInfo.name} ativa na floresta por ${det.durationHours}h.`);
      }, 30);

      return {
        ...prev,
        negativeEffects: [...prev.negativeEffects, newEffect],
        detractorHabits: prev.detractorHabits.map((d) =>
          d.id === detractorId
            ? {
                ...d,
                todayCount: (d.lastDate === today ? d.todayCount : 0) + 1,
                totalCount: (d.totalCount || 0) + 1,
                lastDate: today,
              }
            : d
        ),
      };
    });
  };

  // ==========================================================================
  // POSITIVE HABITS TOGGLE
  // ==========================================================================

  const togglePositiveHabit = (habitId) => {
    const today = todayISO();
    setState((prev) => {
      const hab = prev.habits.find((h) => h.id === habitId);
      if (!hab) return prev;
      const nextDone = !hab.completedToday;
      const nextHistory = { ...(hab.history || {}) };
      if (nextDone) nextHistory[today] = true;
      else delete nextHistory[today];

      let streak = 0;
      for (let i = nextDone ? 0 : 1; nextHistory[offsetDateISO(-i)]; i++) streak++;

      const award = nextDone && !hab.rewardedToday;
      if (award) {
        setTimeout(() => showToast(`${hab.emoji} "${hab.name}" concluído! +10 XP · +6 🌱`), 30);
      }

      return {
        ...prev,
        xp: prev.xp + (award ? 10 : 0),
        seeds: prev.seeds + (award ? 6 : 0),
        habits: prev.habits.map((h) =>
          h.id === habitId
            ? {
                ...h,
                completedToday: nextDone,
                lastDate: today,
                history: nextHistory,
                streak,
                bestStreak: Math.max(h.bestStreak || 0, streak),
                rewardedToday: h.rewardedToday || nextDone,
              }
            : h
        ),
      };
    });
  };

  // ==========================================================================
  // TASK, EISENHOWER QUADRANT & KANBAN MUTATIONS
  // ==========================================================================

  const addTask = (input) => {
    const projId = input.projectId || state.projects[0]?.id || 'proj_1';
    const projSecs = state.sections.filter((s) => s.projectId === projId);
    const secId = input.sectionId || projSecs[0]?.id || '';
    const quadrant = input.quadrant || (input.priority === 'P1' ? 'Q1' : input.priority === 'P2' ? 'Q2' : input.priority === 'P3' ? 'Q3' : 'Q4');
    const priority = input.priority || (quadrant === 'Q1' ? 'P1' : quadrant === 'Q2' ? 'P2' : quadrant === 'Q3' ? 'P3' : 'P4');

    const newTask = {
      id: generateId('task'),
      title: input.title.trim(),
      notes: input.notes || '',
      projectId: projId,
      sectionId: secId,
      priority,
      quadrant,
      dueDate: input.dueDate !== undefined ? input.dueDate : todayISO(),
      duration: Number(input.duration) || 25,
      completed: false,
      rewardClaimed: false,
    };

    setState((prev) => ({ ...prev, tasks: [newTask, ...prev.tasks] }));
    showToast('Tarefa adicionada.');
  };

  const toggleTaskComplete = (taskId) => {
    setState((prev) => {
      const t = prev.tasks.find((x) => x.id === taskId);
      if (!t) return prev;
      const done = !t.completed;
      const award = done && !t.rewardClaimed;
      const projSecs = prev.sections.filter((s) => s.projectId === t.projectId);
      const nextSectionId = done ? projSecs[projSecs.length - 1]?.id || t.sectionId : projSecs[0]?.id || t.sectionId;

      if (award) {
        setTimeout(() => showToast('Tarefa concluída! +10 XP · +5 🌱'), 30);
      }

      return {
        ...prev,
        xp: prev.xp + (award ? 10 : 0),
        seeds: prev.seeds + (award ? 5 : 0),
        tasks: prev.tasks.map((x) =>
          x.id === taskId
            ? { ...x, completed: done, sectionId: nextSectionId, rewardClaimed: x.rewardClaimed || done }
            : x
        ),
      };
    });
  };

  const updateTask = (taskId, patch) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => {
        if (t.id !== taskId) return t;
        const updated = { ...t, ...patch };
        if (patch.quadrant && !patch.priority) {
          updated.priority = patch.quadrant === 'Q1' ? 'P1' : patch.quadrant === 'Q2' ? 'P2' : patch.quadrant === 'Q3' ? 'P3' : 'P4';
        }
        if (patch.priority && !patch.quadrant) {
          updated.quadrant = patch.priority === 'P1' ? 'Q1' : patch.priority === 'P2' ? 'Q2' : patch.priority === 'P3' ? 'Q3' : 'Q4';
        }
        if (patch.sectionId) {
          const sec = prev.sections.find((s) => s.id === patch.sectionId);
          if (sec && /conclu[ií]d|done/i.test(sec.title)) updated.completed = true;
          else if (sec) updated.completed = false;
        }
        return updated;
      }),
    }));
  };

  const deleteTask = (taskId) => {
    setState((prev) => ({ ...prev, tasks: prev.tasks.filter((t) => t.id !== taskId) }));
    showToast('Tarefa removida.');
  };

  // ==========================================================================
  // FOCUS TIMER LOOP
  // ==========================================================================

  const targetSeconds = focusConfig.durationMinutes * 60;

  const handleCompleteFocusSession = (actualSeconds) => {
    setFocusRunning(false);
    soundEngine.stop();
    setFocusConfig((c) => ({ ...c, ambientSound: 'none' }));

    const mins = Math.max(1, Math.round(actualSeconds / 60));
    const linkedTask = state.tasks.find((t) => t.id === focusConfig.linkedTaskId);
    const taskTitle = linkedTask ? linkedTask.title : 'Sessão de Foco';
    const earnedXp = mins;
    const earnedSeeds = Math.max(8, Math.round(mins * 0.6));

    const newSeedling = {
      id: generateId('seedling'),
      speciesId: focusConfig.speciesId,
      source: `Foco (${mins}m) · ${taskTitle}`,
      date: todayISO(),
    };

    setState((prev) => ({
      ...prev,
      xp: prev.xp + earnedXp,
      seeds: prev.seeds + earnedSeeds,
      nursery: [newSeedling, ...prev.nursery],
      focusSessions: [
        { id: generateId('fs'), date: todayISO(), minutes: mins, taskTitle, speciesId: focusConfig.speciesId },
        ...prev.focusSessions,
      ],
    }));

    setFocusElapsedSec(0);
    setCompletedSessionModal({
      minutes: mins,
      earnedXp,
      earnedSeeds,
      seedling: newSeedling,
      taskTitle,
    });
  };

  useEffect(() => {
    if (!focusRunning) return;
    const start = Date.now() - focusElapsedSec * 1000;
    let finished = false;
    const tick = () => {
      if (finished) return;
      const elapsed = Math.max(0, Math.floor((Date.now() - start) / 1000));
      if (elapsed >= targetSeconds) {
        finished = true;
        handleCompleteFocusSession(targetSeconds);
      } else {
        setFocusElapsedSec(elapsed);
      }
    };
    const interval = setInterval(tick, 250);
    return () => {
      finished = true;
      clearInterval(interval);
    };
  }, [focusRunning, targetSeconds]);

  const launchFocusForTask = (task) => {
    setFocusConfig((prev) => ({
      ...prev,
      durationMinutes: task.duration || 25,
      linkedTaskId: task.id,
    }));
    setFocusElapsedSec(0);
    setFocusRunning(true);
    setActiveTab('focus');
    showToast(`Focando em "${task.title}"`);
  };

  // ==========================================================================
  // DERIVED NAVIGATION & METRICS
  // ==========================================================================

  const levelInfo = useMemo(() => getLevelInfo(state.xp), [state.xp]);
  const today = todayISO();
  const todayTasksCount = state.tasks.filter((t) => !t.completed && t.dueDate && t.dueDate <= today).length;
  const openTasksCount = state.tasks.filter((t) => !t.completed).length;
  const big3DoneCount = SACRED_BIG_3.filter((p) => state.big3?.checks?.[p.id]).length;
  const habitsDoneCount = state.habits.filter((h) => h.completedToday).length;

  const sidebarItems = [
    { id: 'today', emoji: '☀️', label: 'Hoje', count: todayTasksCount },
    { id: 'eisenhower', emoji: '🎯', label: 'Matriz de Eisenhower', count: openTasksCount },
    { id: 'projects', emoji: '📁', label: 'Meus Projetos', isProjectsToggle: true },
    { id: 'habits', emoji: '🔥', label: 'Hábitos & Big 3', badge: `${big3DoneCount}/3` },
    { id: 'focus', emoji: '⏱️', label: 'Foco' },
    {
      id: 'eden',
      emoji: '🌲',
      label: 'Minha Floresta',
      badge: state.negativeEffects.length > 0 ? `⚠️${state.negativeEffects.length}` : `${state.trees.length}/${state.gridSize * state.gridSize}`,
    },
    { id: 'challenges', emoji: '🏆', label: 'Desafios' },
    { id: 'counters', emoji: '⏳', label: 'Contadores' },
    { id: 'atlas', emoji: '📖', label: 'Atlas Botânico' },
  ];

  const bottomTabs = [
    { id: 'today', emoji: '☀️', label: 'Hoje', count: todayTasksCount },
    { id: 'eisenhower', emoji: '🎯', label: 'Matriz' },
    { id: 'capture', emoji: '➕', label: 'Novo', isFab: true },
    { id: 'habits', emoji: '🔥', label: 'Hábitos', badge: `${habitsDoneCount}/${state.habits.length}` },
    { id: 'eden', emoji: '🌲', label: 'Floresta', alert: state.negativeEffects.length > 0 },
  ];

  const currentPageTitle = useMemo(() => {
    if (activeTab === 'projects') {
      const p = state.projects.find((x) => x.id === selectedProjectId);
      return p ? `${p.emoji} ${p.name}` : '📁 Meus Projetos';
    }
    const found = sidebarItems.find((x) => x.id === activeTab);
    return found ? `${found.emoji} ${found.label}` : '☀️ Hoje';
  }, [activeTab, selectedProjectId, state.projects, sidebarItems]);

  const renderSidebarContent = (collapsed = false, closeMobile = null) => (
    <div className="flex flex-col justify-between h-full py-3.5 px-2.5 overflow-y-auto">
      <div className="space-y-4">
        {/* Top Brand + Collapse/Expand Toggle */}
        <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between px-2'}`}>
          {!collapsed && (
            <div className="flex items-center gap-2">
              <span className="text-lg">🌱</span>
              <span className="font-bold text-sm tracking-tight">EDEN</span>
            </div>
          )}
          {!closeMobile ? (
            <button
              onClick={() => setSidebarExpanded((v) => !v)}
              className={`p-1.5 rounded-lg transition ${ui.hover} ${ui.muted}`}
              title={collapsed ? 'Expandir menu lateral' : 'Recolher menu lateral'}
            >
              <Menu className="w-4 h-4" />
            </button>
          ) : (
            <button onClick={closeMobile} className={`p-1.5 rounded-lg ${ui.hover}`}>
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* User Level & XP/Seeds Card */}
        {!collapsed && (
          <div className={`p-3 rounded-2xl border space-y-2 ${ui.surface}`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold">
                  Nv.{levelInfo.current.level} · {levelInfo.current.name}
                </p>
                <p className={`text-[11px] tabular-nums mt-0.5 ${ui.muted}`}>
                  {state.xp} XP · <span className={`font-semibold ${ui.accent}`}>{state.seeds} 🌱</span>
                </p>
              </div>
              <button
                onClick={() => setState((p) => ({ ...p, theme: p.theme === 'dark' ? 'light' : 'dark' }))}
                className={`p-1.5 rounded-xl ${ui.subtle}`}
                title="Alternar tema"
              >
                {isDark ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5" />}
              </button>
            </div>
            <div className={`w-full h-1.5 rounded-full overflow-hidden ${ui.subtle}`}>
              <div
                className={`h-full rounded-full transition-all duration-300 ${isDark ? 'bg-[#38A169]' : 'bg-[#246A4D]'}`}
                style={{ width: `${levelInfo.progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Primary Menu Items */}
        <nav className="space-y-0.5">
          {sidebarItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <div key={item.id}>
                <button
                  onClick={() => {
                    if (item.isProjectsToggle) {
                      setActiveTab('projects');
                      if (!collapsed) setProjectsExpandedInMenu((v) => !v);
                    } else {
                      setActiveTab(item.id);
                    }
                    closeMobile && closeMobile();
                  }}
                  title={collapsed ? item.label : undefined}
                  className={`w-full flex items-center ${collapsed ? 'justify-center px-2 py-2.5' : 'justify-between px-3 py-2'} rounded-xl text-[13.5px] transition ${
                    active
                      ? isDark
                        ? 'bg-[#38A169]/15 text-[#48BB78] font-semibold'
                        : 'bg-[#246A4D]/10 text-[#246A4D] font-semibold'
                      : ui.hover
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="text-base leading-none shrink-0">{item.emoji}</span>
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </span>

                  {!collapsed && (
                    <span className="flex items-center gap-1.5 shrink-0">
                      {item.badge && (
                        <span className={`text-[10.5px] px-1.5 py-0.5 rounded-full font-semibold tabular-nums ${ui.subtle}`}>
                          {item.badge}
                        </span>
                      )}
                      {item.count > 0 && <span className={`text-xs tabular-nums ${ui.muted}`}>{item.count}</span>}
                      {item.isProjectsToggle && (
                        <ChevronRight
                          className={`w-3.5 h-3.5 transition-transform ${ui.muted} ${projectsExpandedInMenu ? 'rotate-90' : ''}`}
                        />
                      )}
                    </span>
                  )}
                </button>

                {/* Nested Project List */}
                {item.isProjectsToggle && !collapsed && projectsExpandedInMenu && (
                  <div className="pl-5 pr-1 py-1 space-y-0.5">
                    {state.projects.map((proj) => {
                      const isProjActive = activeTab === 'projects' && selectedProjectId === proj.id;
                      const openCount = state.tasks.filter((t) => t.projectId === proj.id && !t.completed).length;
                      return (
                        <button
                          key={proj.id}
                          onClick={() => {
                            setSelectedProjectId(proj.id);
                            setActiveTab('projects');
                            closeMobile && closeMobile();
                          }}
                          className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition ${
                            isProjActive ? `font-semibold ${ui.accent} ${ui.subtle}` : `${ui.muted} ${ui.hover}`
                          }`}
                        >
                          <span className="flex items-center gap-2 truncate">
                            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: proj.color }} />
                            <span className="truncate">{proj.name}</span>
                          </span>
                          {openCount > 0 && <span className="text-[11px] tabular-nums">{openCount}</span>}
                        </button>
                      );
                    })}
                    <button
                      onClick={() => {
                        closeMobile && closeMobile();
                        setNewProjectModalOpen(true);
                      }}
                      className={`w-full flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs ${ui.accent} ${ui.hover}`}
                    >
                      <Plus className="w-3 h-3" />
                      <span>Novo Projeto</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Bottom Reset All Statistics Trigger */}
      <div className={`pt-3 border-t ${ui.border}`}>
        <button
          onClick={() => {
            closeMobile && closeMobile();
            setResetConfirmOpen(true);
          }}
          title="Zerar Estatísticas"
          className={`w-full flex items-center ${collapsed ? 'justify-center px-2' : 'gap-2.5 px-3'} py-2 rounded-xl text-xs transition ${ui.muted} hover:text-rose-500`}
        >
          <RotateCcw className="w-3.5 h-3.5 shrink-0" />
          {!collapsed && <span>Zerar Estatísticas</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div
      className={`min-h-screen flex transition-colors duration-200 ${ui.canvas}`}
      style={{ fontFamily: "'Inter', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        .tabular-nums { font-variant-numeric: tabular-nums; }
        @keyframes gentleSway {
          0%, 100% { transform: rotate(-1deg); }
          50% { transform: rotate(1deg); }
        }
        .animate-sway { transform-origin: bottom center; animation: gentleSway 5.5s ease-in-out infinite; }
      `}</style>

      {/* DESKTOP COLLAPSIBLE SIDEBAR */}
      <aside
        className={`hidden md:block shrink-0 border-r transition-all duration-200 ${
          sidebarExpanded ? 'w-64' : 'w-16'
        } ${ui.surface}`}
      >
        <div className="sticky top-0 h-screen">{renderSidebarContent(!sidebarExpanded, null)}</div>
      </aside>

      {/* MOBILE SLIDE-OVER DRAWER */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div onClick={() => setMobileDrawerOpen(false)} className="fixed inset-0 bg-black/40 backdrop-blur-xs" />
          <aside className={`relative z-10 w-68 max-w-[82vw] h-full border-r shadow-2xl ${ui.surface}`}>
            {renderSidebarContent(false, () => setMobileDrawerOpen(false))}
          </aside>
        </div>
      )}

      {/* MAIN CONTENT SHELL */}
      <div className="flex-1 flex flex-col min-w-0 pb-24">
        {/* TOP HEADER */}
        <header
          className={`sticky top-0 z-30 border-b px-4 md:px-6 h-13 flex items-center justify-between backdrop-blur-md ${
            isDark ? 'bg-[#141619]/90 border-[#2A2E35]' : 'bg-[#F7F8FA]/90 border-[#EAECEF]'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => setMobileDrawerOpen(true)}
              className={`md:hidden p-1.5 -ml-1.5 rounded-xl transition ${ui.hover}`}
              aria-label="Abrir menu lateral"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-semibold text-[15px] tracking-tight truncate">{currentPageTitle}</span>
          </div>

          <div className="flex items-center gap-2">
            {focusRunning && (
              <button
                onClick={() => setActiveTab('focus')}
                className={`px-3 py-1 rounded-full text-xs font-semibold tabular-nums flex items-center gap-1.5 ${ui.primary}`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                <span>
                  {Math.floor(Math.max(0, targetSeconds - focusElapsedSec) / 60)
                    .toString()
                    .padStart(2, '0')}
                  :
                  {(Math.max(0, targetSeconds - focusElapsedSec) % 60).toString().padStart(2, '0')}
                </span>
              </button>
            )}

            <button
              onClick={() => setActiveTab('eden')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold tabular-nums ${ui.subtle}`}
            >
              <span>🌱</span>
              <span>{state.seeds}</span>
              <span className={`ml-1 ${ui.muted}`}>
                ({state.trees.length}/{state.gridSize * state.gridSize})
              </span>
              {state.negativeEffects.length > 0 && (
                <span className="ml-1 text-rose-500 font-bold">⚠️{state.negativeEffects.length}</span>
              )}
            </button>

            <button
              onClick={() => setState((p) => ({ ...p, theme: p.theme === 'dark' ? 'light' : 'dark' }))}
              className={`p-1.5 rounded-xl transition ${ui.hover}`}
              title="Alternar tema"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* ACTIVE VIEW */}
        <main className="flex-1 w-full">
          {activeTab === 'today' && (
            <TodayFirstPageView
              state={state}
              ui={ui}
              onToggleBig3={toggleBig3}
              onSimulateMissedBig3={simulateMissedBig3Yesterday}
              onToggleHabit={togglePositiveHabit}
              onAddTask={addTask}
              onToggleTask={toggleTaskComplete}
              onUpdateTask={updateTask}
              onDeleteTask={deleteTask}
              onLaunchFocus={launchFocusForTask}
              onNavigate={setActiveTab}
              onOpenProject={(projId) => {
                setSelectedProjectId(projId);
                setActiveTab('projects');
              }}
            />
          )}

          {activeTab === 'eisenhower' && (
            <EisenhowerMatrixView
              state={state}
              ui={ui}
              onAddTask={addTask}
              onToggleTask={toggleTaskComplete}
              onUpdateTask={updateTask}
              onDeleteTask={deleteTask}
              onLaunchFocus={launchFocusForTask}
            />
          )}

          {activeTab === 'projects' && (
            <ProjectsKanbanWorkspace
              state={state}
              setState={setState}
              selectedProjectId={selectedProjectId}
              onSelectProject={setSelectedProjectId}
              ui={ui}
              onAddTask={addTask}
              onToggleTask={toggleTaskComplete}
              onUpdateTask={updateTask}
              onDeleteTask={deleteTask}
              onLaunchFocus={launchFocusForTask}
              onOpenNewProject={() => setNewProjectModalOpen(true)}
              showToast={showToast}
            />
          )}

          {activeTab === 'habits' && (
            <HabitsAndDetractorsView
              state={state}
              setState={setState}
              ui={ui}
              onToggleBig3={toggleBig3}
              onSimulateMissedBig3={simulateMissedBig3Yesterday}
              onToggleHabit={togglePositiveHabit}
              onTriggerDetractor={triggerDetractorHabit}
              showToast={showToast}
            />
          )}

          {activeTab === 'focus' && (
            <ForestFocusTimerView
              state={state}
              ui={ui}
              isDark={isDark}
              focusConfig={focusConfig}
              setFocusConfig={setFocusConfig}
              focusRunning={focusRunning}
              setFocusRunning={setFocusRunning}
              focusElapsedSec={focusElapsedSec}
              setFocusElapsedSec={setFocusElapsedSec}
              targetSeconds={targetSeconds}
              onCompleteSession={handleCompleteFocusSession}
              showToast={showToast}
            />
          )}

          {activeTab === 'eden' && (
            <MyForestTreesOnlyView
              state={state}
              setState={setState}
              ui={ui}
              isDark={isDark}
              plantTreeWithMatrixCheck={plantTreeWithMatrixCheck}
              showToast={showToast}
            />
          )}

          {activeTab === 'challenges' && (
            <ProductiveChallengesView
              state={state}
              setState={setState}
              ui={ui}
              showToast={showToast}
            />
          )}

          {activeTab === 'counters' && (
            <DaysSinceCountersView
              state={state}
              setState={setState}
              ui={ui}
              showToast={showToast}
            />
          )}

          {activeTab === 'atlas' && (
            <EdenAtlasView
              state={state}
              setState={setState}
              ui={ui}
              showToast={showToast}
              onNavigate={setActiveTab}
            />
          )}
        </main>
      </div>

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      <nav
        className={`fixed bottom-0 inset-x-0 md:hidden z-40 border-t px-2 py-1.5 flex items-center justify-around backdrop-blur-lg ${
          isDark ? 'bg-[#1C1F24]/95 border-[#2A2E35]' : 'bg-white/95 border-[#EAECEF]'
        }`}
      >
        {bottomTabs.map((tab) => {
          if (tab.isFab) {
            return (
              <button
                key="fab"
                onClick={() => setQuickCaptureOpen(true)}
                className={`-mt-5 w-11 h-11 rounded-full flex items-center justify-center shadow-lg transition active:scale-95 ${ui.primary}`}
                title="Nova tarefa"
              >
                <Plus className="w-5 h-5" />
              </button>
            );
          }

          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 py-1 px-3 rounded-xl transition ${
                active ? `${ui.accent} font-semibold` : ui.muted
              }`}
            >
              <span className="text-lg leading-none">{tab.emoji}</span>
              <span className="text-[11px]">{tab.label}</span>
              {tab.count > 0 && (
                <span className="absolute top-0.5 right-1.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[#D1453B] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                  {tab.count}
                </span>
              )}
              {tab.alert && <span className="absolute top-1 right-2 w-2 h-2 rounded-full bg-rose-500 animate-ping" />}
            </button>
          );
        })}
      </nav>

      {/* QUICK CAPTURE MODAL */}
      {quickCaptureOpen && (
        <QuickCaptureModal
          projects={state.projects}
          ui={ui}
          onClose={() => setQuickCaptureOpen(false)}
          onAdd={(data) => {
            addTask(data);
            setQuickCaptureOpen(false);
          }}
        />
      )}

      {/* NEW PROJECT MODAL */}
      {newProjectModalOpen && (
        <NewProjectModal
          ui={ui}
          onClose={() => setNewProjectModalOpen(false)}
          onCreate={({ name, emoji, color }) => {
            const id = generateId('proj');
            setState((prev) => ({
              ...prev,
              projects: [...prev.projects, { id, name: name.trim(), emoji, color }],
              sections: [
                ...prev.sections,
                { id: `${id}_s1`, projectId: id, title: 'Seção 1 · A Fazer' },
                { id: `${id}_s2`, projectId: id, title: 'Seção 2 · Em Andamento' },
                { id: `${id}_s3`, projectId: id, title: 'Seção 3 · Concluído' },
              ],
            }));
            setSelectedProjectId(id);
            setActiveTab('projects');
            setNewProjectModalOpen(false);
            showToast(`Projeto "${name.trim()}" criado.`);
          }}
        />
      )}

      {/* FOCUS SESSION COMPLETED MODAL */}
      {completedSessionModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className={`max-w-sm w-full rounded-3xl border p-6 text-center shadow-2xl ${ui.surface}`}>
            <p className={`text-xs font-semibold tabular-nums ${ui.gold}`}>
              +{completedSessionModal.earnedXp} XP · +{completedSessionModal.earnedSeeds} 🌱
            </p>
            <h3 className="text-lg font-bold mt-1">Árvore cultivada!</h3>
            <p className={`text-xs mt-1 ${ui.muted}`}>
              {completedSessionModal.minutes} min em <em>{completedSessionModal.taskTitle}</em>
            </p>
            <div className="my-4 flex justify-center">
              <svg width="96" height="96" viewBox="-45 -95 90 110">
                <BotanicalTreeSVG speciesId={completedSessionModal.seedling.speciesId} scale={1.05} />
              </svg>
            </div>
            <div className="flex gap-2.5">
              <button onClick={() => setCompletedSessionModal(null)} className={`flex-1 py-2.5 rounded-xl text-xs font-medium ${ui.subtle}`}>
                Guardar Muda
              </button>
              <button
                onClick={() => {
                  setCompletedSessionModal(null);
                  setActiveTab('eden');
                }}
                className={`flex-1 py-2.5 rounded-xl text-xs ${ui.primary}`}
              >
                Plantar na Floresta
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RESET ALL STATISTICS CONFIRMATION MODAL */}
      {resetConfirmOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className={`max-w-sm w-full rounded-2xl border p-5 space-y-3.5 shadow-xl ${ui.surface}`}>
            <h3 className="font-bold text-base">Zerar Todas as Estatísticas?</h3>
            <p className={`text-xs leading-relaxed ${ui.muted}`}>
              Isso redefinirá XP, Nível, Árvores, Badges, Streaks e Tarefas de exemplo (Exemplo #1 a #6) para o estado inicial zerado com 50 Sementes iniciais.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setResetConfirmOpen(false)} className={`px-3.5 py-1.5 rounded-xl text-xs ${ui.subtle}`}>
                Cancelar
              </button>
              <button
                onClick={() => {
                  const fresh = createZeroedInitialState();
                  fresh.theme = state.theme;
                  setState(fresh);
                  setSelectedProjectId(fresh.projects[0].id);
                  setResetConfirmOpen(false);
                  showToast('Todas as estatísticas foram zeradas!');
                }}
                className="px-4 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
              >
                Confirmar Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST */}
      {toast && (
        <div className="fixed bottom-20 md:bottom-6 right-4 md:right-8 z-50">
          <div
            className={`px-4 py-2.5 rounded-full shadow-lg border text-xs font-medium flex items-center gap-2 ${
              isDark ? 'bg-[#1C1F24] border-[#2A2E35] text-[#F0F2F5]' : 'bg-[#1F2329] border-[#1F2329] text-white'
            }`}
          >
            <span>✨</span>
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 6. SACRED BIG 3 BAR COMPONENT
// ============================================================================

function SacredBig3Bar({ big3, ui, onToggleBig3, onSimulateMissed }) {
  const checks = big3?.checks || {};
  const doneCount = SACRED_BIG_3.filter((p) => checks[p.id]).length;
  const allProtected = doneCount === 3;

  return (
    <section className={`p-4 rounded-2xl border space-y-3 ${ui.surface}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-sm">🏛️</span>
          <h2 className="text-xs font-bold uppercase tracking-wider">
            Big 3 Sagrados ({doneCount}/3)
          </h2>
          <span
            className={`text-[10.5px] px-2 py-0.5 rounded-full font-semibold ${
              allProtected ? 'bg-[#38A169]/15 text-[#38A169]' : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
            }`}
          >
            {allProtected ? '🛡️ Floresta Protegida' : '⚠️ Falha gera efeito negativo 24h'}
          </span>
        </div>
        <button
          type="button"
          onClick={onSimulateMissed}
          className={`text-[11px] px-2.5 py-1 rounded-lg transition ${ui.subtle} ${ui.muted} hover:opacity-100`}
        >
          Simular falha de ontem
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {SACRED_BIG_3.map((pillar) => {
          const checked = Boolean(checks[pillar.id]);
          return (
            <button
              key={pillar.id}
              type="button"
              onClick={() => onToggleBig3(pillar.id)}
              className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2.5 transition ${
                checked ? 'border-[#38A169]/50 bg-[#38A169]/10' : `${ui.border} ${ui.hover}`
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-xl leading-none">{pillar.emoji}</span>
                <div className="min-w-0">
                  <p className={`text-xs font-bold truncate ${checked ? ui.accent : ''}`}>{pillar.name}</p>
                  <p className={`text-[10.5px] truncate ${ui.muted}`}>
                    {checked ? '✓ Protegido hoje' : `Sem check → ${pillar.effectName}`}
                  </p>
                </div>
              </div>

              <div
                className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition ${
                  checked ? ui.primary : `border-[1.75px] ${ui.border}`
                }`}
              >
                {checked && <Check className="w-3 h-3 stroke-[3]" />}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

// ============================================================================
// 7. FIRST PAGE: ☀️ HOJE (TODOIST STYLE + BIG 3 + RESUMO DOS HÁBITOS)
// ============================================================================

function TodayFirstPageView({
  state,
  ui,
  onToggleBig3,
  onSimulateMissedBig3,
  onToggleHabit,
  onAddTask,
  onToggleTask,
  onUpdateTask,
  onDeleteTask,
  onLaunchFocus,
  onNavigate,
  onOpenProject,
}) {
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const today = todayISO();
  const formattedDate = new Date().toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const todayTasks = state.tasks.filter((t) => !t.completed && t.dueDate && t.dueDate <= today);
  const completedTodayTasks = state.tasks.filter((t) => t.completed);
  const selectedTask = state.tasks.find((t) => t.id === selectedTaskId);

  const totalHabits = state.habits.length;
  const doneHabits = state.habits.filter((h) => h.completedToday).length;
  const habitPct = totalHabits > 0 ? Math.round((doneHabits / totalHabits) * 100) : 0;

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 pt-6 md:pt-8 space-y-6">
      {/* Header */}
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">☀️ Hoje</h1>
          <p className={`text-xs capitalize mt-1 tabular-nums ${ui.muted}`}>
            {formattedDate} · {todayTasks.length} {todayTasks.length === 1 ? 'tarefa pendente' : 'tarefas pendentes'}
          </p>
        </div>
        <button
          onClick={() => onNavigate('eisenhower')}
          className={`px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 ${ui.subtle} ${ui.hover}`}
        >
          <span>🎯</span>
          <span>Matriz de Eisenhower</span>
        </button>
      </div>

      {/* 1. SACRED BIG 3 */}
      <SacredBig3Bar
        big3={state.big3}
        ui={ui}
        onToggleBig3={onToggleBig3}
        onSimulateMissed={onSimulateMissedBig3}
      />

      {/* 2. RESUMO DOS HÁBITOS NA PRIMEIRA PÁGINA */}
      <section className={`p-4 rounded-2xl border space-y-3 ${ui.surface}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm">🔥</span>
            <h2 className="text-xs font-bold uppercase tracking-wider">
              Resumo dos Hábitos ({doneHabits}/{totalHabits})
            </h2>
          </div>
          <button
            onClick={() => onNavigate('habits')}
            className={`text-xs font-semibold ${ui.accent} hover:underline`}
          >
            Gerenciar hábitos →
          </button>
        </div>

        {/* Completion Progress Bar */}
        <div className="space-y-1">
          <div className="flex justify-between text-[11px] tabular-nums">
            <span className={ui.muted}>Progresso diário</span>
            <span className="font-semibold">{habitPct}%</span>
          </div>
          <div className={`w-full h-2 rounded-full overflow-hidden ${ui.subtle}`}>
            <div
              className={`h-full rounded-full transition-all duration-300 ${ui.primary.split(' ')[0]}`}
              style={{ width: `${habitPct}%` }}
            />
          </div>
        </div>

        {/* 1-Click Habit Checkboxes */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
          {state.habits.map((hab) => {
            const done = Boolean(hab.completedToday);
            return (
              <button
                key={hab.id}
                type="button"
                onClick={() => onToggleHabit(hab.id)}
                className={`p-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition ${
                  done ? 'border-[#38A169]/40 bg-[#38A169]/10' : `${ui.border} ${ui.hover}`
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-base leading-none">{hab.emoji}</span>
                  <div className="min-w-0">
                    <p className={`text-xs font-semibold truncate ${done ? 'line-through opacity-60' : ''}`}>
                      {hab.name}
                    </p>
                    <p className={`text-[10.5px] tabular-nums ${ui.muted}`}>
                      🔥 {hab.streak} {hab.streak === 1 ? 'dia' : 'dias'}
                    </p>
                  </div>
                </div>
                <div
                  className={`w-4.5 h-4.5 rounded-full flex items-center justify-center shrink-0 transition ${
                    done ? ui.primary : `border-[1.75px] ${ui.border}`
                  }`}
                >
                  {done && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. TODOIST-STYLE TASK LIST */}
      <section className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs font-bold uppercase tracking-wider">Tarefas de Hoje</h2>
        </div>

        <div className={`border-t ${ui.border}`}>
          {todayTasks.length === 0 ? (
            <p className={`text-sm py-8 text-center ${ui.muted}`}>
              Todas as tarefas de hoje foram concluídas!
            </p>
          ) : (
            todayTasks.map((task) => (
              <TodoistTaskRow
                key={task.id}
                task={task}
                projects={state.projects}
                ui={ui}
                onToggle={onToggleTask}
                onSelect={setSelectedTaskId}
                onLaunchFocus={onLaunchFocus}
                onOpenProject={onOpenProject}
              />
            ))
          )}
        </div>

        <TodoistInlineQuickAdd
          projects={state.projects}
          sections={state.sections}
          ui={ui}
          defaultDueDate={today}
          onAdd={onAddTask}
        />

        {completedTodayTasks.length > 0 && (
          <div className="pt-4">
            <p className={`text-xs font-semibold mb-2 px-1 ${ui.muted}`}>
              Concluídas ({completedTodayTasks.length})
            </p>
            <div className={`border-t opacity-70 ${ui.border}`}>
              {completedTodayTasks.map((task) => (
                <TodoistTaskRow
                  key={task.id}
                  task={task}
                  projects={state.projects}
                  ui={ui}
                  onToggle={onToggleTask}
                  onSelect={setSelectedTaskId}
                  onLaunchFocus={onLaunchFocus}
                  onOpenProject={onOpenProject}
                />
              ))}
            </div>
          </div>
        )}
      </section>

      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          projects={state.projects}
          sections={state.sections}
          ui={ui}
          onClose={() => setSelectedTaskId(null)}
          onUpdate={(patch) => onUpdateTask(selectedTask.id, patch)}
          onDelete={() => {
            onDeleteTask(selectedTask.id);
            setSelectedTaskId(null);
          }}
          onLaunchFocus={() => {
            setSelectedTaskId(null);
            onLaunchFocus(selectedTask);
          }}
        />
      )}
    </div>
  );
}

function TodoistTaskRow({ task, projects, ui, onToggle, onSelect, onLaunchFocus, onOpenProject }) {
  const project = projects.find((p) => p.id === task.projectId);
  const prio = PRIORITY_MAP[task.priority] || PRIORITY_MAP.P3;

  return (
    <div className={`group flex items-start justify-between gap-3 py-3 px-2 border-b transition ${ui.border} ${ui.hover}`}>
      <div className="flex items-start gap-3 min-w-0 flex-1">
        <button
          onClick={() => onToggle(task.id)}
          className={`mt-0.5 w-[18px] h-[18px] rounded-full border-[1.75px] flex items-center justify-center shrink-0 transition ${
            task.completed ? 'bg-[#246A4D] border-[#246A4D] text-white' : prio.ring
          }`}
          aria-label="Concluir tarefa"
        >
          {task.completed && <Check className="w-2.5 h-2.5 stroke-[3]" />}
        </button>

        <div onClick={() => onSelect(task.id)} className="min-w-0 flex-1 cursor-pointer">
          <p className={`text-[14px] font-medium leading-snug ${task.completed ? 'line-through opacity-50' : ''}`}>
            {task.title}
          </p>
          <div className={`flex flex-wrap items-center gap-2 mt-1 text-[11px] ${ui.muted}`}>
            <span className={`px-1.5 py-0.2 rounded font-semibold ${prio.badge}`}>{task.quadrant || 'Q2'}</span>
            {project && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenProject && onOpenProject(project.id);
                }}
                className="inline-flex items-center gap-1 hover:underline"
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: project.color }} />
                <span>{project.name}</span>
              </button>
            )}
            {task.dueDate && task.dueDate !== todayISO() && <span>· 📅 {task.dueDate}</span>}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shrink-0">
        {!task.completed && (
          <button
            onClick={() => onLaunchFocus(task)}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1 ${ui.accent} ${ui.hover}`}
          >
            <Play className="w-3 h-3" />
            <span>Focar</span>
          </button>
        )}
        <button onClick={() => onSelect(task.id)} className={`p-1.5 rounded-lg ${ui.muted} ${ui.hover}`}>
          <MoreHorizontal className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

function TodoistInlineQuickAdd({ projects, sections, ui, defaultProjectId, defaultSectionId, defaultDueDate = todayISO(), onAdd }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [projectId, setProjectId] = useState(defaultProjectId || projects[0]?.id || '');
  const [sectionId, setSectionId] = useState(defaultSectionId || '');
  const [priority, setPriority] = useState('P2');
  const [dueDate, setDueDate] = useState(defaultDueDate);

  const activeProjId = defaultProjectId || projectId;
  const availableSections = sections.filter((s) => s.projectId === activeProjId);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd({
      title,
      projectId: activeProjId,
      sectionId: defaultSectionId || sectionId || availableSections[0]?.id || '',
      priority,
      dueDate,
    });
    setTitle('');
    setOpen(false);
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className={`w-full flex items-center gap-2 py-2.5 px-2 text-[13.5px] font-medium transition ${ui.muted} hover:opacity-100`}
      >
        <Plus className={`w-4 h-4 ${ui.accent}`} />
        <span>Adicionar tarefa</span>
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={`mt-2 p-3.5 rounded-2xl border space-y-2.5 ${ui.surface}`}>
      <input
        autoFocus
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Nome da tarefa..."
        className="w-full bg-transparent text-sm font-medium outline-none"
      />
      <div className="flex flex-wrap items-center gap-2 pt-1">
        {!defaultProjectId && (
          <select
            value={projectId}
            onChange={(e) => {
              setProjectId(e.target.value);
              setSectionId('');
            }}
            className={`px-2.5 py-1.5 rounded-lg border text-xs ${ui.input}`}
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.emoji} {p.name}
              </option>
            ))}
          </select>
        )}
        <select value={priority} onChange={(e) => setPriority(e.target.value)} className={`px-2.5 py-1.5 rounded-lg border text-xs ${ui.input}`}>
          <option value="P1">🔴 Q1 · Urgente & Importante</option>
          <option value="P2">🟠 Q2 · Importante, Não Urgente</option>
          <option value="P3">🔵 Q3 · Urgente, Não Importante</option>
          <option value="P4">⚪ Q4 · Nem Urgente, Nem Importante</option>
        </select>
        <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={`px-2.5 py-1.5 rounded-lg border text-xs ${ui.input}`} />
      </div>
      <div className={`flex justify-end gap-2 pt-2 border-t ${ui.border}`}>
        <button type="button" onClick={() => setOpen(false)} className={`px-3 py-1.5 rounded-lg text-xs font-medium ${ui.subtle}`}>
          Cancelar
        </button>
        <button type="submit" className={`px-3.5 py-1.5 rounded-lg text-xs ${ui.primary}`}>
          Adicionar
        </button>
      </div>
    </form>
  );
}

// ============================================================================
// 8. DEDICATED EISENHOWER MATRIX SECTION (🎯 MATRIZ DE EISENHOWER)
// ============================================================================

function EisenhowerMatrixView({ state, ui, onAddTask, onToggleTask, onUpdateTask, onDeleteTask, onLaunchFocus }) {
  const [quickTitles, setQuickTitles] = useState({ Q1: '', Q2: '', Q3: '', Q4: '' });
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [showCompleted, setShowCompleted] = useState(false);

  const handleQuickAddInQuadrant = (e, q) => {
    e.preventDefault();
    const val = quickTitles[q.id]?.trim();
    if (!val) return;
    onAddTask({
      title: val,
      priority: q.priority,
      quadrant: q.id,
      dueDate: todayISO(),
    });
    setQuickTitles((prev) => ({ ...prev, [q.id]: '' }));
  };

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 pt-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">🎯 Matriz de Eisenhower</h1>
          <p className={`text-xs mt-1 ${ui.muted}`}>
            Priorize por Urgência × Importância. Arraste ou mova tarefas entre os 4 quadrantes.
          </p>
        </div>
        <button
          onClick={() => setShowCompleted((v) => !v)}
          className={`px-3 py-1.5 rounded-xl text-xs font-medium ${ui.subtle}`}
        >
          {showCompleted ? 'Ocultar concluídas' : 'Mostrar concluídas'}
        </button>
      </div>

      {/* 2x2 Quadrant Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {EISENHOWER_QUADRANTS.map((q) => {
          const qTasks = state.tasks.filter((t) => {
            const taskQ = t.quadrant || (t.priority === 'P1' ? 'Q1' : t.priority === 'P2' ? 'Q2' : t.priority === 'P3' ? 'Q3' : 'Q4');
            if (taskQ !== q.id) return false;
            return showCompleted ? true : !t.completed;
          });
          const prio = PRIORITY_MAP[q.priority];

          return (
            <div
              key={q.id}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (draggedTaskId) {
                  onUpdateTask(draggedTaskId, { quadrant: q.id, priority: q.priority });
                  setDraggedTaskId(null);
                }
              }}
              className={`rounded-2xl border border-t-4 ${q.accentBorder} p-4 flex flex-col justify-between gap-3 min-h-[260px] ${ui.surface}`}
            >
              <div className="space-y-3">
                {/* Quadrant Header */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-base">{q.emoji}</span>
                      <h2 className={`text-sm font-bold ${q.accentText}`}>
                        {q.id} · {q.title}
                      </h2>
                    </div>
                    <p className={`text-[11px] mt-0.5 ${ui.muted}`}>{q.subtitle}</p>
                  </div>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full tabular-nums ${ui.subtle}`}>
                    {qTasks.length}
                  </span>
                </div>

                {/* Tasks inside Quadrant */}
                <div className={`divide-y border-t ${ui.border}`}>
                  {qTasks.length === 0 ? (
                    <p className={`text-xs py-6 text-center ${ui.muted}`}>Nenhuma tarefa neste quadrante.</p>
                  ) : (
                    qTasks.map((task) => (
                      <div
                        key={task.id}
                        draggable
                        onDragStart={() => setDraggedTaskId(task.id)}
                        className="py-2.5 flex items-center justify-between gap-2 cursor-grab active:cursor-grabbing"
                      >
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <button
                            onClick={() => onToggleTask(task.id)}
                            className={`w-4 h-4 rounded-full border-[1.75px] flex items-center justify-center shrink-0 transition ${
                              task.completed ? 'bg-[#246A4D] border-[#246A4D] text-white' : prio.ring
                            }`}
                          >
                            {task.completed && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                          </button>
                          <span className={`text-xs font-medium truncate ${task.completed ? 'line-through opacity-50' : ''}`}>
                            {task.title}
                          </span>
                        </div>

                        {/* Quick Move Quadrant Selector + Focus */}
                        <div className="flex items-center gap-1 shrink-0">
                          <select
                            value={q.id}
                            onChange={(e) => {
                              const nextQ = e.target.value;
                              const nextP = EISENHOWER_QUADRANTS.find((x) => x.id === nextQ)?.priority || 'P2';
                              onUpdateTask(task.id, { quadrant: nextQ, priority: nextP });
                            }}
                            className={`px-1.5 py-0.5 rounded border text-[10.5px] font-semibold ${ui.input}`}
                            title="Mover para outro quadrante"
                          >
                            <option value="Q1">Q1</option>
                            <option value="Q2">Q2</option>
                            <option value="Q3">Q3</option>
                            <option value="Q4">Q4</option>
                          </select>
                          {!task.completed && (
                            <button
                              onClick={() => onLaunchFocus(task)}
                              className={`p-1 rounded ${ui.accent} ${ui.hover}`}
                              title="Iniciar Foco"
                            >
                              <Play className="w-3 h-3" />
                            </button>
                          )}
                          <button
                            onClick={() => onDeleteTask(task.id)}
                            className={`p-1 rounded ${ui.muted} hover:text-rose-500`}
                            title="Excluir"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Inline Add in Quadrant */}
              <form onSubmit={(e) => handleQuickAddInQuadrant(e, q)} className="flex gap-1.5 pt-2">
                <input
                  type="text"
                  value={quickTitles[q.id]}
                  onChange={(e) => setQuickTitles((prev) => ({ ...prev, [q.id]: e.target.value }))}
                  placeholder={`+ Adicionar em ${q.id}...`}
                  className={`flex-1 px-2.5 py-1.5 rounded-xl border text-xs outline-none ${ui.input}`}
                />
                <button type="submit" className={`px-3 py-1.5 rounded-xl text-xs ${ui.primary}`}>
                  +
                </button>
              </form>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// 9. MEUS PROJETOS COM KANBAN POR SEÇÕES (TODOIST STYLE)
// ============================================================================

function ProjectsKanbanWorkspace({
  state,
  setState,
  selectedProjectId,
  onSelectProject,
  ui,
  onAddTask,
  onToggleTask,
  onUpdateTask,
  onDeleteTask,
  onLaunchFocus,
  onOpenNewProject,
  showToast,
}) {
  const [addingSection, setAddingSection] = useState(false);
  const [newSectionTitle, setNewSectionTitle] = useState('');
  const [draggedTaskId, setDraggedTaskId] = useState(null);

  const currentProject = state.projects.find((p) => p.id === selectedProjectId) || state.projects[0];
  const projectSections = state.sections.filter((s) => s.projectId === currentProject?.id);
  const projectTasks = state.tasks.filter((t) => t.projectId === currentProject?.id);

  const handleAddSection = (e) => {
    e.preventDefault();
    if (!newSectionTitle.trim() || !currentProject) return;
    setState((prev) => ({
      ...prev,
      sections: [...prev.sections, { id: generateId('sec'), projectId: currentProject.id, title: newSectionTitle.trim() }],
    }));
    setNewSectionTitle('');
    setAddingSection(false);
    showToast('Seção criada.');
  };

  return (
    <div className="px-4 md:px-6 pt-5 space-y-5">
      {/* Project Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {state.projects.map((proj) => (
            <button
              key={proj.id}
              onClick={() => onSelectProject(proj.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap flex items-center gap-1.5 transition ${
                proj.id === currentProject?.id ? ui.primary : ui.subtle
              }`}
            >
              <span>{proj.emoji}</span>
              <span>{proj.name}</span>
            </button>
          ))}
          <button
            onClick={onOpenNewProject}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap flex items-center gap-1 border border-dashed ${ui.border} ${ui.muted}`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Novo Projeto</span>
          </button>
        </div>
      </div>

      {/* Kanban Columns */}
      <div className="flex items-start gap-4 overflow-x-auto pb-6 min-h-[65vh]">
        {projectSections.map((sec, idx) => {
          const secTasks = projectTasks.filter((t) => t.sectionId === sec.id);
          const prevSec = projectSections[idx - 1];
          const nextSec = projectSections[idx + 1];

          return (
            <div
              key={sec.id}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (draggedTaskId) {
                  onUpdateTask(draggedTaskId, { sectionId: sec.id });
                  setDraggedTaskId(null);
                }
              }}
              className={`w-72 sm:w-80 shrink-0 rounded-2xl p-3 space-y-2.5 ${ui.subtle}`}
            >
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-xs font-bold">{sec.title}</h3>
                  <span className={`text-xs tabular-nums ${ui.muted}`}>{secTasks.length}</span>
                </div>
              </div>

              <div className="space-y-2">
                {secTasks.map((task) => {
                  const prio = PRIORITY_MAP[task.priority] || PRIORITY_MAP.P3;
                  return (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={() => setDraggedTaskId(task.id)}
                      className={`p-3.5 rounded-xl border shadow-2xs cursor-grab active:cursor-grabbing ${ui.surface}`}
                    >
                      <div className="flex items-start gap-2.5">
                        <button
                          onClick={() => onToggleTask(task.id)}
                          className={`mt-0.5 w-4 h-4 rounded-full border-[1.75px] flex items-center justify-center shrink-0 transition ${
                            task.completed ? 'bg-[#246A4D] border-[#246A4D] text-white' : prio.ring
                          }`}
                        >
                          {task.completed && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                        </button>
                        <div className="min-w-0 flex-1">
                          <p className={`text-[13px] font-medium leading-snug ${task.completed ? 'line-through opacity-50' : ''}`}>
                            {task.title}
                          </p>
                          <p className={`text-[11px] mt-1 ${ui.muted}`}>{task.quadrant || 'Q2'}</p>
                        </div>
                        <button onClick={() => onDeleteTask(task.id)} className={`p-1 rounded ${ui.muted} hover:text-rose-500`}>
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>

                      <div className={`flex items-center justify-between mt-3 pt-2 border-t text-[11px] ${ui.border}`}>
                        <button onClick={() => onLaunchFocus(task)} className={`font-semibold flex items-center gap-1 ${ui.accent}`}>
                          <Play className="w-3 h-3" /> {task.duration || 25}m
                        </button>
                        <div className="flex items-center gap-1">
                          {prevSec && (
                            <button onClick={() => onUpdateTask(task.id, { sectionId: prevSec.id })} className={`p-1 rounded ${ui.hover} ${ui.muted}`}>
                              <ArrowLeft className="w-3 h-3" />
                            </button>
                          )}
                          {nextSec && (
                            <button onClick={() => onUpdateTask(task.id, { sectionId: nextSec.id })} className={`p-1 rounded ${ui.hover} ${ui.muted}`}>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <TodoistInlineQuickAdd
                projects={state.projects}
                sections={state.sections}
                ui={ui}
                defaultProjectId={currentProject?.id}
                defaultSectionId={sec.id}
                onAdd={onAddTask}
              />
            </div>
          );
        })}

        {/* Add Section */}
        <div className="w-72 shrink-0">
          {addingSection ? (
            <form onSubmit={handleAddSection} className={`p-3.5 rounded-2xl border space-y-2.5 ${ui.surface}`}>
              <input
                autoFocus
                type="text"
                value={newSectionTitle}
                onChange={(e) => setNewSectionTitle(e.target.value)}
                placeholder="Nome da seção..."
                className={`w-full px-3 py-2 rounded-xl border text-xs outline-none ${ui.input}`}
              />
              <div className="flex gap-2">
                <button type="submit" className={`px-3.5 py-1.5 rounded-lg text-xs ${ui.primary}`}>
                  Adicionar
                </button>
                <button type="button" onClick={() => setAddingSection(false)} className={`px-3 py-1.5 rounded-lg text-xs ${ui.subtle}`}>
                  Cancelar
                </button>
              </div>
            </form>
          ) : (
            <button
              onClick={() => setAddingSection(true)}
              className={`w-full py-3 px-4 rounded-2xl border border-dashed text-xs font-semibold flex items-center gap-2 transition ${ui.border} ${ui.muted}`}
            >
              <Plus className="w-4 h-4" />
              <span>Adicionar seção</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 10. HÁBITOS, BIG 3 & HÁBITOS DETRATORES (🔥 HÁBITOS & BIG 3)
// ============================================================================

function HabitsAndDetractorsView({
  state,
  setState,
  ui,
  onToggleBig3,
  onSimulateMissedBig3,
  onToggleHabit,
  onTriggerDetractor,
  showToast,
}) {
  const [newHabName, setNewHabName] = useState('');
  const [newHabEmoji, setNewHabEmoji] = useState('✨');

  const [newDetName, setNewDetName] = useState('');
  const [newDetEffect, setNewDetEffect] = useState('gray_smoke');
  const [newDetHours, setNewDetHours] = useState(24);

  const handleAddHabit = (e) => {
    e.preventDefault();
    if (!newHabName.trim()) return;
    setState((prev) => ({
      ...prev,
      habits: [
        {
          id: generateId('hab'),
          name: newHabName.trim(),
          emoji: newHabEmoji,
          streak: 0,
          bestStreak: 0,
          history: {},
          completedToday: false,
          rewardedToday: false,
        },
        ...prev.habits,
      ],
    }));
    setNewHabName('');
    showToast('Hábito positivo adicionado.');
  };

  const handleAddDetractor = (e) => {
    e.preventDefault();
    if (!newDetName.trim()) return;
    const ef = NEGATIVE_EFFECT_CATALOG.find((x) => x.id === newDetEffect);
    setState((prev) => ({
      ...prev,
      detractorHabits: [
        {
          id: generateId('det'),
          name: newDetName.trim(),
          emoji: ef?.emoji || '⚠️',
          effectType: newDetEffect,
          durationHours: Number(newDetHours) || 24,
          todayCount: 0,
          totalCount: 0,
          lastDate: todayISO(),
        },
        ...prev.detractorHabits,
      ],
    }));
    setNewDetName('');
    showToast('Hábito detrator adicionado.');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 pt-6 space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">🔥 Hábitos & Big 3</h1>
        <p className={`text-xs mt-1 ${ui.muted}`}>
          Cultive hábitos positivos, proteja os Big 3 e registre recaídas em hábitos detratores.
        </p>
      </div>

      {/* SACRED BIG 3 */}
      <SacredBig3Bar
        big3={state.big3}
        ui={ui}
        onToggleBig3={onToggleBig3}
        onSimulateMissed={onSimulateMissedBig3}
      />

      {/* POSITIVE HABITS */}
      <section className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider">🌱 Hábitos Positivos</h2>

        <form onSubmit={handleAddHabit} className={`p-3 rounded-2xl border flex gap-2 ${ui.surface}`}>
          <select value={newHabEmoji} onChange={(e) => setNewHabEmoji(e.target.value)} className={`px-2.5 py-2 rounded-xl border text-base ${ui.input}`}>
            {['✨', '📖', '🧘', '💧', '✍️', '🌿', '🎯'].map((em) => (
              <option key={em} value={em}>
                {em}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={newHabName}
            onChange={(e) => setNewHabName(e.target.value)}
            placeholder="Novo hábito positivo..."
            className={`flex-1 px-3 py-2 rounded-xl border text-xs outline-none ${ui.input}`}
          />
          <button type="submit" className={`px-4 py-2 rounded-xl text-xs ${ui.primary}`}>
            Adicionar
          </button>
        </form>

        <div className={`border-t ${ui.border}`}>
          {state.habits.map((hab) => {
            const done = Boolean(hab.completedToday);
            return (
              <div key={hab.id} className={`py-3 px-2 border-b flex items-center justify-between gap-3 ${ui.border}`}>
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    onClick={() => onToggleHabit(hab.id)}
                    className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition ${
                      done ? ui.primary : 'border-[1.75px] border-[#38A169]'
                    }`}
                  >
                    {done && <Check className="w-3 h-3 stroke-[3]" />}
                  </button>
                  <span className="text-base">{hab.emoji}</span>
                  <div>
                    <p className={`text-sm font-medium ${done ? 'line-through opacity-50' : ''}`}>{hab.name}</p>
                    <p className={`text-xs tabular-nums ${ui.muted}`}>🔥 {hab.streak} dias seguidos</p>
                  </div>
                </div>
                <button
                  onClick={() => setState((p) => ({ ...p, habits: p.habits.filter((x) => x.id !== hab.id) }))}
                  className={`p-1.5 rounded-lg ${ui.muted}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* DETRACTOR (BAD) HABITS */}
      <section className="space-y-3">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-rose-500">
            ⚠️ Hábitos Detratores (Hábitos Ruins)
          </h2>
          <p className={`text-xs mt-1 ${ui.muted}`}>
            Marque se você praticou algum hábito detrator. Isso adiciona uma condição negativa temporária na sua floresta.
          </p>
        </div>

        <form onSubmit={handleAddDetractor} className={`p-3.5 rounded-2xl border flex flex-wrap gap-2 ${ui.surface}`}>
          <input
            type="text"
            value={newDetName}
            onChange={(e) => setNewDetName(e.target.value)}
            placeholder="Ex: Fumar, Açúcar, Procrastinar..."
            className={`flex-1 min-w-[160px] px-3 py-2 rounded-xl border text-xs outline-none ${ui.input}`}
          />
          <select value={newDetEffect} onChange={(e) => setNewDetEffect(e.target.value)} className={`px-2.5 py-2 rounded-xl border text-xs ${ui.input}`}>
            {NEGATIVE_EFFECT_CATALOG.map((ef) => (
              <option key={ef.id} value={ef.id}>
                {ef.emoji} {ef.name}
              </option>
            ))}
          </select>
          <select value={newDetHours} onChange={(e) => setNewDetHours(Number(e.target.value))} className={`px-2.5 py-2 rounded-xl border text-xs ${ui.input}`}>
            <option value={12}>12h na floresta</option>
            <option value={24}>24h na floresta</option>
            <option value={48}>48h na floresta</option>
            <option value={72}>72h na floresta</option>
          </select>
          <button type="submit" className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs">
            Adicionar
          </button>
        </form>

        <div className="space-y-2.5">
          {state.detractorHabits.map((det) => {
            const ef = NEGATIVE_EFFECT_CATALOG.find((x) => x.id === det.effectType);
            const todayCount = det.lastDate === todayISO() ? det.todayCount : 0;
            return (
              <div key={det.id} className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${ui.surface}`}>
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center text-lg shrink-0">
                    {det.emoji}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold truncate">{det.name}</p>
                      {todayCount > 0 && (
                        <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-500 font-bold tabular-nums">
                          {todayCount}x hoje
                        </span>
                      )}
                    </div>
                    <p className={`text-xs mt-0.5 ${ui.muted}`}>
                      Efeito: {ef?.name} por <strong>{det.durationHours}h</strong> · Total registrado: {det.totalCount || 0}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => onTriggerDetractor(det.id)}
                    className="px-3 py-2 rounded-xl border border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-300 text-xs font-semibold flex items-center gap-1.5 transition"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Marcar recaída</span>
                  </button>
                  <button
                    onClick={() =>
                      setState((p) => ({
                        ...p,
                        detractorHabits: p.detractorHabits.filter((x) => x.id !== det.id),
                      }))
                    }
                    className={`p-1.5 rounded-lg ${ui.muted}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

// ============================================================================
// 11. FOREST FOCUS TIMER (⏱️ FOCO)
// ============================================================================

function ForestFocusTimerView({
  state,
  ui,
  isDark,
  focusConfig,
  setFocusConfig,
  focusRunning,
  setFocusRunning,
  focusElapsedSec,
  setFocusElapsedSec,
  targetSeconds,
  onCompleteSession,
  showToast,
}) {
  const displaySeconds = Math.max(0, targetSeconds - focusElapsedSec);
  const mins = Math.floor(displaySeconds / 60).toString().padStart(2, '0');
  const secs = (displaySeconds % 60).toString().padStart(2, '0');

  const progressRatio = Math.min(1, focusElapsedSec / Math.max(1, targetSeconds));
  const growthStage =
    progressRatio < 0.15 ? 0 : progressRatio < 0.4 ? 1 : progressRatio < 0.7 ? 2 : progressRatio < 0.95 ? 3 : 4;

  const handleSoundChange = (soundType) => {
    setFocusConfig((prev) => ({ ...prev, ambientSound: soundType }));
    soundEngine.play(soundType, focusConfig.volume);
  };

  return (
    <div className="max-w-md mx-auto px-4 pt-8 flex flex-col items-center text-center space-y-5">
      <p className={`text-xs font-medium ${ui.muted}`}>
        Conclua a sessão para germinar uma nova árvore para sua floresta
      </p>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <select
          disabled={focusRunning}
          value={focusConfig.speciesId}
          onChange={(e) => setFocusConfig((c) => ({ ...c, speciesId: e.target.value }))}
          className={`px-3.5 py-1.5 rounded-full border text-xs font-medium outline-none ${ui.input}`}
        >
          {TREE_SPECIES.filter((s) => state.unlockedSpecies.includes(s.id)).map((s) => (
            <option key={s.id} value={s.id}>
              {s.emoji} {s.name}
            </option>
          ))}
        </select>

        <select
          disabled={focusRunning}
          value={focusConfig.linkedTaskId}
          onChange={(e) => setFocusConfig((c) => ({ ...c, linkedTaskId: e.target.value }))}
          className={`px-3.5 py-1.5 rounded-full border text-xs font-medium max-w-[200px] truncate outline-none ${ui.input}`}
        >
          <option value="">🎯 Sessão livre</option>
          {state.tasks
            .filter((t) => !t.completed)
            .map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
        </select>
      </div>

      {/* Circular Ring */}
      <div className="relative w-[260px] h-[260px] flex items-center justify-center">
        <svg className="w-[260px] h-[260px] -rotate-90" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="55" fill="none" stroke={isDark ? '#2A2E35' : '#EAECEF'} strokeWidth="4" />
          <circle
            cx="60"
            cy="60"
            r="55"
            fill="none"
            stroke={isDark ? '#38A169' : '#246A4D'}
            strokeWidth="4"
            strokeDasharray={`${progressRatio * 345.57} 345.57`}
            strokeLinecap="round"
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <svg width="115" height="110" viewBox="-45 -95 90 110" className={focusRunning ? 'animate-sway' : ''}>
            <BotanicalTreeSVG speciesId={focusConfig.speciesId} scale={1.1} stage={growthStage} />
          </svg>
        </div>
      </div>

      <div className="text-5xl font-bold tabular-nums tracking-tight">
        {mins}:{secs}
      </div>

      {!focusRunning && (
        <div className="flex justify-center gap-1.5">
          {[15, 25, 50, 90].map((preset) => (
            <button
              key={preset}
              onClick={() => {
                setFocusConfig((c) => ({ ...c, durationMinutes: preset }));
                setFocusElapsedSec(0);
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold tabular-nums transition ${
                focusConfig.durationMinutes === preset ? ui.primary : ui.subtle
              }`}
            >
              {preset}m
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center gap-3">
        {!focusRunning ? (
          <button
            onClick={() => setFocusRunning(true)}
            className={`px-10 py-3.5 rounded-full text-sm shadow-md transition active:scale-95 ${ui.primary}`}
          >
            {focusElapsedSec > 0 ? 'Retomar' : 'Plantar'}
          </button>
        ) : (
          <>
            <button onClick={() => setFocusRunning(false)} className={`px-5 py-2.5 rounded-full text-xs font-semibold ${ui.subtle}`}>
              Pausar
            </button>
            <button onClick={() => onCompleteSession(Math.max(60, focusElapsedSec))} className={`px-5 py-2.5 rounded-full text-xs ${ui.primary}`}>
              Concluir
            </button>
            <button
              onClick={() => {
                setFocusRunning(false);
                setFocusElapsedSec(0);
                soundEngine.stop();
                showToast('Sessão cancelada.');
              }}
              className={`px-4 py-2.5 rounded-full text-xs ${ui.muted}`}
            >
              Cancelar
            </button>
          </>
        )}
      </div>

      {/* Ambient Sounds */}
      <div className="pt-2 flex flex-wrap justify-center gap-1.5">
        {[
          { id: 'none', label: '🔇 Silêncio' },
          { id: 'rain', label: '🌧️ Chuva' },
          { id: 'wind', label: '🍃 Brisa' },
          { id: 'stream', label: '💧 Riacho' },
          { id: 'brown', label: '🎧 Foco Profundo' },
        ].map((snd) => (
          <button
            key={snd.id}
            onClick={() => handleSoundChange(snd.id)}
            className={`px-3 py-1 rounded-full text-xs transition ${
              focusConfig.ambientSound === snd.id ? ui.primary : ui.subtle
            }`}
          >
            {snd.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// 12. MINHA FLORESTA — ONLY TREES, DYNAMIC 6x6->8x8->10x10->12x12 & BADGES
// ============================================================================

function MyForestTreesOnlyView({ state, setState, ui, isDark, plantTreeWithMatrixCheck, showToast }) {
  const [selectedTile, setSelectedTile] = useState(null);
  const [selectedSpeciesId, setSelectedSpeciesId] = useState('carvalho');
  const [selectedNurseryId, setSelectedNurseryId] = useState('');

  const capacity = state.gridSize * state.gridSize;
  const treeCount = state.trees.length;
  const fillPct = Math.min(100, Math.round((treeCount / capacity) * 100));
  const currentStage = FOREST_STAGES.find((s) => s.gridSize === state.gridSize) || FOREST_STAGES[0];

  const findNextFreeTile = () => {
    const occupied = new Set(state.trees.map((t) => `${t.x},${t.y}`));
    for (let x = 0; x < state.gridSize; x++) {
      for (let y = 0; y < state.gridSize; y++) {
        if (!occupied.has(`${x},${y}`)) return { x, y };
      }
    }
    return null;
  };

  const plantAtCoordinates = (gx, gy) => {
    const existing = state.trees.find((t) => t.x === gx && t.y === gy);
    if (existing) {
      setSelectedTile({ x: gx, y: gy });
      return;
    }

    // 1. Check if planting from Focus Nursery seedling
    const nurseryItem = state.nursery.find((n) => n.id === selectedNurseryId);
    if (nurseryItem) {
      const sp = TREE_SPECIES.find((s) => s.id === nurseryItem.speciesId);
      const newTree = {
        id: generateId('tree'),
        speciesId: nurseryItem.speciesId,
        x: gx,
        y: gy,
        plantedAt: todayISO(),
        title: sp?.name || 'Árvore',
      };
      setState((prev) => {
        const evolved = plantTreeWithMatrixCheck(prev, newTree);
        return {
          ...prev,
          ...evolved,
          nursery: prev.nursery.filter((n) => n.id !== nurseryItem.id),
        };
      });
      setSelectedNurseryId('');
      showToast(`${sp?.name} plantada na parcela (${gx + 1}, ${gy + 1})!`);
      return;
    }

    // 2. Otherwise plant using Seeds
    const sp = TREE_SPECIES.find((s) => s.id === selectedSpeciesId) || TREE_SPECIES[0];
    if (state.seeds < sp.seedCost) {
      showToast(`Sementes insuficientes (necessário ${sp.seedCost} 🌱).`);
      return;
    }

    const newTree = {
      id: generateId('tree'),
      speciesId: sp.id,
      x: gx,
      y: gy,
      plantedAt: todayISO(),
      title: sp.name,
    };

    setState((prev) => {
      const evolved = plantTreeWithMatrixCheck(prev, newTree);
      return {
        ...prev,
        ...evolved,
        seeds: evolved.seeds - sp.seedCost,
      };
    });
    showToast(`${sp.name} plantada!`);
  };

  const handleQuickPlantNextSlot = () => {
    const tile = findNextFreeTile();
    if (!tile) {
      showToast('Todas as parcelas estão preenchidas!');
      return;
    }
    plantAtCoordinates(tile.x, tile.y);
  };

  const selectedTree = selectedTile
    ? state.trees.find((t) => t.x === selectedTile.x && t.y === selectedTile.y)
    : null;

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 pt-5 space-y-5">
      {/* Matrix Expansion & Progress Header */}
      <div className={`p-4 rounded-2xl border space-y-3 ${ui.surface}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold flex items-center gap-2">
              <span>🌲 Matriz da Floresta: {state.gridSize}×{state.gridSize}</span>
              <span className={`text-xs px-2.5 py-0.5 rounded-full tabular-nums ${ui.subtle}`}>
                {treeCount}/{capacity} árvores ({fillPct}%)
              </span>
            </h2>
            <p className={`text-xs mt-0.5 ${ui.muted}`}>
              Apenas árvores habitam sua floresta. Ao completar {capacity} árvores, a matriz evolui para{' '}
              <strong>
                {currentStage.nextGridSize}×{currentStage.nextGridSize}
              </strong>{' '}
              e libera uma insígnia permanente!
            </p>
          </div>

          <button onClick={handleQuickPlantNextSlot} className={`px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 ${ui.primary}`}>
            <Plus className="w-3.5 h-3.5" />
            <span>+1 Árvore Rápida</span>
          </button>
        </div>

        <div className={`w-full h-2.5 rounded-full overflow-hidden ${ui.subtle}`}>
          <div className="h-full bg-[#38A169] transition-all duration-300" style={{ width: `${fillPct}%` }} />
        </div>

        {/* Active Negative Conditions Alert Strip */}
        {state.negativeEffects.length > 0 && (
          <div className="pt-2 flex flex-wrap gap-2">
            {state.negativeEffects.map((ef) => (
              <span
                key={ef.id}
                className="text-[11px] px-2.5 py-1 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-300 font-semibold flex items-center gap-1.5"
              >
                <span>⚠️ {ef.title}</span>
                <span className="opacity-75">· {ef.reason}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Species & Nursery Selector Strip */}
      <div className={`p-3.5 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${ui.surface}`}>
        <div className="flex flex-wrap items-center gap-2">
          <span className={`text-xs font-semibold ${ui.muted}`}>Espécie para plantar:</span>
          <select
            value={selectedSpeciesId}
            onChange={(e) => {
              setSelectedSpeciesId(e.target.value);
              setSelectedNurseryId('');
            }}
            className={`px-3 py-1.5 rounded-xl border text-xs font-medium ${ui.input}`}
          >
            {TREE_SPECIES.filter((s) => state.unlockedSpecies.includes(s.id)).map((s) => (
              <option key={s.id} value={s.id}>
                {s.emoji} {s.name} ({s.seedCost} 🌱)
              </option>
            ))}
          </select>

          {state.nursery.length > 0 && (
            <select
              value={selectedNurseryId}
              onChange={(e) => setSelectedNurseryId(e.target.value)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-medium ${ui.input}`}
            >
              <option value="">Usar sementes ({state.seeds} 🌱)</option>
              {state.nursery.map((n) => (
                <option key={n.id} value={n.id}>
                  🌱 Muda gratuita: {TREE_SPECIES.find((s) => s.id === n.speciesId)?.name}
                </option>
              ))}
            </select>
          )}
        </div>
        <span className={`text-xs ${ui.muted}`}>Clique em qualquer parcela verde livre para plantar</span>
      </div>

      {/* 2.5D Isometric Forest Canvas (ONLY TREES + ACTIVE NEGATIVE EFFECTS) */}
      <div
        className={`rounded-3xl border p-4 flex flex-col items-center justify-center ${
          isDark ? 'bg-[#171A1F] border-[#2A2E35]' : 'bg-[#EFF1EC] border-[#EAECEF]'
        }`}
      >
        <IsometricTreesOnlySVG
          gridSize={state.gridSize}
          trees={state.trees}
          negativeEffects={state.negativeEffects}
          isDark={isDark}
          selectedTile={selectedTile}
          onTileClick={plantAtCoordinates}
        />
      </div>

      {/* Selected Tree Inspector */}
      {selectedTree && (
        <div className={`p-4 rounded-2xl border flex items-center justify-between gap-4 ${ui.surface}`}>
          <div className="flex items-center gap-3">
            <svg width="56" height="56" viewBox="-45 -95 90 110">
              <BotanicalTreeSVG speciesId={selectedTree.speciesId} scale={0.95} />
            </svg>
            <div>
              <h3 className="font-bold text-sm">{selectedTree.title}</h3>
              <p className={`text-xs ${ui.muted}`}>
                Parcela ({selectedTree.x + 1}, {selectedTree.y + 1}) · Plantada em {selectedTree.plantedAt}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              setState((prev) => ({
                ...prev,
                trees: prev.trees.filter((t) => t.id !== selectedTree.id),
              }));
              setSelectedTile(null);
              showToast('Árvore removida da parcela.');
            }}
            className="px-3 py-1.5 rounded-xl text-xs text-rose-500 hover:bg-rose-500/10"
          >
            Remover
          </button>
        </div>
      )}

      {/* FOREST EVOLUTION BADGES GALLERY */}
      <section className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider">🏅 Insígnias de Evolução da Matriz</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {FOREST_STAGES.map((st) => {
            const unlocked = (state.earnedForestBadges || []).includes(st.badgeId);
            return (
              <div
                key={st.badgeId}
                className={`p-4 rounded-2xl border space-y-1.5 transition ${
                  unlocked ? 'border-[#38A169]/50 bg-[#38A169]/10' : `${ui.surface} opacity-65`
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl">{unlocked ? st.badgeEmoji : '🔒'}</span>
                  <span className="text-[10.5px] font-bold tabular-nums">
                    {st.gridSize}×{st.gridSize} ({st.capacity})
                  </span>
                </div>
                <p className="text-xs font-bold">{st.badgeTitle}</p>
                <p className={`text-[11px] leading-snug ${ui.muted}`}>{st.badgeDesc}</p>
                <p className={`text-[10.5px] font-semibold tabular-nums pt-1 ${ui.gold}`}>
                  +{st.bonusXp} XP · +{st.bonusSeeds} 🌱
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function IsometricTreesOnlySVG({ gridSize, trees, negativeEffects = [], isDark, selectedTile, onTileClick }) {
  const tileW = gridSize <= 6 ? 64 : gridSize <= 8 ? 50 : gridSize <= 10 ? 40 : 34;
  const tileH = tileW / 2;
  const paddingX = gridSize * (tileW / 2) + 40;
  const paddingY = 80;
  const svgWidth = gridSize * tileW + 80;
  const svgHeight = gridSize * tileH + 140;

  const toIso = (gx, gy) => ({
    x: paddingX + (gx - gy) * (tileW / 2),
    y: paddingY + (gx + gy) * (tileH / 2),
  });

  const sortedTiles = [];
  for (let gx = 0; gx < gridSize; gx++) {
    for (let gy = 0; gy < gridSize; gy++) {
      sortedTiles.push({ gx, gy, depth: gx + gy });
    }
  }
  sortedTiles.sort((a, b) => a.depth - b.depth);

  const treeScale = gridSize <= 6 ? 0.92 : gridSize <= 8 ? 0.74 : gridSize <= 10 ? 0.6 : 0.5;

  return (
    <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-auto max-h-[470px] select-none">
      {sortedTiles.map(({ gx, gy }) => {
        const { x, y } = toIso(gx, gy);
        const isSelected = selectedTile && selectedTile.x === gx && selectedTile.y === gy;
        const checker = (gx + gy) % 2 === 0;
        const topFill = isSelected
          ? '#D97706'
          : isDark
          ? checker ? '#23362B' : '#1E2F25'
          : checker ? '#82A671' : '#769966';
        const leftFill = isDark ? '#16241C' : '#5A7B4C';
        const rightFill = isDark ? '#111C16' : '#4A683E';
        const thickness = Math.max(6, Math.round(tileH * 0.34));

        const ptsTop = `${x},${y - tileH / 2} ${x + tileW / 2},${y} ${x},${y + tileH / 2} ${x - tileW / 2},${y}`;
        const ptsLeft = `${x - tileW / 2},${y} ${x},${y + tileH / 2} ${x},${y + tileH / 2 + thickness} ${x - tileW / 2},${y + thickness}`;
        const ptsRight = `${x + tileW / 2},${y} ${x},${y + tileH / 2} ${x},${y + tileH / 2 + thickness} ${x + tileW / 2},${y + thickness}`;

        return (
          <g key={`tile_${gx}_${gy}`} onClick={() => onTileClick && onTileClick(gx, gy)} className="cursor-pointer hover:opacity-90">
            <polygon points={ptsLeft} fill={leftFill} />
            <polygon points={ptsRight} fill={rightFill} />
            <polygon points={ptsTop} fill={topFill} stroke={isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.25)'} strokeWidth="0.7" />
          </g>
        );
      })}

      {sortedTiles.map(({ gx, gy }) => {
        const { x, y } = toIso(gx, gy);
        const tree = trees.find((t) => t.x === gx && t.y === gy);
        const neg = negativeEffects.find((e) => e.x % gridSize === gx && e.y % gridSize === gy);
        const isSelected = selectedTile && selectedTile.x === gx && selectedTile.y === gy;

        return (
          <g key={`tree_${gx}_${gy}`} onClick={() => onTileClick && onTileClick(gx, gy)} className="cursor-pointer">
            {tree && <BotanicalTreeSVG speciesId={tree.speciesId} x={x} y={y} scale={treeScale} selected={isSelected} />}
            {neg && <ForestNegativeEffectSVG effectType={neg.effectType} x={x} y={y} />}
          </g>
        );
      })}
    </svg>
  );
}

// ============================================================================
// 13. DESAFIOS, CONTADORES, ATLAS BOTÂNICO & MODAIS
// ============================================================================

function ProductiveChallengesView({ state, setState, ui, showToast }) {
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({ title: '', days: 14 });
  const today = todayISO();

  const checkInToday = (challengeId) => {
    setState((prev) => {
      const ch = prev.challenges.find((c) => c.id === challengeId);
      if (!ch || ch.completedDates.includes(today)) return prev;

      const nextDates = [...ch.completedDates, today];
      const completedAll = nextDates.length >= ch.days && !ch.rewardClaimed;
      const xpGain = completedAll ? ch.xpReward : 15;
      const seedGain = completedAll ? ch.seedReward : 5;

      if (completedAll) {
        setTimeout(() => showToast(`🏆 Desafio concluído! +${ch.xpReward} XP · +${ch.seedReward} 🌱`), 30);
      } else {
        setTimeout(() => showToast(`✓ Dia ${nextDates.length}/${ch.days} registrado! +15 XP`), 30);
      }

      return {
        ...prev,
        xp: prev.xp + xpGain,
        seeds: prev.seeds + seedGain,
        challenges: prev.challenges.map((c) =>
          c.id === challengeId
            ? { ...c, completedDates: nextDates, rewardClaimed: c.rewardClaimed || completedAll }
            : c
        ),
      };
    });
  };

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 pt-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">🏆 Desafios</h1>
          <p className={`text-xs mt-1 ${ui.muted}`}>Jornadas diárias estruturadas com recompensas.</p>
        </div>
        <button onClick={() => setCreateOpen(true)} className={`px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 ${ui.primary}`}>
          <Plus className="w-3.5 h-3.5" />
          <span>Novo Desafio</span>
        </button>
      </div>

      <div className="space-y-3">
        {state.challenges.map((ch) => {
          const doneToday = ch.completedDates.includes(today);
          const currentDays = Math.min(ch.days, ch.completedDates.length);
          const isFinished = currentDays >= ch.days;

          return (
            <div key={ch.id} className={`p-5 rounded-2xl border space-y-4 ${ui.surface}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className={`w-11 h-11 rounded-2xl flex items-center justify-center text-2xl shrink-0 ${ui.subtle}`}>
                    {ch.emoji}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-base">{ch.title}</h3>
                      <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${ui.subtle}`}>
                        {ch.days} dias
                      </span>
                    </div>
                    <p className={`text-xs mt-1 ${ui.muted}`}>{ch.description}</p>
                  </div>
                </div>
                <button
                  onClick={() => setState((p) => ({ ...p, challenges: p.challenges.filter((x) => x.id !== ch.id) }))}
                  className={`p-1.5 rounded-lg ${ui.muted}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold tabular-nums">
                    Progresso: {currentDays}/{ch.days} dias
                  </span>
                  <span className={`text-[11px] font-semibold tabular-nums ${ui.gold}`}>
                    +{ch.xpReward} XP · +{ch.seedReward} 🌱
                  </span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {Array.from({ length: ch.days }, (_, idx) => (
                    <div
                      key={idx}
                      className={`h-2.5 flex-1 min-w-[10px] max-w-[24px] rounded-full ${
                        idx < currentDays ? 'bg-[#38A169]' : ui.subtle
                      }`}
                    />
                  ))}
                </div>
              </div>

              {!isFinished && (
                <button
                  disabled={doneToday}
                  onClick={() => checkInToday(ch.id)}
                  className={`w-full py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition ${
                    doneToday ? `${ui.subtle} ${ui.muted}` : ui.primary
                  }`}
                >
                  <Check className="w-4 h-4" />
                  <span>{doneToday ? '✓ Dia de Hoje Registrado' : '✓ Registrar Dia de Hoje'}</span>
                </button>
              )}
            </div>
          );
        })}
      </div>

      {createOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className={`max-w-sm w-full rounded-2xl border p-5 space-y-3 ${ui.surface}`}>
            <h3 className="font-bold text-base">🏆 Novo Desafio</h3>
            <input
              autoFocus
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Nome do desafio..."
              className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${ui.input}`}
            />
            <select value={form.days} onChange={(e) => setForm({ ...form, days: Number(e.target.value) })} className={`w-full px-3 py-2 rounded-xl border text-xs ${ui.input}`}>
              {[7, 14, 21, 30].map((d) => (
                <option key={d} value={d}>
                  {d} dias
                </option>
              ))}
            </select>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setCreateOpen(false)} className={`px-3 py-1.5 rounded-xl text-xs ${ui.subtle}`}>
                Cancelar
              </button>
              <button
                onClick={() => {
                  if (!form.title.trim()) return;
                  setState((prev) => ({
                    ...prev,
                    challenges: [
                      {
                        id: generateId('ch'),
                        emoji: '🏆',
                        title: form.title.trim(),
                        description: `Desafio pessoal de ${form.days} dias.`,
                        days: form.days,
                        completedDates: [],
                        xpReward: form.days * 15,
                        seedReward: form.days * 5,
                        speciesId: 'ipe_amarelo',
                        rewardClaimed: false,
                      },
                      ...prev.challenges,
                    ],
                  }));
                  setForm({ title: '', days: 14 });
                  setCreateOpen(false);
                }}
                className={`px-4 py-1.5 rounded-xl text-xs ${ui.primary}`}
              >
                Criar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DaysSinceCountersView({ state, setState, ui, showToast }) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({ emoji: '🚭', title: '' });

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const advanceOneDay = (counterId) => {
    setState((prev) => {
      const cnt = prev.counters.find((c) => c.id === counterId);
      if (!cnt) return prev;
      const realDays = Math.floor(Math.max(0, Date.now() - new Date(cnt.startedAt).getTime()) / 86400000);
      const nextDays = realDays + (cnt.simulatedExtraDays || 0) + 1;

      const claimed = new Set(cnt.claimedTiers || []);
      const unlockedTier = COUNTER_MILESTONE_TIERS.find((t) => nextDays >= t.days && !claimed.has(t.days));

      let xpAdd = 0;
      let seedsAdd = 0;
      if (unlockedTier) {
        claimed.add(unlockedTier.days);
        xpAdd = unlockedTier.xp;
        seedsAdd = unlockedTier.seeds;
        setTimeout(() => showToast(`🎁 Marco de ${unlockedTier.label} atingido! +${xpAdd} XP · +${seedsAdd} 🌱`), 30);
      }

      return {
        ...prev,
        xp: prev.xp + xpAdd,
        seeds: prev.seeds + seedsAdd,
        counters: prev.counters.map((c) =>
          c.id === counterId
            ? {
                ...c,
                simulatedExtraDays: (c.simulatedExtraDays || 0) + 1,
                claimedTiers: Array.from(claimed),
              }
            : c
        ),
      };
    });
  };

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 pt-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">⏳ Contadores (Days Since)</h1>
          <p className={`text-xs mt-1 ${ui.muted}`}>
            Acompanhe dias consecutivos de abstinência e ganhe recompensas nos marcos.
          </p>
        </div>
        <button onClick={() => setCreateOpen(true)} className={`px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 ${ui.primary}`}>
          <Plus className="w-3.5 h-3.5" />
          <span>Novo Contador</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {state.counters.map((cnt) => {
          const elapsedMs = Math.max(0, nowMs - new Date(cnt.startedAt).getTime());
          const realDays = Math.floor(elapsedMs / 86400000);
          const days = realDays + (cnt.simulatedExtraDays || 0);
          const nextTier = COUNTER_MILESTONE_TIERS.find((t) => t.days > days);
          const pct = nextTier ? Math.min(100, Math.round((days / nextTier.days) * 100)) : 100;

          return (
            <div key={cnt.id} className={`p-5 rounded-3xl border flex flex-col justify-between gap-4 ${ui.surface}`}>
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">{cnt.emoji}</span>
                    <h3 className="font-bold text-sm">{cnt.title}</h3>
                  </div>
                  <button
                    onClick={() => setState((p) => ({ ...p, counters: p.counters.filter((x) => x.id !== cnt.id) }))}
                    className={`p-1.5 rounded-lg ${ui.muted}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="my-4 flex items-baseline gap-2">
                  <span className="text-4xl font-bold tabular-nums">{days}</span>
                  <span className={`text-sm font-semibold ${ui.muted}`}>{days === 1 ? 'dia' : 'dias'}</span>
                </div>

                {nextTier ? (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px]">
                      <span className={ui.muted}>Próximo marco: {nextTier.label}</span>
                      <span className={`font-semibold tabular-nums ${ui.gold}`}>
                        +{nextTier.xp} XP · +{nextTier.seeds} 🌱
                      </span>
                    </div>
                    <div className={`w-full h-2 rounded-full overflow-hidden ${ui.subtle}`}>
                      <div className="h-full bg-[#38A169] transition-all" style={{ width: `${Math.max(4, pct)}%` }} />
                    </div>
                  </div>
                ) : (
                  <p className={`text-xs font-semibold ${ui.gold}`}>🏆 Todos os marcos atingidos!</p>
                )}
              </div>

              <div className={`pt-3 border-t flex items-center justify-between text-xs ${ui.border}`}>
                <button onClick={() => advanceOneDay(cnt.id)} className={`px-3 py-1.5 rounded-lg font-semibold ${ui.subtle}`}>
                  +1 Dia (Simular)
                </button>
                <button
                  onClick={() => {
                    setState((prev) => ({
                      ...prev,
                      counters: prev.counters.map((c) =>
                        c.id === cnt.id ? { ...c, startedAt: new Date().toISOString(), simulatedExtraDays: 0 } : c
                      ),
                    }));
                    showToast('Contador reiniciado para 0 dias.');
                  }}
                  className={`flex items-center gap-1 ${ui.muted} hover:text-rose-500`}
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reiniciar</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {createOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className={`max-w-sm w-full rounded-2xl border p-5 space-y-3 ${ui.surface}`}>
            <h3 className="font-bold text-base">⏳ Novo Contador</h3>
            <div className="flex gap-2">
              <select value={form.emoji} onChange={(e) => setForm({ ...form, emoji: e.target.value })} className={`px-2.5 py-2 rounded-xl border text-base ${ui.input}`}>
                {['🚭', '🍬', '🍺', '📱', '☕', '🌿'].map((em) => (
                  <option key={em} value={em}>
                    {em}
                  </option>
                ))}
              </select>
              <input
                autoFocus
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Ex: Dias sem redes sociais"
                className={`flex-1 px-3 py-2 rounded-xl border text-sm outline-none ${ui.input}`}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setCreateOpen(false)} className={`px-3 py-1.5 rounded-xl text-xs ${ui.subtle}`}>
                Cancelar
              </button>
              <button
                onClick={() => {
                  if (!form.title.trim()) return;
                  setState((prev) => ({
                    ...prev,
                    counters: [
                      {
                        id: generateId('cnt'),
                        emoji: form.emoji,
                        title: form.title.trim(),
                        startedAt: new Date().toISOString(),
                        simulatedExtraDays: 0,
                        claimedTiers: [],
                      },
                      ...prev.counters,
                    ],
                  }));
                  setForm({ emoji: '🚭', title: '' });
                  setCreateOpen(false);
                }}
                className={`px-4 py-1.5 rounded-xl text-xs ${ui.primary}`}
              >
                Criar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function EdenAtlasView({ state, setState, ui, showToast, onNavigate }) {
  const [selectedSpecies, setSelectedSpecies] = useState(TREE_SPECIES[0]);

  const handleUnlockSpecies = (sp) => {
    const unlockPrice = sp.seedCost + 20;
    if (state.seeds < unlockPrice) {
      showToast(`Precisa de ${unlockPrice} Sementes.`);
      return;
    }
    setState((prev) => ({
      ...prev,
      seeds: prev.seeds - unlockPrice,
      unlockedSpecies: [...prev.unlockedSpecies, sp.id],
    }));
    showToast(`${sp.name} desbloqueada!`);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 pt-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">📖 Atlas Botânico</h1>
        <p className={`text-xs mt-1 ${ui.muted}`}>
          {state.unlockedSpecies.length} de {TREE_SPECIES.length} espécies desbloqueadas
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-7 grid grid-cols-3 gap-2.5">
          {TREE_SPECIES.map((sp) => {
            const unlocked = state.unlockedSpecies.includes(sp.id);
            const isSel = selectedSpecies.id === sp.id;
            return (
              <button
                key={sp.id}
                onClick={() => setSelectedSpecies(sp)}
                className={`p-3 rounded-2xl border text-center flex flex-col items-center transition ${
                  isSel ? 'ring-1 ring-[#246A4D] dark:ring-[#38A169]' : ''
                } ${ui.surface}`}
              >
                <svg width="64" height="68" viewBox="-45 -95 90 110">
                  <BotanicalTreeSVG speciesId={sp.id} scale={0.9} dimmed={!unlocked} />
                </svg>
                <p className="font-semibold text-xs mt-1">{sp.name}</p>
                <p className={`text-[10px] ${ui.muted}`}>{unlocked ? `${sp.seedCost} 🌱` : 'Bloqueada'}</p>
              </button>
            );
          })}
        </div>

        <div className={`md:col-span-5 p-5 rounded-2xl border space-y-3 self-start ${ui.surface}`}>
          {(() => {
            const unlocked = state.unlockedSpecies.includes(selectedSpecies.id);
            const unlockPrice = selectedSpecies.seedCost + 20;
            return (
              <>
                <div className="flex items-center justify-between text-xs">
                  <span className={`font-semibold ${ui.gold}`}>{selectedSpecies.rarity}</span>
                  <span className={ui.muted}>{selectedSpecies.biome}</span>
                </div>
                <div className="flex justify-center py-2">
                  <svg width="100" height="100" viewBox="-45 -95 90 110">
                    <BotanicalTreeSVG speciesId={selectedSpecies.id} scale={1.1} />
                  </svg>
                </div>
                <div>
                  <h3 className="text-xl font-bold">{selectedSpecies.name}</h3>
                  <p className={`text-xs italic ${ui.muted}`}>{selectedSpecies.scientific}</p>
                </div>
                <p className={`text-xs leading-relaxed ${ui.muted}`}>{selectedSpecies.characteristics}</p>

                {unlocked ? (
                  <button onClick={() => onNavigate('eden')} className={`w-full py-2.5 rounded-xl text-xs ${ui.primary}`}>
                    Plantar na Floresta ({selectedSpecies.seedCost} 🌱)
                  </button>
                ) : (
                  <button onClick={() => handleUnlockSpecies(selectedSpecies)} className={`w-full py-2.5 rounded-xl text-xs ${ui.primary}`}>
                    Desbloquear ({unlockPrice} 🌱)
                  </button>
                )}
              </>
            );
          })()}
        </div>
      </div>
    </div>
  );
}

function TaskDetailModal({ task, projects, sections, ui, onClose, onUpdate, onDelete, onLaunchFocus }) {
  const projSections = sections.filter((s) => s.projectId === task.projectId);

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className={`w-full max-w-md rounded-3xl border p-6 space-y-4 shadow-2xl ${ui.surface}`}>
        <div className="flex items-center justify-between">
          <span className={`text-xs font-semibold ${ui.muted}`}>Editar Tarefa</span>
          <div className="flex items-center gap-1">
            <button onClick={onDelete} className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10">
              <Trash2 className="w-4 h-4" />
            </button>
            <button onClick={onClose} className={`p-1.5 rounded-lg ${ui.hover}`}>
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <input
          type="text"
          value={task.title}
          onChange={(e) => onUpdate({ title: e.target.value })}
          className="w-full bg-transparent text-lg font-bold outline-none"
        />

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <label className={`block text-[11px] mb-1 ${ui.muted}`}>Projeto</label>
            <select
              value={task.projectId}
              onChange={(e) => {
                const nextProjId = e.target.value;
                const firstSec = sections.find((s) => s.projectId === nextProjId)?.id || '';
                onUpdate({ projectId: nextProjId, sectionId: firstSec });
              }}
              className={`w-full px-2.5 py-2 rounded-xl border ${ui.input}`}
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.emoji} {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={`block text-[11px] mb-1 ${ui.muted}`}>Seção Kanban</label>
            <select
              value={task.sectionId || ''}
              onChange={(e) => onUpdate({ sectionId: e.target.value })}
              className={`w-full px-2.5 py-2 rounded-xl border ${ui.input}`}
            >
              {projSections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={`block text-[11px] mb-1 ${ui.muted}`}>Quadrante Eisenhower</label>
            <select
              value={task.quadrant || 'Q2'}
              onChange={(e) => onUpdate({ quadrant: e.target.value })}
              className={`w-full px-2.5 py-2 rounded-xl border ${ui.input}`}
            >
              <option value="Q1">Q1 · Urgente & Importante</option>
              <option value="Q2">Q2 · Importante, Não Urgente</option>
              <option value="Q3">Q3 · Urgente, Não Importante</option>
              <option value="Q4">Q4 · Nem Urgente, Nem Importante</option>
            </select>
          </div>
          <div>
            <label className={`block text-[11px] mb-1 ${ui.muted}`}>Data</label>
            <input type="date" value={task.dueDate || ''} onChange={(e) => onUpdate({ dueDate: e.target.value })} className={`w-full px-2.5 py-2 rounded-xl border ${ui.input}`} />
          </div>
        </div>

        <button onClick={onLaunchFocus} className={`w-full py-3 rounded-xl text-xs flex items-center justify-center gap-2 ${ui.primary}`}>
          <Play className="w-3.5 h-3.5" /> Iniciar Foco ({task.duration || 25}m)
        </button>
      </div>
    </div>
  );
}

function QuickCaptureModal({ projects, ui, onClose, onAdd }) {
  const [title, setTitle] = useState('');
  const [projectId, setProjectId] = useState(projects[0]?.id || '');
  const [quadrant, setQuadrant] = useState('Q1');
  const [dueDate, setDueDate] = useState(todayISO());

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd({ title, projectId, quadrant, dueDate });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
      <form onSubmit={handleSubmit} className={`max-w-sm w-full rounded-2xl border p-5 space-y-3.5 shadow-xl ${ui.surface}`}>
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base">➕ Nova Tarefa</h3>
          <button type="button" onClick={onClose} className={`p-1 rounded-lg ${ui.hover}`}>
            <X className="w-4 h-4" />
          </button>
        </div>

        <input
          autoFocus
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="O que deseja realizar?"
          className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${ui.input}`}
        />

        <div className="grid grid-cols-2 gap-2.5">
          <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className={`px-2.5 py-2 rounded-xl border text-xs ${ui.input}`}>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.emoji} {p.name}
              </option>
            ))}
          </select>
          <select value={quadrant} onChange={(e) => setQuadrant(e.target.value)} className={`px-2.5 py-2 rounded-xl border text-xs ${ui.input}`}>
            <option value="Q1">🔥 Q1 · Urgente & Importante</option>
            <option value="Q2">🧭 Q2 · Importante</option>
            <option value="Q3">⚡ Q3 · Urgente</option>
            <option value="Q4">🪶 Q4 · Simplificar</option>
          </select>
          <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={`col-span-2 px-2.5 py-2 rounded-xl border text-xs ${ui.input}`} />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className={`px-3.5 py-1.5 rounded-xl text-xs ${ui.subtle}`}>
            Cancelar
          </button>
          <button type="submit" className={`px-4 py-1.5 rounded-xl text-xs ${ui.primary}`}>
            Adicionar
          </button>
        </div>
      </form>
    </div>
  );
}

function NewProjectModal({ ui, onClose, onCreate }) {
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('📁');
  const [color, setColor] = useState('#246A4D');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreate({ name, emoji, color });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
      <form onSubmit={handleSubmit} className={`max-w-sm w-full rounded-2xl border p-5 space-y-3.5 shadow-xl ${ui.surface}`}>
        <h3 className="font-bold text-base">📁 Novo Projeto</h3>
        <div className="flex gap-2">
          <select value={emoji} onChange={(e) => setEmoji(e.target.value)} className={`px-2.5 py-2 rounded-xl border text-base ${ui.input}`}>
            {['📁', '📂', '🚀', '📚', '💰', '🌿', '🎯'].map((em) => (
              <option key={em} value={em}>
                {em}
              </option>
            ))}
          </select>
          <input
            autoFocus
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nome do projeto..."
            className={`flex-1 px-3 py-2 rounded-xl border text-sm outline-none ${ui.input}`}
          />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className={`px-3.5 py-1.5 rounded-xl text-xs ${ui.subtle}`}>
            Cancelar
          </button>
          <button type="submit" className={`px-4 py-1.5 rounded-xl text-xs ${ui.primary}`}>
            Criar
          </button>
        </div>
      </form>
    </div>
  );
}