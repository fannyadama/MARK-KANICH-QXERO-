import React, { useState } from 'react';
import logoImg from '../assets/mark_kanich_logo.jpg';
import { Maximize2, X, Download } from 'lucide-react';

interface QxeroLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'hero';
  showText?: boolean;
  showBadge?: boolean;
  allowZoom?: boolean;
  className?: string;
}

export const QxeroLogo: React.FC<QxeroLogoProps> = ({
  size = 'md',
  showText = true,
  showBadge = true,
  allowZoom = true,
  className = '',
}) => {
  const [isZoomed, setIsZoomed] = useState(false);

  // Exact sizes preserving full 1:1 aspect ratio with zero cropping
  const dimensions = {
    sm: 'w-10 h-10',
    md: 'w-14 h-14 sm:w-16 sm:h-16',
    lg: 'w-24 h-24 sm:w-28 sm:h-28',
    hero: 'w-48 h-48 sm:w-60 sm:h-60',
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-2xl',
    hero: 'text-3xl',
  };

  return (
    <>
      <div className={`flex items-center gap-3.5 select-none ${className}`}>
        {/* Unmodified, Uncropped Logo - Full Graphic in its Entirety */}
        <div
          onClick={() => allowZoom && setIsZoomed(true)}
          className={`relative ${dimensions[size]} shrink-0 bg-white rounded-2xl shadow-xl shadow-black/40 border border-zinc-200/80 p-1 flex items-center justify-center cursor-pointer group transition-transform duration-300 hover:scale-105 overflow-hidden`}
          title="Logo officiel Mark Kanich - Cliquer pour agrandir en intégralité"
        >
          {/* Logo Image in its absolute entirety (object-contain, no cropping) */}
          <img
            src={logoImg}
            alt="Logo officiel Mark Kanich"
            className="w-full h-full object-contain block"
          />

          {allowZoom && (
            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity rounded-2xl">
              <span className="p-1 rounded-full bg-black/60 text-white">
                <Maximize2 className="w-3.5 h-3.5" />
              </span>
            </div>
          )}
        </div>

        {/* Brand Text */}
        {showText && (
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className={`font-black tracking-tight text-white ${textSizes[size]} font-sans leading-none flex items-center`}>
                MARK KANICH QXERO
              </span>
              {showBadge && (
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  PRO
                </span>
              )}
            </div>
            <span className="text-[10px] tracking-widest uppercase text-zinc-400 font-semibold mt-1 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
              FINANCIAL OS PRO &bull; STRIPE CONNECT
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            </span>
          </div>
        )}
      </div>

      {/* Modal: View Full Logo in 100% Native Resolution */}
      {isZoomed && (
        <div
          onClick={() => setIsZoomed(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md cursor-pointer animate-in fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-xl w-full bg-zinc-900 border border-zinc-700 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div>
                <h4 className="text-base font-bold text-white tracking-wide">
                  Logo Officiel Mark Kanich (Version Intégrale)
                </h4>
                <p className="text-xs text-zinc-400">
                  Design & couleurs d&apos;origine sans modification
                </p>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={logoImg}
                  download="mark_kanich_logo.jpg"
                  className="p-2 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors"
                  title="Télécharger l'image"
                >
                  <Download className="w-4 h-4" />
                </a>
                <button
                  onClick={() => setIsZoomed(false)}
                  className="p-2 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Complete Image - Uncropped */}
            <div className="w-full bg-white rounded-2xl p-4 shadow-inner flex items-center justify-center border border-zinc-300">
              <img
                src={logoImg}
                alt="Logo Mark Kanich en intégralité"
                className="w-full max-h-[65vh] object-contain"
              />
            </div>

            <div className="flex items-center justify-between text-xs text-zinc-400 pt-2">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                Format d&apos;origine préservé (1:1 carré)
              </span>
              <span className="font-mono text-[11px] text-zinc-500">
                Couleurs officielles : Vert &bull; Blanc &bull; Orange
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
