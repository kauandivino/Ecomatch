/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  Play, 
  Info, 
  RotateCcw, 
  Clock, 
  Star, 
  ChevronRight, 
  X, 
  CheckCircle2, 
  AlertCircle,
  Trash2,
  Leaf
} from 'lucide-react';

// --- Types & Constants ---

type CardType = 'bin' | 'waste';
type Category = 'azul' | 'vermelha' | 'verde' | 'amarela' | 'marrom' | 'cinza' | 'laranja' | 'branca';
type Difficulty = 'easy' | 'medium' | 'hard';

interface CardData {
  id: string;
  type: CardType;
  name: string;
  category: Category;
  difficulty: Difficulty;
  feedback: string;
  imageUrl: string;
  icon?: string;
}

interface GameCard extends CardData {
  instanceId: string;
  isFlipped: boolean;
  isMatched: boolean;
}

interface RankingEntry {
  name: string;
  score: number;
  phase: number;
  date: string;
}

const CATEGORY_COLORS: Record<Category, string> = {
  azul: 'bg-blue-600 border-blue-400 text-white',
  vermelha: 'bg-red-600 border-red-400 text-white',
  verde: 'bg-green-600 border-green-400 text-white',
  amarela: 'bg-yellow-400 border-yellow-200 text-slate-900',
  marrom: 'bg-amber-800 border-amber-600 text-white',
  cinza: 'bg-slate-500 border-slate-400 text-white',
  laranja: 'bg-orange-500 border-orange-400 text-white',
  branca: 'bg-white border-slate-200 text-slate-900',
};

const CATEGORY_NAMES: Record<Category, string> = {
  azul: 'Papel e Papelão',
  vermelha: 'Plástico',
  verde: 'Vidro',
  amarela: 'Metal',
  marrom: 'Orgânico',
  cinza: 'Rejeitos',
  laranja: 'Resíduos Perigosos',
  branca: 'Resíduos de Saúde',
};

// --- Game Data ---

const BINS: CardData[] = [
  { id: 'bin-azul', type: 'bin', name: 'Lixeira Azul', category: 'azul', difficulty: 'easy', feedback: 'Papéis e papelões limpos vão aqui!', imageUrl: '/assets/lixeira_azul.png' },
  { id: 'bin-vermelha', type: 'bin', name: 'Lixeira Vermelha', category: 'vermelha', difficulty: 'easy', feedback: 'Plásticos em geral são descartados aqui.', imageUrl: '/assets/Lixeira_vermelha.jpeg' },
  { id: 'bin-verde', type: 'bin', name: 'Lixeira Verde', category: 'verde', difficulty: 'easy', feedback: 'Vidros (inteiros ou quebrados com cuidado) aqui.', imageUrl: '/assets/lixeira_verde.png' },
  { id: 'bin-amarela', type: 'bin', name: 'Lixeira Amarela', category: 'amarela', difficulty: 'easy', feedback: 'Metais e latas de alumínio aqui.', imageUrl: '/assets/lixeira_amarela.png' },
  { id: 'bin-marrom', type: 'bin', name: 'Lixeira Marrom', category: 'marrom', difficulty: 'medium', feedback: 'Restos de alimentos e matéria orgânica.', imageUrl: '/assets/lixeira_marrom.jpeg' },
  { id: 'bin-cinza', type: 'bin', name: 'Lixeira Cinza', category: 'cinza', difficulty: 'medium', feedback: 'Rejeitos não recicláveis, como papel sujo.', imageUrl: '/assets/lixeira_cinza.jpeg' },
  { id: 'bin-laranja', type: 'bin', name: 'Lixeira Laranja', category: 'laranja', difficulty: 'hard', feedback: 'Pilhas, baterias e itens perigosos.', imageUrl: '/assets/lixeira_laranja.jpg' },
];

const WASTE_ITEMS: CardData[] = [
  // Easy
  { id: 'w-jornal', type: 'waste', name: 'Jornal', category: 'azul', difficulty: 'easy', feedback: 'Correto! Papel limpo é 100% reciclável.', imageUrl: '/assets/jornal.jpg' },
  { id: 'w-pet', type: 'waste', name: 'Garrafa PET', category: 'vermelha', difficulty: 'easy', feedback: 'Muito bem! Plásticos levam centenas de anos para sumir.', imageUrl: '/assets/garrafa_PET.jpeg' },
  { id: 'w-lata', type: 'waste', name: 'Lata de Refri', category: 'amarela', difficulty: 'easy', feedback: 'Isso! O alumínio pode ser reciclado infinitamente.', imageUrl: '/assets/lata_de_refri.jpeg' },
  { id: 'w-vidro', type: 'waste', name: 'Garrafa de Vidro', category: 'verde', difficulty: 'easy', feedback: 'Perfeito! Vidro é reciclável e reutilizável.', imageUrl: '/assets/garrafa_de_vidro.jpg' },
  
  // Medium
  { id: 'w-leite', type: 'waste', name: 'Caixa de Leite', category: 'azul', difficulty: 'medium', feedback: 'Correto! Embora tenha plástico e metal, vai no papel.', imageUrl: '/assets/caixa_de_leite.jpeg' },
  { id: 'w-detergente', type: 'waste', name: 'Frasco de Detergente', category: 'vermelha', difficulty: 'medium', feedback: 'Isso! Lembre-se de enxaguar para não contaminar.', imageUrl: '/assets/frasco_de_detergente.webp' },
  { id: 'w-copo-p', type: 'waste', name: 'Copo Descartável', category: 'vermelha', difficulty: 'medium', feedback: 'Correto. Evite o uso, mas se usar, recicle!', imageUrl: 'https://images.unsplash.com/photo-1591872202319-240e83fb0f3f?auto=format&fit=crop&q=80&w=200&h=200' },
  { id: 'w-revista', type: 'waste', name: 'Revista', category: 'azul', difficulty: 'medium', feedback: 'Papel de revista também é reciclável.', imageUrl: '/assets/revistas.png' },
  { id: 'w-conserva', type: 'waste', name: 'Lata de Conserva', category: 'amarela', difficulty: 'medium', feedback: 'Metais ferrosos também vão na amarela.', imageUrl: '/assets/lata_de_conserva.jpg' },
  { id: 'w-banana', type: 'waste', name: 'Casca de Banana', category: 'marrom', difficulty: 'medium', feedback: 'Orgânico! Pode virar adubo na compostagem.', imageUrl: 'https://images.unsplash.com/photo-1528825871115-3581a5387919?auto=format&fit=crop&q=80&w=200&h=200' },
  
  // Hard
  { id: 'w-pizza', type: 'waste', name: 'Caixa de Pizza Suja', category: 'cinza', difficulty: 'hard', feedback: 'Atenção! Papel com gordura não pode ser reciclado.', imageUrl: '/assets/caixa_de_pizza.jpg' },
  { id: 'w-pilha', type: 'waste', name: 'Pilha Usada', category: 'laranja', difficulty: 'hard', feedback: 'Perigo! Pilhas liberam metais pesados tóxicos.', imageUrl: '/assets/pilhas_e_baterias.jpg' },
  { id: 'w-espelho', type: 'waste', name: 'Pedaço de Espelho', category: 'cinza', difficulty: 'hard', feedback: 'Espelhos têm química que impede a reciclagem comum.', imageUrl: 'https://images.unsplash.com/photo-1595429035839-c99c298ffdde?auto=format&fit=crop&q=80&w=200&h=200' },
  { id: 'w-papel-h', type: 'waste', name: 'Papel Higiênico', category: 'cinza', difficulty: 'hard', feedback: 'Rejeito sanitário não é reciclável.', imageUrl: '/assets/papel_higienico.jpg' },
  { id: 'w-guardanapo', type: 'waste', name: 'Guardanapo Sujo', category: 'cinza', difficulty: 'hard', feedback: 'Papel engordurado ou sujo vai para o rejeito.', imageUrl: 'https://images.unsplash.com/photo-1583912267550-d44d7a125e7e?auto=format&fit=crop&q=80&w=200&h=200' },
  { id: 'w-lampada', type: 'waste', name: 'Lâmpada Fluorescente', category: 'laranja', difficulty: 'hard', feedback: 'Cuidado! Contém mercúrio e precisa de descarte especial.', imageUrl: '/assets/lampada_fluorescente.jpg' },
  { id: 'w-celular', type: 'waste', name: 'Celular Antigo', category: 'laranja', difficulty: 'hard', feedback: 'Lixo eletrônico deve ir para pontos específicos ou laranja.', imageUrl: '/assets/celular_antigo.jpg' },
  { id: 'w-copo-q', type: 'waste', name: 'Copo de Vidro Quebrado', category: 'verde', difficulty: 'hard', feedback: 'Vidro quebrado é reciclável, mas embale bem!', imageUrl: '/assets/copo_de_vidro_quebrado.jpg' },
  { id: 'w-papelao', type: 'waste', name: 'Caixa de Papelão', category: 'azul', difficulty: 'easy', feedback: 'Papelão limpo é ótimo para reciclagem!', imageUrl: '/assets/caixa_de_papelao.jpg' },
  { id: 'w-shampoo', type: 'waste', name: 'Frasco de Shampoo', category: 'vermelha', difficulty: 'medium', feedback: 'Plástico de higiene pessoal também é reciclável.', imageUrl: 'https://images.unsplash.com/photo-1559591937-e68fb3305e40?auto=format&fit=crop&q=80&w=200&h=200' },
  { id: 'w-pote-p', type: 'waste', name: 'Pote de Margarina', category: 'vermelha', difficulty: 'medium', feedback: 'Lave bem antes de descartar no plástico!', imageUrl: '/assets/pote_de_margarina.jpg' },
  { id: 'w-clips', type: 'waste', name: 'Clips de Metal', category: 'amarela', difficulty: 'hard', feedback: 'Pequenos metais também podem ser reciclados.', imageUrl: '/assets/clips_metal.png' },
  { id: 'w-maca', type: 'waste', name: 'Resto de Maçã', category: 'marrom', difficulty: 'easy', feedback: 'Orgânico! Vai para a compostagem.', imageUrl: '/assets/resto_de_maca.jpg' },
  { id: 'w-fralda', type: 'waste', name: 'Fralda Usada', category: 'cinza', difficulty: 'medium', feedback: 'Fraldas usadas são rejeitos e não podem ser recicladas.', imageUrl: '/assets/fralda.jpg' },
];

// --- Components ---

export default function App() {
  const [screen, setScreen] = useState<'home' | 'game' | 'result' | 'ranking' | 'how-to'>('home');
  const [phase, setPhase] = useState(1);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [cards, setCards] = useState<GameCard[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<{ message: string; type: 'success' | 'error' | null }>({ message: '', type: null });
  const [ranking, setRanking] = useState<RankingEntry[]>([]);
  const [playerName, setPlayerName] = useState('');
  const [isGameOver, setIsGameOver] = useState(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Load ranking from localStorage
  useEffect(() => {
    const savedRanking = localStorage.getItem('ecoMatch_ranking');
    if (savedRanking) {
      setRanking(JSON.parse(savedRanking));
    }
  }, []);

  // Timer logic
  useEffect(() => {
    if (screen === 'game' && timeLeft > 0 && !isGameOver) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleGameOver();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [screen, isGameOver]);

  const handleGameOver = () => {
    setIsGameOver(true);
    setScreen('result');
  };

  const initPhase = useCallback((p: number) => {
    setPhase(p);
    setIsGameOver(false);
    setTimeLeft(p === 1 ? 60 : p === 2 ? 75 : 90);
    setFlippedIndices([]);
    setFeedback({ message: '', type: null });

    let selectedBins: CardData[] = [];
    let selectedWaste: CardData[] = [];

    if (p === 1) {
      // Phase 1: 4 pairs, easy only
      selectedBins = BINS.filter(b => b.difficulty === 'easy').slice(0, 4);
      selectedWaste = selectedBins.map(bin => {
        const items = WASTE_ITEMS.filter(w => w.category === bin.category && w.difficulty === 'easy');
        return items[Math.floor(Math.random() * items.length)];
      });
    } else if (p === 2) {
      // Phase 2: 6 pairs, easy + medium
      selectedBins = BINS.filter(b => b.difficulty !== 'hard').slice(0, 6);
      selectedWaste = selectedBins.map(bin => {
        const items = WASTE_ITEMS.filter(w => w.category === bin.category && w.difficulty !== 'hard');
        return items[Math.floor(Math.random() * items.length)];
      });
    } else {
      // Phase 3: 8 pairs, all difficulties
      selectedBins = [...BINS].sort(() => 0.5 - Math.random()).slice(0, 8);
      selectedWaste = selectedBins.map(bin => {
        const items = WASTE_ITEMS.filter(w => w.category === bin.category);
        return items[Math.floor(Math.random() * items.length)];
      });
    }

    const gameCards: GameCard[] = [...selectedBins, ...selectedWaste].map((c, idx) => ({
      ...c,
      instanceId: `${c.id}-${idx}-${Math.random()}`,
      isFlipped: false,
      isMatched: false,
    }));

    // Shuffle
    setCards(gameCards.sort(() => 0.5 - Math.random()));
    setScreen('game');
  }, []);

  const handleCardClick = (index: number) => {
    if (flippedIndices.length === 2 || cards[index].isFlipped || cards[index].isMatched || isGameOver) return;

    const newCards = [...cards];
    newCards[index].isFlipped = true;
    setCards(newCards);

    const newFlipped = [...flippedIndices, index];
    setFlippedIndices(newFlipped);

    if (newFlipped.length === 2) {
      checkMatch(newFlipped);
    }
  };

  const checkMatch = (indices: number[]) => {
    const card1 = cards[indices[0]];
    const card2 = cards[indices[1]];

    // Rule: One must be bin, one must be waste, and categories must match
    const isMatch = (
      ((card1.type === 'bin' && card2.type === 'waste') || (card1.type === 'waste' && card2.type === 'bin')) &&
      card1.category === card2.category
    );

    setTimeout(() => {
      if (isMatch) {
        // Match found
        const wasteCard = card1.type === 'waste' ? card1 : card2;
        const points = wasteCard.difficulty === 'hard' ? 20 : wasteCard.difficulty === 'medium' ? 15 : 10;
        const comboBonus = Math.floor(combo / 3) * 5;
        
        setScore(s => s + points + comboBonus);
        setCombo(c => c + 1);
        setTimeLeft(t => t + 2);
        setFeedback({ message: wasteCard.feedback, type: 'success' });

        const updatedCards = cards.map((c, idx) => 
          indices.includes(idx) ? { ...c, isMatched: true } : c
        );
        setCards(updatedCards);

        // Check if phase complete
        if (updatedCards.every(c => c.isMatched)) {
          if (phase < 3) {
            setTimeout(() => {
              setFeedback({ message: `Fase ${phase} concluída! Prepare-se para a próxima.`, type: 'success' });
              setTimeout(() => initPhase(phase + 1), 2000);
            }, 500);
          } else {
            handleGameOver();
          }
        }
      } else {
        // No match
        setCombo(0);
        setScore(s => Math.max(0, s - 5));
        setTimeLeft(t => Math.max(0, t - 3));
        
        let errorMsg = "Ops! Esse item não vai nessa lixeira.";
        if (card1.type === card2.type) {
          errorMsg = card1.type === 'bin' ? "Duas lixeiras não formam par!" : "Dois resíduos não formam par!";
        }
        setFeedback({ message: errorMsg, type: 'error' });

        const resetCards = cards.map((c, idx) => 
          indices.includes(idx) ? { ...c, isFlipped: false } : c
        );
        setCards(resetCards);
      }
      setFlippedIndices([]);
    }, 1000);
  };

  const saveRanking = () => {
    if (!playerName.trim()) return;
    const newEntry: RankingEntry = {
      name: playerName,
      score,
      phase,
      date: new Date().toLocaleDateString(),
    };
    const newRanking = [...ranking, newEntry]
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
    setRanking(newRanking);
    localStorage.setItem('ecoMatch_ranking', JSON.stringify(newRanking));
    setScreen('ranking');
  };

  const resetGame = () => {
    setScore(0);
    setCombo(0);
    setPhase(1);
    setPlayerName('');
    initPhase(1);
  };

  // --- Render Helpers ---

  const renderHome = () => (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center p-6">
      <motion.div 
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="mb-8"
      >
        <div className="bg-emerald-800/50 p-6 rounded-full inline-block mb-4 animate-float">
          <Leaf className="w-16 h-16 text-emerald-400" />
        </div>
        <h1 className="text-5xl font-display font-bold text-emerald-50 mb-2">EcoMatch</h1>
        <p className="text-xl text-emerald-400 font-medium">Missão Coleta Seletiva</p>
      </motion.div>

      <div className="space-y-4 w-full max-w-xs">
        <button 
          onClick={() => initPhase(1)}
          className="w-full py-4 bg-emerald-700 hover:bg-emerald-600 text-white rounded-2xl font-bold text-lg shadow-lg transition-all flex items-center justify-center gap-2 group"
        >
          <Play className="group-hover:translate-x-1 transition-transform" /> Jogar Agora
        </button>
        <button 
          onClick={() => setScreen('how-to')}
          className="w-full py-4 bg-emerald-900 hover:bg-emerald-800 text-emerald-100 border-2 border-emerald-700 rounded-2xl font-bold text-lg shadow-sm transition-all flex items-center justify-center gap-2"
        >
          <Info /> Como Jogar
        </button>
        <button 
          onClick={() => setScreen('ranking')}
          className="w-full py-4 bg-emerald-900 hover:bg-emerald-800 text-emerald-100 border-2 border-emerald-700 rounded-2xl font-bold text-lg shadow-sm transition-all flex items-center justify-center gap-2"
        >
          <Trophy /> Ver Ranking
        </button>
      </div>
    </div>
  );

  const renderHowTo = () => (
    <div className="max-w-2xl mx-auto p-6">
      <div className="glass-panel p-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-display font-bold text-emerald-50">Como Jogar</h2>
          <button onClick={() => setScreen('home')} className="p-2 hover:bg-emerald-800 rounded-full transition-colors">
            <X className="text-emerald-100" />
          </button>
        </div>
        
        <div className="space-y-6 text-emerald-100 text-lg leading-relaxed">
          <div className="flex gap-4">
            <div className="bg-emerald-800/50 p-3 rounded-xl h-fit"><Star className="text-emerald-400" /></div>
            <p>Vire 2 cartas por vez para encontrar o par correto.</p>
          </div>
          <div className="flex gap-4">
            <div className="bg-emerald-800/50 p-3 rounded-xl h-fit"><Trash2 className="text-emerald-400" /></div>
            <p>O par deve ser uma <strong>Lixeira</strong> e um <strong>Resíduo</strong> que pertence a ela.</p>
          </div>
          <div className="flex gap-4">
            <div className="bg-emerald-800/50 p-3 rounded-xl h-fit"><CheckCircle2 className="text-emerald-400" /></div>
            <p>Acerte para ganhar pontos e tempo extra. Combos dão bônus!</p>
          </div>
          <div className="flex gap-4">
            <div className="bg-emerald-800/50 p-3 rounded-xl h-fit"><AlertCircle className="text-emerald-400" /></div>
            <p>Erros tiram pontos e tempo. Itens difíceis valem mais pontos!</p>
          </div>
        </div>

        <button 
          onClick={() => initPhase(1)}
          className="mt-10 w-full py-4 bg-emerald-700 hover:bg-emerald-600 text-white rounded-2xl font-bold text-lg shadow-lg transition-all"
        >
          Entendi, vamos jogar!
        </button>
      </div>
    </div>
  );

  const renderGame = () => (
    <div className="max-w-5xl mx-auto p-4">
      {/* HUD */}
      <div className="glass-panel p-4 mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <div className="text-center">
            <p className="text-xs uppercase font-bold text-emerald-400 tracking-wider">Fase</p>
            <p className="text-2xl font-display font-black text-emerald-50">{phase}/3</p>
          </div>
          <div className="text-center">
            <p className="text-xs uppercase font-bold text-emerald-400 tracking-wider">Pontos</p>
            <p className="text-2xl font-display font-black text-emerald-50">{score}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 bg-emerald-800/50 px-6 py-2 rounded-2xl">
          <Clock className={`w-6 h-6 ${timeLeft < 10 ? 'text-red-400 animate-pulse' : 'text-emerald-400'}`} />
          <span className={`text-3xl font-display font-black ${timeLeft < 10 ? 'text-red-400' : 'text-emerald-50'}`}>
            {timeLeft}s
          </span>
        </div>

        <div className="flex items-center gap-4">
          {combo > 1 && (
            <motion.div 
              initial={{ scale: 0 }} animate={{ scale: 1 }}
              className="bg-orange-600 text-white px-4 py-1 rounded-full font-bold text-sm shadow-md"
            >
              COMBO x{combo}
            </motion.div>
          )}
          <button onClick={() => setScreen('home')} className="p-2 hover:bg-emerald-800 rounded-full transition-colors">
            <X className="text-emerald-100" />
          </button>
        </div>
      </div>

      {/* Feedback Area */}
      <div className="h-12 mb-4 flex items-center justify-center">
        <AnimatePresence mode="wait">
          {feedback.message && (
            <motion.div
              key={feedback.message}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`px-6 py-2 rounded-full font-medium text-center shadow-sm flex items-center gap-2 ${
                feedback.type === 'success' ? 'bg-green-900/50 text-green-200' : 'bg-red-900/50 text-red-200'
              }`}
            >
              {feedback.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
              {feedback.message}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Grid */}
      <div className={`grid gap-4 ${
        phase === 1 ? 'grid-cols-2 sm:grid-cols-4' : 
        phase === 2 ? 'grid-cols-3 sm:grid-cols-4' : 
        'grid-cols-4 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-4'
      }`}>
        {cards.map((card, idx) => (
          <div 
            key={card.instanceId}
            onClick={() => handleCardClick(idx)}
            className={`eco-card ${card.isFlipped || card.isMatched ? 'flipped' : ''} ${card.isMatched ? 'opacity-0 pointer-events-none' : ''}`}
          >
            <div className="eco-card-back">
              <Leaf className="w-10 h-10 opacity-40" />
            </div>
            <div className={`eco-card-front overflow-hidden flex flex-col p-0 ${card.type === 'bin' ? CATEGORY_COLORS[card.category] : 'bg-emerald-900 border-emerald-800'}`}>
              <div className="relative w-full h-full flex flex-col">
                <img 
                  src={card.imageUrl} 
                  alt={card.name} 
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-black/60 backdrop-blur-sm p-1.5 text-center">
                  <span className={`text-[10px] font-bold uppercase tracking-tight leading-none ${card.type === 'bin' ? 'text-white' : 'text-emerald-100'}`}>
                    {card.name}
                  </span>
                </div>
                {card.type === 'waste' && (
                  <div className="absolute top-1 right-1">
                    <span className={`text-[8px] px-1.5 py-0.5 rounded-full font-bold uppercase shadow-sm ${
                      card.difficulty === 'hard' ? 'bg-red-600 text-white' : 
                      card.difficulty === 'medium' ? 'bg-orange-600 text-white' : 
                      'bg-green-600 text-white'
                    }`}>
                      {card.difficulty}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderResult = () => (
    <div className="max-w-md mx-auto p-6 text-center">
      <div className="glass-panel p-10">
        <Trophy className="w-20 h-20 text-yellow-500 mx-auto mb-6 animate-bounce" />
        <h2 className="text-4xl font-display font-bold text-emerald-50 mb-2">Fim de Jogo!</h2>
        <p className="text-emerald-300 mb-8">Você completou {phase} fases e ajudou o planeta!</p>
        
        <div className="bg-emerald-800/50 p-6 rounded-3xl mb-8">
          <p className="text-sm uppercase font-bold text-emerald-400 mb-1">Pontuação Final</p>
          <p className="text-6xl font-display font-black text-emerald-50">{score}</p>
        </div>

        <div className="space-y-4">
          <input 
            type="text" 
            placeholder="Seu Apelido"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            className="w-full px-6 py-4 bg-emerald-900 border-2 border-emerald-800 rounded-2xl focus:border-emerald-500 outline-none transition-all text-center font-bold text-emerald-50"
            maxLength={12}
          />
          <button 
            onClick={saveRanking}
            disabled={!playerName.trim()}
            className="w-full py-4 bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 text-white rounded-2xl font-bold text-lg shadow-lg transition-all"
          >
            Salvar no Ranking
          </button>
          <button 
            onClick={resetGame}
            className="w-full py-4 bg-emerald-900 hover:bg-emerald-800 text-emerald-100 border-2 border-emerald-700 rounded-2xl font-bold text-lg shadow-sm transition-all flex items-center justify-center gap-2"
          >
            <RotateCcw size={20} /> Tentar Novamente
          </button>
        </div>
      </div>
    </div>
  );

  const renderRanking = () => (
    <div className="max-w-2xl mx-auto p-6">
      <div className="glass-panel p-8">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-display font-bold text-emerald-50 flex items-center gap-3">
            <Trophy className="text-yellow-500" /> Top 10 EcoHeróis
          </h2>
          <button onClick={() => setScreen('home')} className="p-2 hover:bg-emerald-800 rounded-full transition-colors">
            <X className="text-emerald-100" />
          </button>
        </div>

        <div className="space-y-3">
          {ranking.length > 0 ? (
            ranking.map((entry, idx) => (
              <div key={idx} className="flex items-center justify-between p-4 bg-emerald-900/40 rounded-2xl border border-emerald-800 shadow-sm">
                <div className="flex items-center gap-4">
                  <span className={`w-8 h-8 flex items-center justify-center rounded-full font-bold ${
                    idx === 0 ? 'bg-yellow-400 text-white' : 
                    idx === 1 ? 'bg-slate-300 text-white' : 
                    idx === 2 ? 'bg-orange-300 text-white' : 
                    'bg-emerald-800 text-emerald-400'
                  }`}>
                    {idx + 1}
                  </span>
                  <div>
                    <p className="font-bold text-emerald-50">{entry.name}</p>
                    <p className="text-xs text-emerald-400">{entry.date} • Fase {entry.phase}</p>
                  </div>
                </div>
                <p className="text-xl font-display font-black text-emerald-400">{entry.score}</p>
              </div>
            ))
          ) : (
            <div className="text-center py-12 text-emerald-600">
              <Star className="w-12 h-12 mx-auto mb-4 opacity-20" />
              <p>Nenhum recorde ainda. Seja o primeiro!</p>
            </div>
          )}
        </div>

        <button 
          onClick={() => setScreen('home')}
          className="mt-10 w-full py-4 bg-emerald-700 hover:bg-emerald-600 text-white rounded-2xl font-bold text-lg shadow-lg transition-all"
        >
          Voltar ao Início
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-emerald-950 font-sans text-emerald-50 selection:bg-emerald-800">
      {/* Background Decoration */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden opacity-20">
        <motion.div 
          animate={{ 
            x: [0, 50, -30, 0],
            y: [0, -40, 60, 0],
            scale: [1, 1.2, 0.9, 1]
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-24 -left-24 w-[500px] h-[500px] bg-emerald-700/30 rounded-full blur-[100px]" 
        />
        <motion.div 
          animate={{ 
            x: [0, -60, 40, 0],
            y: [0, 80, -40, 0],
            scale: [1, 0.8, 1.1, 1]
          }}
          transition={{ duration: 30, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/2 -right-24 w-[400px] h-[400px] bg-emerald-800/30 rounded-full blur-[100px]" 
        />
        <motion.div 
          animate={{ 
            x: [0, 40, -50, 0],
            y: [0, -60, 30, 0],
            scale: [1, 1.1, 0.9, 1]
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -bottom-24 left-1/3 w-[450px] h-[450px] bg-emerald-900/40 rounded-full blur-[100px]" 
        />

        {/* Floating Leaves Particles */}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ 
              x: Math.random() * window.innerWidth, 
              y: window.innerHeight + 100,
              rotate: Math.random() * 360,
              opacity: 0.1 + Math.random() * 0.2
            }}
            animate={{ 
              y: -100,
              x: (Math.random() - 0.5) * 200 + (Math.random() * window.innerWidth),
              rotate: 360 + Math.random() * 360
            }}
            transition={{ 
              duration: 15 + Math.random() * 15, 
              repeat: Infinity, 
              ease: "linear",
              delay: Math.random() * 10
            }}
            className="absolute text-emerald-400"
          >
            <Leaf size={20 + Math.random() * 20} />
          </motion.div>
        ))}
      </div>

      <main className="relative z-10 container mx-auto py-12 px-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={screen}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {screen === 'home' && renderHome()}
            {screen === 'how-to' && renderHowTo()}
            {screen === 'game' && renderGame()}
            {screen === 'result' && renderResult()}
            {screen === 'ranking' && renderRanking()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="fixed bottom-4 left-0 w-full text-center text-emerald-400/20 text-xs font-medium pointer-events-none">
        EcoMatch: Missão Coleta Seletiva • Educação Ambiental 2026
      </footer>
    </div>
  );
}
