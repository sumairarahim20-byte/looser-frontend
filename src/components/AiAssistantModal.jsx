import { Send, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { extractErrorMessage } from '../api/client';
import { assistantApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';

export function AiAssistantModal({ open, onClose }) {
  const { lang } = useAuth();
  const [prompt, setPrompt] = useState('');
  const [reply, setReply] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setLoading(true);
    setError('');
    try {
      const answer = await assistantApi.suggest(prompt.trim(), lang);
      setReply(answer);
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not reach Sahulat AI Assistant.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-2xl border border-[#ECECF4] max-w-lg w-full p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#F0EFFF] text-[#605BFF] flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#030229]">
                {lang === 'ur' ? 'سہولت اسمارٹ اسسٹنٹ' : 'Sahulat AI Assistant'}
              </h2>
              <p className="text-xs text-[#6B7280]">
                {lang === 'ur'
                  ? 'اردو یا انگریزی میں سروس تلاش کریں اور مشورہ لیں'
                  : 'Ask in English or Urdu to match verified services'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#6B7280] hover:text-[#030229] hover:bg-[#F4F5F7]"
            aria-label="Close assistant"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <textarea
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={
              lang === 'ur'
                ? 'مثال: مجھے کراچی ڈی ایچ اے میں اے سی سروس چاہیے...'
                : 'e.g. Need an AC technician in DHA Karachi or home physiotherapy in Lahore...'
            }
            className="w-full rounded-xl bg-[#F4F5F7] px-4 py-3 text-sm text-[#030229] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#605BFF]"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading || !prompt.trim()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#605BFF] hover:bg-[#4E49E6] text-white text-xs font-semibold transition-colors disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{loading ? 'Thinking...' : lang === 'ur' ? 'جواب حاصل کریں' : 'Ask Sahulat'}</span>
            </button>
          </div>
        </form>

        {error && (
          <div className="rounded-xl bg-[#FEECEC] px-4 py-3 text-xs text-[#DC2626]">
            {error}
          </div>
        )}

        {reply && (
          <div className="rounded-xl bg-[#F7F7FB] border border-[#ECECF4] p-4 text-sm text-[#030229] whitespace-pre-wrap leading-relaxed max-h-64 overflow-y-auto">
            {reply}
          </div>
        )}
      </div>
    </div>
  );
}
