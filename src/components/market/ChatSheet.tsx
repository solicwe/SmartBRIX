import { useEffect, useRef, useState } from 'react';
import { Send, User, X } from 'lucide-react';
import { toast } from 'sonner';
import { messagesOf, sendMessage, type ChatMessage } from '@/lib/backend/market';

interface ChatSheetProps {
  threadId: string;
  as: ChatMessage['from'];
  myName: string;
  title: string;
  subtitle?: string;
  logo?: string;
  onClose: () => void;
}

// Messages between one buyer and one shop. The buyer opens it from a listing
// or the shop page; the seller opens the same thread from Recipe Studio.
const ChatSheet = ({ threadId, as, myName, title, subtitle, logo, onClose }: ChatSheetProps) => {
  const [messages, setMessages] = useState(() => messagesOf(threadId));
  const [text, setText] = useState('');
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    end.current?.scrollIntoView?.({ block: 'end' });
  }, [messages.length]);

  const send = () => {
    try {
      sendMessage(threadId, as, myName, text);
      setText('');
      setMessages(messagesOf(threadId));
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div role="dialog" aria-label={`แชทกับ ${title}`} className="relative w-full max-w-lg bg-card rounded-t-3xl shadow-2xl animate-slide-up h-[70vh] flex flex-col">
        <div className="p-4 border-b border-border flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-xl">{logo ?? <User className="w-5 h-5 text-primary" />}</div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-foreground truncate">{title}</p>
            {subtitle && <p className="text-xs text-muted-foreground truncate">{subtitle}</p>}
          </div>
          <button onClick={onClose} aria-label="ปิดแชท" className="p-2 rounded-xl bg-muted hover:bg-muted/80">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3" aria-live="polite">
          {messages.length === 0 && (
            <p className="text-center text-muted-foreground text-sm py-8">
              {as === 'buyer' ? 'ถามเรื่องสูตร การตั้งค่า หรือขอคำแนะนำจากเจ้าของสูตรได้เลย' : 'ยังไม่มีข้อความ'}
            </p>
          )}
          {messages.map((m) => {
            const mine = m.from === as;
            return (
              <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[80%] px-3 py-2 rounded-2xl ${
                    mine ? 'bg-primary text-primary-foreground rounded-br-md' : 'bg-muted text-foreground rounded-bl-md'
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{m.text}</p>
                  <p className={`text-[10px] mt-0.5 ${mine ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                    {m.auto ? 'ตอบกลับอัตโนมัติ · ' : ''}
                    {new Date(m.createdAt).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            );
          })}
          <div ref={end} />
        </div>

        <div className="p-4 border-t border-border flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send()}
            placeholder="พิมพ์ข้อความ..."
            aria-label="ข้อความ"
            className="flex-1 px-4 py-2.5 rounded-xl bg-muted focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <button onClick={send} disabled={!text.trim()} aria-label="ส่งข้อความ" className="px-4 rounded-xl bg-primary text-primary-foreground disabled:opacity-50">
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatSheet;
