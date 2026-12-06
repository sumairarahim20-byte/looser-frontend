import { useEffect, useState } from 'react';
import { adminApi } from '../api/endpoints';
import { AppShell } from '../components/AppShell';
import { useAuth } from '../context/AuthContext';

export function HelpFaqPage() {
  const { lang } = useAuth();
  const [faqs, setFaqs] = useState([]);

  useEffect(() => {
    adminApi
      .getFaqs()
      .then(setFaqs)
      .catch(() => setFaqs([]));
  }, []);

  return (
    <AppShell
      title={lang === 'ur' ? 'سہولت پالیسیاں اور سوالات' : 'Sahulat Policies & FAQ'}
      subtitle={
        lang === 'ur'
          ? 'تصدیق کے اصول، ڈبل چارج سے تحفظ اور عوامی کیو آر پرائیویسی'
          : 'Verification standards, idempotent wallet protection, and public QR tracking privacy'
      }
    >
      <div className="max-w-3xl space-y-4">
        {faqs.map((faq) => (
          <div key={faq.id} className="bg-white rounded-2xl p-6 border border-[#ECECF4]">
            <h2 className="text-base font-bold text-[#030229]">
              {lang === 'ur' ? faq.questionUr : faq.question}
            </h2>
            <p className="text-sm text-[#4B5563] mt-2 leading-relaxed">
              {lang === 'ur' ? faq.answerUr : faq.answer}
            </p>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
