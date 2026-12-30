interface FloatingMathCardsProps {
  parallaxX: number; // -1..1
  parallaxY: number; // -1..1
  visible: boolean;
}

/**
 * Translucent, perspective-tilted Applied Mathematics & AI visual cards
 * orbiting freely around the large studio-graded portrait silhouette.
 * Carefully positioned inside safe margins so no card clips at the viewport edge
 * and Sefiane's eyes, glasses, and expression stay completely clear.
 */
export function FloatingMathCards({
  parallaxX,
  parallaxY,
  visible,
}: FloatingMathCardsProps) {
  const opacityClass = visible ? 'opacity-100' : 'opacity-0 pointer-events-none';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-visible transition-opacity duration-500 ${opacityClass}`}
    >
      {/* Card 1: Upper-Right Time Series Forecast Curve */}
      <div
        className="hidden sm:block absolute right-[3%] lg:right-[5%] top-[10%] lg:top-[12%] w-[168px] lg:w-[198px] rounded-[10px] border border-[#F4ECE6]/16 bg-[#140906]/50 backdrop-blur-md p-[11px] shadow-[0_20px_44px_-22px_rgba(0,0,0,0.92)]"
        style={{
          transform: `perspective(950px) rotateY(${-20 + parallaxX * 7}deg) rotateX(${6 - parallaxY * 5}deg) rotateZ(-3deg) translate3d(${parallaxX * -15}px, ${parallaxY * -10}px, 28px)`,
          transition: 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <div className="flex items-center justify-between mb-[6px]">
          <span className="font-mono-tabular text-[9.5px] tracking-[0.04em] text-[#F4ECE6]/88">
            f(t + h)
          </span>
          <span className="font-mono-tabular text-[8.5px] text-[#FF7A59]">
            Forecast
          </span>
        </div>
        <svg viewBox="0 0 160 56" className="w-full h-[46px] block overflow-visible">
          <defs>
            <linearGradient id="fmForecastFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FF5C35" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#FF5C35" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M 2 40 C 16 32, 24 44, 38 30 S 60 18, 76 26 S 98 34, 114 16 S 138 14, 158 8"
            fill="none"
            stroke="#FF5C35"
            strokeWidth="1.6"
          />
          <path
            d="M 96 29 C 110 18, 128 18, 158 8 L 158 24 C 132 30, 112 34, 96 29 Z"
            fill="url(#fmForecastFill)"
          />
          <path
            d="M 2 40 C 16 32, 24 44, 38 30 S 60 18, 76 26 S 98 34, 114 16"
            fill="none"
            stroke="#F4ECE6"
            strokeOpacity="0.72"
            strokeWidth="1.15"
          />
          {[38, 76, 114].map((x, i) => (
            <circle
              key={x}
              cx={x}
              cy={[30, 26, 16][i]}
              r="2.2"
              fill={i === 2 ? '#FF5C35' : '#F4ECE6'}
            />
          ))}
        </svg>
        <div className="mt-[4px] flex items-center gap-[6px]">
          <span className="h-[2px] flex-1 bg-[#F4ECE6]/14" />
          <span className="font-mono-tabular text-[8px] text-[#C9B5AA]/78 whitespace-nowrap">
            seasonal · lag
          </span>
        </div>
      </div>

      {/* Card 2: Mid-Left Gradient Descent Contours (tucked near lower-left shoulder, clear of eyes) */}
      <div
        className="hidden sm:block absolute left-[2%] lg:left-[8%] bottom-[22%] lg:bottom-[20%] w-[162px] lg:w-[190px] rounded-[10px] border border-[#F4ECE6]/16 bg-[#130805]/56 backdrop-blur-md p-[10px] shadow-[0_20px_42px_-20px_rgba(0,0,0,0.92)]"
        style={{
          transform: `perspective(950px) rotateY(${22 + parallaxX * 8}deg) rotateX(${5 - parallaxY * 5}deg) rotateZ(4deg) translate3d(${parallaxX * -18}px, ${parallaxY * -12}px, 34px)`,
          transition: 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <div className="flex items-center justify-between mb-[5px]">
          <span className="font-mono-tabular text-[9.5px] text-[#F4ECE6]/88">
            ∇L(θ)
          </span>
          <span className="font-mono-tabular text-[8.5px] text-[#C9B5AA]/82">
            argmin
          </span>
        </div>
        <svg viewBox="0 0 148 48" className="w-full h-[40px] block">
          <ellipse cx="76" cy="24" rx="64" ry="19" fill="none" stroke="#F4ECE6" strokeOpacity="0.14" strokeWidth="1" />
          <ellipse cx="76" cy="24" rx="44" ry="13" fill="none" stroke="#F4ECE6" strokeOpacity="0.24" strokeWidth="1" />
          <ellipse cx="76" cy="24" rx="24" ry="7" fill="none" stroke="#FF5C35" strokeOpacity="0.52" strokeWidth="1" />
          <path
            d="M 18 11 Q 44 13, 56 20 T 76 24"
            fill="none"
            stroke="#FF5C35"
            strokeWidth="1.5"
            strokeDasharray="3 2"
          />
          <circle cx="18" cy="11" r="2.2" fill="#F4ECE6" />
          <circle cx="76" cy="24" r="3" fill="#FF5C35" />
        </svg>
        <div className="mt-[3px] flex items-center justify-between font-mono-tabular text-[8px] text-[#B89F92]/80">
          <span>optimization</span>
          <span>convex</span>
        </div>
      </div>

      {/* Card 3: Lower-Right Neural Weight Matrix */}
      <div
        className="hidden sm:block absolute right-[3%] lg:right-[6%] bottom-[16%] lg:bottom-[15%] w-[156px] lg:w-[178px] rounded-[10px] border border-[#F4ECE6]/15 bg-[#120805]/54 backdrop-blur-md p-[10px] shadow-[0_20px_42px_-20px_rgba(0,0,0,0.9)]"
        style={{
          transform: `perspective(950px) rotateY(${-18 + parallaxX * 6}deg) rotateX(${-4 - parallaxY * 4}deg) rotateZ(2deg) translate3d(${parallaxX * -12}px, ${parallaxY * -8}px, 20px)`,
          transition: 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <div className="flex items-center justify-between mb-[6px]">
          <span className="font-mono-tabular text-[9px] text-[#F4ECE6]/84">
            W ∈ ℝⁿˣᵐ
          </span>
          <span className="font-mono-tabular text-[8px] text-[#FF7A59]">
            tensor
          </span>
        </div>
        <div className="grid grid-cols-6 gap-[3px]">
          {[
            0.16, 0.42, 0.85, 0.32, 0.64, 0.24,
            0.38, 0.92, 0.48, 0.72, 0.22, 0.56,
            0.76, 0.28, 0.62, 0.96, 0.44, 0.18,
          ].map((weight, i) => (
            <span
              key={i}
              className="block h-[8px] rounded-[1px]"
              style={{
                backgroundColor:
                  weight > 0.78
                    ? `rgba(244, 236, 230, ${0.44 + weight * 0.28})`
                    : weight > 0.45
                      ? `rgba(255, 92, 53, ${0.34 + weight * 0.42})`
                      : `rgba(180, 62, 25, ${0.2 + weight * 0.4})`,
              }}
            />
          ))}
        </div>
      </div>

      {/* Card 4: Upper-Left Eigenvalue Spectrum (subtle depth layer) */}
      <div
        className="hidden md:block absolute left-[6%] lg:left-[12%] top-[18%] lg:top-[16%] w-[118px] rounded-[8px] border border-[#F4ECE6]/12 bg-[#120805]/40 backdrop-blur-sm p-[8px]"
        style={{
          transform: `perspective(950px) rotateY(${24 + parallaxX * 5}deg) rotateX(${4 - parallaxY * 4}deg) rotateZ(-5deg) translate3d(${parallaxX * -7}px, ${parallaxY * -5}px, -10px)`,
          transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
          opacity: 0.78,
        }}
      >
        <div className="font-mono-tabular text-[8px] text-[#C9B5AA]/75 mb-[5px]">
          λᵢ spectrum
        </div>
        <div className="flex items-end gap-[3px] h-[24px]">
          {[92, 74, 58, 46, 32, 24, 18, 12, 8].map((h, idx) => (
            <span
              key={idx}
              className="flex-1 rounded-[1px]"
              style={{
                height: `${h}%`,
                backgroundColor:
                  idx < 2 ? '#FF5C35' : idx < 5 ? 'rgba(244,236,230,0.46)' : 'rgba(244,236,230,0.2)',
              }}
            />
          ))}
        </div>
      </div>

      {/* Mobile accent micro-chip */}
      <div
        className="sm:hidden absolute right-[4%] bottom-[22%] rounded-[8px] border border-[#F4ECE6]/16 bg-[#140805]/68 backdrop-blur-md px-[9px] py-[6px]"
        style={{ transform: 'rotate(-3deg)' }}
      >
        <div className="font-mono-tabular text-[9px] text-[#FF7A59]">∇L(θ)</div>
        <div className="font-mono-tabular text-[8px] text-[#F4ECE6]/82">AI · Math</div>
      </div>
    </div>
  );
}
