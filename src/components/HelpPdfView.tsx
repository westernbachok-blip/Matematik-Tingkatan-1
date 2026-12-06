import React from 'react';
import { BookOpen, Compass, MessageCircle, Mic } from 'lucide-react';

interface HelpPdfViewProps {
  onOpenChat: () => void;
  onOpenVoice: () => void;
  onOpenContents: () => void;
}

export const HelpPdfView: React.FC<HelpPdfViewProps> = ({
  onOpenChat,
  onOpenVoice,
  onOpenContents,
}) => {
  return (
    <div className="bg-math-grid min-h-[calc(100vh-4rem)] py-8">
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="bg-white comic-panel rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <p className="text-xs font-bold text-blue-700">
              Panduan Pengguna · Matematik Tingkatan 1 (KSSM)
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-950">
              Pusat Bantuan &amp; Guru Matematik Digital
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
              Perlukan bantuan memahami sesuatu topik? Anda boleh berbual secara suara masa nyata atau bersembang teks dengan Guru Matematik Digital pada bila-bila masa.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenVoice}
              className="comic-button inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-gradient-to-b from-violet-600 to-purple-700 rounded-full cursor-pointer whitespace-nowrap"
            >
              <Mic className="w-4 h-4" />
              <span>Perbualan Suara</span>
            </button>
            <button
              type="button"
              onClick={onOpenChat}
              className="comic-button inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-slate-950 bg-yellow-300 hover:bg-yellow-200 rounded-full cursor-pointer whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Sembang AI</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-white comic-panel-sm rounded-2xl p-5 space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-sky-100 border-2 border-slate-900 flex items-center justify-center text-blue-800">
              <BookOpen className="w-5 h-5" />
            </div>
            <h2 className="font-display text-lg font-bold text-slate-950">
              1. Teroka 13 Bab KSSM
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              Buka <strong>Kandungan</strong> untuk memilih mana-mana daripada 13 bab lengkap dengan komik kefahaman, contoh berperingkat, aplikasi harian, rumusan visual dan latihan.
            </p>
          </div>

          <div className="bg-white comic-panel-sm rounded-2xl p-5 space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-violet-100 border-2 border-slate-900 flex items-center justify-center text-violet-800">
              <Compass className="w-5 h-5" />
            </div>
            <h2 className="font-display text-lg font-bold text-slate-950">
              2. Simulasi Penerokaan
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              Gunakan <strong>Penerokaan</strong> seperti Simulasi Penambahan Integer, Pokok Faktor, Sudut dan Teorem Pythagoras untuk memahami konsep secara visual.
            </p>
          </div>

          <div className="bg-white comic-panel-sm rounded-2xl p-5 space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-yellow-100 border-2 border-slate-900 flex items-center justify-center text-amber-800">
              <MessageCircle className="w-5 h-5" />
            </div>
            <h2 className="font-display text-lg font-bold text-slate-950">
              3. Sembang Pelbagai Peranan
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              Pilih antara <strong>Guru KSSM</strong>, <strong>Jurulatih Pantas</strong>, atau <strong>Rakan Sokratik</strong> untuk sejarah perbualan yang lengkap dengan rumus matematik.
            </p>
          </div>

          <div className="bg-white comic-panel-sm rounded-2xl p-5 space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 border-2 border-slate-900 flex items-center justify-center text-emerald-800">
              <Mic className="w-5 h-5" />
            </div>
            <h2 className="font-display text-lg font-bold text-slate-950">
              4. Perbualan Suara Langsung
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              Aktifkan mikrofon dalam mod <strong>Perbualan Suara</strong> untuk bertanya secara lisan dan mendengar penjelasan terus daripada Guru Matematik Digital.
            </p>
          </div>
        </div>

        <div className="text-center pt-2">
          <button
            type="button"
            onClick={onOpenContents}
            className="comic-button px-8 py-3 text-sm font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-full cursor-pointer"
          >
            Kembali ke Senarai Kandungan 13 Bab
          </button>
        </div>
      </section>
    </div>
  );
};
