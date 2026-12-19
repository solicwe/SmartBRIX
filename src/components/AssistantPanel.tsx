import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Send, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useFarm } from '@/hooks/useFarm';
import { interpret, consume, remaining, FREE_DAILY_QUOTA, type AssistantAction } from '@/lib/assistant';
import { addLog, applyRecipe, setTargetBrix, recipeById, type Farm } from '@/lib/backend/farm';
import { sendIotCommand, COMMAND_LABEL } from '@/lib/iot';

interface Message {
  id: number;
  from: 'user' | 'assistant';
  text: string;
}

interface AssistantPanelProps {
  // When set, sentences that name no pot are about this pot.
  scopePotId?: string;
  compact?: boolean;
  onUpgrade?: () => void;
}

// Minimal typing for the browser speech API, which TypeScript does not ship.
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
}

const getRecognition = (): (new () => SpeechRecognitionLike) | null => {
  const w = window as unknown as Record<string, unknown>;
  return (w.SpeechRecognition || w.webkitSpeechRecognition || null) as (new () => SpeechRecognitionLike) | null;
};

const AssistantPanel = ({ scopePotId, compact = false, onUpgrade }: AssistantPanelProps) => {
  const { user } = useAuth();
  const { farm, update } = useFarm();
  const plan = user?.plan === 'pro' ? 'pro' : 'free';
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [left, setLeft] = useState(() => (user ? remaining(user.id, plan) : 0));
  const [messages, setMessages] = useState<Message[]>(() => [
    {
      id: 0,
      from: 'assistant',
      text: scopePotId
        ? `สั่งงานกระถาง ${farm.pots.find((p) => p.id === scopePotId)?.name ?? ''} ได้เลย เช่น "เร่งหวาน" "รดน้ำ" "Brix เท่าไหร่"`
        : 'ถามหรือสั่งงานฟาร์มได้เลย เช่น "อยากให้เมลอนหวานขึ้นก่อนเก็บเกี่ยว"',
    },
  ]);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const canListen = typeof window !== 'undefined' && getRecognition() !== null;

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  useEffect(() => () => recognitionRef.current?.stop(), []);

  const push = (from: Message['from'], text: string) =>
    setMessages((m) => [...m, { id: m.length + Date.now(), from, text }]);

  const run = async (actions: AssistantAction[]) => {
    const notes: string[] = [];
    for (const action of actions) {
      const pot = farm.pots.find((p) => p.id === action.potId);
      if (action.kind === 'recipe') {
        update((f) => applyRecipe(f, action.potId, action.recipeId));
        const recipe = recipeById(action.recipeId);
        try {
          const res = await sendIotCommand('apply_recipe', action.potId, {
            name: recipe.name,
            emoji: '',
            targetBrix: recipe.targetBrix,
            wateringFrequency: recipe.wateringPerDay,
            mistingFrequency: recipe.mistingPerDay,
          });
          if (res.simulated) notes.push('กล่องควบคุมยังไม่ได้ต่อ คำสั่งถูกบันทึกในโหมดจำลอง');
        } catch {
          notes.push(`บันทึกสูตรของ ${pot?.name} แล้ว แต่ส่งไปที่กล่องควบคุมไม่สำเร็จ`);
        }
      } else if (action.kind === 'target') {
        update((f) => setTargetBrix(f, action.potId, action.value));
      } else {
        try {
          const res = await sendIotCommand(action.command, action.potId);
          update((f: Farm) => addLog(f, `${COMMAND_LABEL[action.command]} ${pot?.name ?? ''} (สั่งผ่านผู้ช่วย)`));
          if (res.simulated) notes.push('กล่องควบคุมยังไม่ได้ต่อ คำสั่งถูกบันทึกในโหมดจำลอง');
        } catch {
          notes.push(`ส่งคำสั่งไปที่ ${pot?.name} ไม่สำเร็จ ตรวจสอบอินเทอร์เน็ตแล้วลองใหม่`);
        }
      }
    }
    return [...new Set(notes)];
  };

  const ask = async (raw: string) => {
    const text = raw.trim();
    if (!text || busy || !user) return;
    if (!consume(user.id, plan)) {
      push('assistant', `ใช้ผู้ช่วยครบ ${FREE_DAILY_QUOTA} ครั้งของวันนี้แล้ว อัปเกรดเป็น Pro เพื่อใช้ได้ไม่จำกัด`);
      return;
    }
    setLeft(remaining(user.id, plan));
    setInput('');
    push('user', text);
    setBusy(true);
    try {
      const result = interpret(farm, text, scopePotId);
      const notes = result.actions.length ? await run(result.actions) : [];
      push('assistant', [result.reply, ...notes].join('\n'));
    } finally {
      setBusy(false);
    }
  };

  const toggleListen = () => {
    const Recognition = getRecognition();
    if (!Recognition) {
      toast.error('เบราว์เซอร์นี้ไม่รองรับการสั่งด้วยเสียง ลองใช้ Chrome');
      return;
    }
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }
    const rec = new Recognition();
    rec.lang = 'th-TH';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (e) => {
      const said = e.results[0]?.[0]?.transcript ?? '';
      if (said) void ask(said);
    };
    rec.onerror = (e) => {
      if (e.error === 'not-allowed') toast.error('ยังไม่ได้อนุญาตให้ใช้ไมโครโฟน');
      else if (e.error !== 'no-speech' && e.error !== 'aborted') toast.error('ฟังเสียงไม่สำเร็จ ลองใหม่อีกครั้ง');
    };
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  return (
    <div className="premium-card p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-foreground">ผู้ช่วยฟาร์ม</h3>
        <button
          onClick={plan === 'free' ? onUpgrade : undefined}
          className="text-xs text-muted-foreground"
        >
          {plan === 'pro' ? 'Pro ใช้ได้ไม่จำกัด' : `เหลือ ${left}/${FREE_DAILY_QUOTA} ครั้งวันนี้`}
        </button>
      </div>

      <div
        ref={listRef}
        className={`flex flex-col gap-2 overflow-y-auto ${compact ? 'max-h-56' : 'max-h-[55vh]'}`}
        aria-live="polite"
      >
        {messages.map((m) => (
          <div
            key={m.id}
            className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm whitespace-pre-line break-words ${
              m.from === 'user'
                ? 'self-end bg-primary text-primary-foreground'
                : 'self-start bg-muted text-foreground'
            }`}
          >
            {m.text}
          </div>
        ))}
        {busy && (
          <div className="self-start bg-muted rounded-2xl px-3 py-2">
            <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
          </div>
        )}
      </div>

      <form
        className="flex items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void ask(input);
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="พิมพ์คำสั่ง..."
          aria-label="คำสั่งถึงผู้ช่วย"
          className="flex-1 min-w-0 px-3 py-2.5 rounded-xl bg-muted border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
        {canListen && (
          <button
            type="button"
            onClick={toggleListen}
            aria-label={listening ? 'หยุดฟัง' : 'สั่งด้วยเสียง'}
            className={`p-2.5 rounded-xl ${listening ? 'bg-destructive text-white animate-pulse' : 'bg-accent/10 text-accent'}`}
          >
            {listening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>
        )}
        <button
          type="submit"
          disabled={busy || !input.trim()}
          aria-label="ส่ง"
          className="p-2.5 rounded-xl bg-primary text-primary-foreground disabled:opacity-50"
        >
          <Send className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
};

export default AssistantPanel;
