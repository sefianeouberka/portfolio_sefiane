import type { CuratedProject } from '../types/portfolio';

interface ProjectVisualPlateProps {
  project: CuratedProject;
  variant?: 'card' | 'modal';
}

function LossLandscapePlate() {
  const rings = [
    { rx: 196, ry: 92, op: 0.14, stroke: '#F4ECE6' },
    { rx: 162, ry: 75, op: 0.18, stroke: '#F4ECE6' },
    { rx: 130, ry: 59, op: 0.24, stroke: '#C9B5AA' },
    { rx: 100, ry: 45, op: 0.32, stroke: '#FF7A59' },
    { rx: 72, ry: 32, op: 0.44, stroke: '#FF5C35' },
    { rx: 46, ry: 20, op: 0.62, stroke: '#FF5C35' },
    { rx: 22, ry: 9.5, op: 0.85, stroke: '#F4ECE6' },
  ];

  const pathNodes: Array<[number, number]> = [
    [94, 78],
    [144, 118],
    [192, 108],
    [224, 148],
    [252, 142],
    [270, 162],
    [280, 158],
  ];

  return (
    <svg
      viewBox="0 0 560 320"
      className="w-full h-full block transition-transform duration-500 ease-out group-hover:scale-[1.03]"
      role="img"
      aria-label="Optimization loss landscape contour diagram with gradient descent path"
    >
      <defs>
        <radialGradient id="mlGlow" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#FF5C35" stopOpacity="0.32" />
          <stop offset="55%" stopColor="#8B2E12" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#0B0503" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="mlPathGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F4ECE6" stopOpacity="0.7" />
          <stop offset="60%" stopColor="#FF5C35" />
          <stop offset="100%" stopColor="#F4ECE6" />
        </linearGradient>
      </defs>

      <rect width="560" height="320" fill="#0D0604" />
      <rect width="560" height="320" fill="url(#mlGlow)" />

      {/* Subtle architectural coordinate crosshairs */}
      <g stroke="rgba(244,236,230,0.07)" strokeWidth="1">
        <line x1="0" y1="158" x2="560" y2="158" />
        <line x1="280" y1="0" x2="280" y2="320" />
        <line x1="140" y1="0" x2="140" y2="320" strokeDasharray="3 6" />
        <line x1="420" y1="0" x2="420" y2="320" strokeDasharray="3 6" />
      </g>

      {/* Secondary saddle basin (subtle depth) */}
      <g transform="translate(415 215) rotate(-18)" opacity="0.45">
        <ellipse rx="78" ry="38" fill="none" stroke="#F4ECE6" strokeOpacity="0.14" strokeWidth="1" />
        <ellipse rx="50" ry="24" fill="none" stroke="#FF5C35" strokeOpacity="0.22" strokeWidth="1" />
        <ellipse rx="24" ry="11" fill="none" stroke="#F4ECE6" strokeOpacity="0.26" strokeWidth="1" />
      </g>

      {/* Primary optimization loss contours */}
      <g transform="translate(280 158) rotate(-12)">
        {rings.map((ring, idx) => (
          <ellipse
            key={idx}
            rx={ring.rx}
            ry={ring.ry}
            fill={idx === rings.length - 1 ? 'rgba(255,92,53,0.16)' : 'none'}
            stroke={ring.stroke}
            strokeOpacity={ring.op}
            strokeWidth={idx >= 5 ? 1.35 : 1}
          />
        ))}
      </g>

      {/* Gradient descent trajectory */}
      <polyline
        points={pathNodes.map(([x, y]) => `${x},${y}`).join(' ')}
        fill="none"
        stroke="url(#mlPathGrad)"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {pathNodes.map(([x, y], i) => (
        <g key={i}>
          {i === pathNodes.length - 1 && (
            <circle cx={x} cy={y} r="11" fill="rgba(255,92,53,0.2)" stroke="#FF5C35" strokeWidth="1" />
          )}
          <circle
            cx={x}
            cy={y}
            r={i === 0 ? 4 : i === pathNodes.length - 1 ? 4.5 : 2.6}
            fill={i === pathNodes.length - 1 ? '#FF5C35' : '#F4ECE6'}
          />
        </g>
      ))}

      {/* Clean mathematical formula caption */}
      <text
        x="26"
        y="34"
        fill="#B89F92"
        fontSize="11"
        fontFamily="IBM Plex Mono, ui-monospace, monospace"
      >
        LOSS SURFACE · L(θ₁, θ₂)
      </text>
      <text
        x="26"
        y="292"
        fill="#F4ECE6"
        fillOpacity="0.88"
        fontSize="13"
        fontFamily="IBM Plex Mono, ui-monospace, monospace"
      >
        θₜ₊₁ = θₜ − η ∇L(θₜ)
      </text>
      <text
        x="534"
        y="292"
        textAnchor="end"
        fill="#FF8C70"
        fontSize="11"
        fontFamily="IBM Plex Mono, ui-monospace, monospace"
      >
        global minimum
      </text>
    </svg>
  );
}

function TensorLayersPlate() {
  const layers = [
    { dy: 52, label: 'X', tone: 'rgba(244,236,230,0.08)', stroke: 'rgba(244,236,230,0.28)', accent: '#C9B5AA' },
    { dy: 0, label: 'W', tone: 'rgba(255,92,53,0.14)', stroke: 'rgba(255,92,53,0.65)', accent: '#FF5C35' },
    { dy: -52, label: 'Y', tone: 'rgba(244,236,230,0.1)', stroke: 'rgba(244,236,230,0.48)', accent: '#F4ECE6' },
  ];

  // Isometric diamond slab vertices centered at (0,0)
  const w = 128;
  const h = 44;
  const grid = 4;

  return (
    <svg
      viewBox="0 0 560 320"
      className="w-full h-full block"
      role="img"
      aria-label="Isometric layered tensor transformation diagram"
    >
      <defs>
        <radialGradient id="ttGlow" cx="52%" cy="50%" r="54%">
          <stop offset="0%" stopColor="#FF5C35" stopOpacity="0.3" />
          <stop offset="60%" stopColor="#6E240E" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#0B0503" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="560" height="320" fill="#0D0604" />
      <rect width="560" height="320" fill="url(#ttGlow)" />

      {/* Perspective floor grid */}
      <g stroke="rgba(244,236,230,0.06)" strokeWidth="1">
        {[-120, -60, 0, 60, 120].map((d) => (
          <line key={`a${d}`} x1={280 + d - 160} y1={285} x2={280 + d + 160} y2={205} />
        ))}
        <line x1="80" y1="245" x2="480" y2="245" strokeDasharray="3 6" />
      </g>

      {/* Vertical corner projection rays connecting the 3 tensor slabs */}
      <g stroke="rgba(255,92,53,0.28)" strokeWidth="1" strokeDasharray="3 4">
        <line x1={280 - w} y1={108} x2={280 - w} y2={212} />
        <line x1={280 + w} y1={108} x2={280 + w} y2={212} />
        <line x1={280} y1={108 - h} x2={280} y2={212 - h} />
        <line x1={280} y1={108 + h} x2={280} y2={212 + h} />
      </g>

      {/* Stacked Isometric Tensor Slabs (spread smoothly on hover) */}
      {layers.map((layer, layerIdx) => {
        const hoverShift = layerIdx === 0 ? 'group-hover:translate-y-[8px]' : layerIdx === 2 ? 'group-hover:translate-y-[-8px]' : '';
        return (
          <g
            key={layer.label}
            className={`transition-transform duration-500 ease-out ${hoverShift}`}
          >
            <g transform={`translate(280 ${160 + layer.dy})`}>
              {/* Slab base fill */}
              <polygon
                points={`0,${-h} ${w},0 0,${h} ${-w},0`}
                fill={layer.tone}
                stroke={layer.stroke}
                strokeWidth="1.25"
              />

              {/* Matrix cell grid inside the isometric slab */}
              {Array.from({ length: grid - 1 }).map((_, k) => {
                const t = (k + 1) / grid;
                const ax = -w + t * w;
                const ay = -t * h;
                const bx = t * w;
                const by = h - t * h;
                return (
                  <g key={k} stroke="rgba(244,236,230,0.14)" strokeWidth="0.9">
                    <line x1={ax} y1={ay} x2={bx} y2={by} />
                    <line x1={-ax} y1={ay} x2={-bx} y2={by} />
                  </g>
                );
              })}

              {/* Highlighted active weight cells */}
              {[
                { u: 0.25, v: 0.5, bright: true },
                { u: 0.5, v: 0.25, bright: layerIdx === 1 },
                { u: 0.75, v: 0.5, bright: layerIdx !== 0 },
                { u: 0.5, v: 0.75, bright: true },
              ].map((c, ci) => {
                const cx = (c.u - c.v) * w * 0.7;
                const cy = (c.u + c.v - 1) * h * 0.7;
                if (!c.bright) return null;
                return (
                  <circle
                    key={ci}
                    cx={cx}
                    cy={cy}
                    r={layerIdx === 1 ? 4.2 : 3}
                    fill={layer.accent}
                    fillOpacity={layerIdx === 1 ? 0.95 : 0.72}
                  />
                );
              })}

              {/* Layer dimension tick line */}
              <line x1={w + 10} y1="0" x2={w + 34} y2="0" stroke={layer.stroke} strokeWidth="1" />
              <text
                x={w + 42}
                y="4"
                fill={layer.accent}
                fontSize="12"
                fontWeight="500"
                fontFamily="IBM Plex Mono, ui-monospace, monospace"
              >
                {layer.label}
              </text>
            </g>
          </g>
        );
      })}

      <text
        x="26"
        y="34"
        fill="#B89F92"
        fontSize="11"
        fontFamily="IBM Plex Mono, ui-monospace, monospace"
      >
        TENSOR ALGEBRA · VECTORIZED
      </text>
      <text
        x="26"
        y="292"
        fill="#F4ECE6"
        fillOpacity="0.88"
        fontSize="13"
        fontFamily="IBM Plex Mono, ui-monospace, monospace"
      >
        Y = σ(W · X + b)
      </text>
      <text
        x="534"
        y="292"
        textAnchor="end"
        fill="#FF8C70"
        fontSize="11"
        fontFamily="IBM Plex Mono, ui-monospace, monospace"
      >
        ℝⁿˣᵐ
      </text>
    </svg>
  );
}

function TimeSeriesPlate() {
  const historical =
    'M 34 218 L 62 198 L 90 210 L 118 176 L 146 190 L 174 152 L 202 172 L 230 144 L 258 162 L 286 128 L 314 148 L 342 118 L 370 132';
  const smoothCurve =
    'M 34 216 C 78 202, 108 184, 152 174 S 234 154, 286 138 S 338 128, 370 124';
  const forecastLine = 'M 370 124 C 412 112, 456 98, 526 84';
  const forecastBand =
    'M 370 124 C 412 104, 458 84, 526 56 L 526 116 C 460 116, 412 124, 370 124 Z';
  const residuals =
    'M 34 248 L 62 238 L 90 256 L 118 242 L 146 254 L 174 234 L 202 252 L 230 240 L 258 256 L 286 236 L 314 252 L 342 242 L 370 248';

  return (
    <svg
      viewBox="0 0 560 320"
      className="w-full h-full block transition-transform duration-500 ease-out group-hover:scale-[1.02]"
      role="img"
      aria-label="Time series seasonal decomposition and forecast cone diagram"
    >
      <defs>
        <radialGradient id="tsGlow" cx="72%" cy="38%" r="52%">
          <stop offset="0%" stopColor="#FF5C35" stopOpacity="0.32" />
          <stop offset="60%" stopColor="#6E240E" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#0B0503" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="tsCone" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FF5C35" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#FF5C35" stopOpacity="0.06" />
        </linearGradient>
      </defs>

      <rect width="560" height="320" fill="#0D0604" />
      <rect width="560" height="320" fill="url(#tsGlow)" />

      {/* Horizontal guide rules */}
      <g stroke="rgba(244,236,230,0.07)" strokeWidth="1">
        {[84, 134, 184, 248].map((y) => (
          <line key={y} x1="34" y1={y} x2="526" y2={y} />
        ))}
      </g>

      {/* Forecast horizon split line */}
      <line
        x1="370"
        y1="52"
        x2="370"
        y2="262"
        stroke="rgba(255,92,53,0.55)"
        strokeWidth="1"
        strokeDasharray="4 4"
      />
      <text
        x="376"
        y="64"
        fill="#FF8C70"
        fontSize="10.5"
        fontFamily="IBM Plex Mono, ui-monospace, monospace"
      >
        t = T · horizon +h
      </text>

      {/* Confidence cone */}
      <path d={forecastBand} fill="url(#tsCone)" />

      {/* Observed noisy series */}
      <path d={historical} fill="none" stroke="rgba(244,236,230,0.34)" strokeWidth="1.25" />

      {/* Decomposed smooth signal */}
      <path d={smoothCurve} fill="none" stroke="#F4ECE6" strokeWidth="1.8" />

      {/* Forecast extension */}
      <path
        d={forecastLine}
        fill="none"
        stroke="#FF5C35"
        strokeWidth="2.2"
        strokeDasharray="6 4"
      />

      {/* Residual band baseline */}
      <path d={residuals} fill="none" stroke="rgba(255,122,89,0.42)" strokeWidth="1.15" />

      {/* Key inflection markers */}
      {[
        [174, 152],
        [286, 128],
        [370, 124],
        [526, 84],
      ].map(([cx, cy], idx) => (
        <g key={idx}>
          {idx >= 2 && (
            <circle cx={cx} cy={cy} r="8" fill="rgba(255,92,53,0.22)" />
          )}
          <circle
            cx={cx}
            cy={cy}
            r={idx >= 2 ? 4 : 2.8}
            fill={idx >= 2 ? '#FF5C35' : '#F4ECE6'}
          />
        </g>
      ))}

      <text
        x="26"
        y="34"
        fill="#B89F92"
        fontSize="11"
        fontFamily="IBM Plex Mono, ui-monospace, monospace"
      >
        TEMPORAL DECOMPOSITION
      </text>
      <text
        x="26"
        y="292"
        fill="#F4ECE6"
        fillOpacity="0.88"
        fontSize="13"
        fontFamily="IBM Plex Mono, ui-monospace, monospace"
      >
        ŷₜ₊ₕ = Tₜ + Sₜ + εₜ
      </text>
      <text
        x="534"
        y="292"
        textAnchor="end"
        fill="#FF8C70"
        fontSize="11"
        fontFamily="IBM Plex Mono, ui-monospace, monospace"
      >
        lag features
      </text>
    </svg>
  );
}

function RegressionPlanePlate() {
  const samplePoints: Array<{ x: number; y: number; planeY: number }> = [
    { x: 118, y: 178, planeY: 204 },
    { x: 158, y: 214, planeY: 194 },
    { x: 198, y: 152, planeY: 184 },
    { x: 238, y: 196, planeY: 174 },
    { x: 276, y: 132, planeY: 162 },
    { x: 318, y: 182, planeY: 150 },
    { x: 360, y: 116, planeY: 138 },
    { x: 404, y: 148, planeY: 126 },
    { x: 446, y: 92, planeY: 114 },
  ];

  return (
    <svg
      viewBox="0 0 560 320"
      className="w-full h-full block transition-transform duration-500 ease-out group-hover:scale-[1.02]"
      role="img"
      aria-label="Regularized regression hyperplane with vertical residual error bars"
    >
      <defs>
        <radialGradient id="rgGlow" cx="55%" cy="46%" r="54%">
          <stop offset="0%" stopColor="#FF5C35" stopOpacity="0.3" />
          <stop offset="60%" stopColor="#6E240E" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#0B0503" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="rgPlane" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#2A120A" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#FF5C35" stopOpacity="0.24" />
        </linearGradient>
      </defs>

      <rect width="560" height="320" fill="#0D0604" />
      <rect width="560" height="320" fill="url(#rgGlow)" />

      {/* Fitted tilted regression hyperplane */}
      <polygon
        points="64,226 154,180 500,82 418,162"
        fill="url(#rgPlane)"
        stroke="rgba(255,92,53,0.62)"
        strokeWidth="1.35"
      />

      {/* Hyperplane diagonal wire mesh */}
      <g stroke="rgba(244,236,230,0.12)" strokeWidth="0.9">
        <line x1="150" y1="210" x2="238" y2="156" />
        <line x1="242" y1="194" x2="328" y2="130" />
        <line x1="334" y1="178" x2="416" y2="106" />
        <line x1="108" y1="204" x2="458" y2="122" stroke="rgba(255,92,53,0.42)" strokeWidth="1.15" />
      </g>

      {/* Residual vertical connectors & observed points */}
      {samplePoints.map((pt, idx) => (
        <g key={idx}>
          <line
            x1={pt.x}
            y1={pt.y}
            x2={pt.x}
            y2={pt.planeY}
            stroke={pt.y < pt.planeY ? 'rgba(244,236,230,0.48)' : 'rgba(255,92,53,0.65)'}
            strokeWidth="1.2"
            strokeDasharray="2 3"
          />
          <circle cx={pt.x} cy={pt.planeY} r="2.2" fill="#FF5C35" fillOpacity="0.85" />
          <circle
            cx={pt.x}
            cy={pt.y}
            r="4.2"
            fill={pt.y < pt.planeY ? '#F4ECE6' : '#FF5C35'}
            stroke="#0D0604"
            strokeWidth="1.2"
          />
        </g>
      ))}

      {/* Subtle mini log-transform bell curve inset top-right */}
      <g transform="translate(414 196)">
        <rect
          width="118"
          height="62"
          rx="4"
          fill="rgba(13,6,4,0.82)"
          stroke="rgba(244,236,230,0.16)"
          strokeWidth="1"
        />
        <text
          x="10"
          y="16"
          fill="#B89F92"
          fontSize="8.5"
          fontFamily="IBM Plex Mono, ui-monospace, monospace"
        >
          log(y) residuals
        </text>
        <path
          d="M 10 50 C 26 50, 38 46, 48 32 S 62 18, 70 32 S 92 50, 108 50"
          fill="rgba(255,92,53,0.18)"
          stroke="#FF5C35"
          strokeWidth="1.4"
        />
      </g>

      <text
        x="26"
        y="34"
        fill="#B89F92"
        fontSize="11"
        fontFamily="IBM Plex Mono, ui-monospace, monospace"
      >
        REGULARIZED HYPERPLANE
      </text>
      <text
        x="26"
        y="292"
        fill="#F4ECE6"
        fillOpacity="0.88"
        fontSize="13"
        fontFamily="IBM Plex Mono, ui-monospace, monospace"
      >
        min ‖y − Xβ‖² + α‖β‖²
      </text>
      <text
        x="534"
        y="292"
        textAnchor="end"
        fill="#FF8C70"
        fontSize="11"
        fontFamily="IBM Plex Mono, ui-monospace, monospace"
      >
        k-fold cv
      </text>
    </svg>
  );
}

function DefaultBlueprintPlate({ title }: { title: string }) {
  return (
    <svg
      viewBox="0 0 560 320"
      className="w-full h-full block"
      role="img"
      aria-label={`Architectural blueprint graphic for ${title}`}
    >
      <rect width="560" height="320" fill="#0D0604" />
      <g stroke="rgba(244,236,230,0.09)" fill="none">
        <circle cx="280" cy="160" r="120" />
        <circle cx="280" cy="160" r="78" stroke="rgba(255,92,53,0.4)" />
        <circle cx="280" cy="160" r="36" />
        <line x1="0" y1="160" x2="560" y2="160" />
        <line x1="280" y1="0" x2="280" y2="320" />
      </g>
      <text
        x="280"
        y="165"
        textAnchor="middle"
        fill="#F4ECE6"
        fontSize="18"
        fontFamily="Bricolage Grotesque, system-ui, sans-serif"
      >
        {title}
      </text>
    </svg>
  );
}

export function ProjectVisualPlate({ project, variant = 'card' }: ProjectVisualPlateProps) {
  const heightClass =
    variant === 'modal'
      ? 'aspect-[16/9] w-full'
      : 'aspect-[16/10] lg:aspect-auto lg:h-full w-full min-h-[250px]';

  let artwork: React.ReactNode;
  switch (project.id) {
    case 'machine-learning-lab':
      artwork = <LossLandscapePlate />;
      break;
    case 'tensortonic-solutions':
      artwork = <TensorLayersPlate />;
      break;
    case 'store-sales-time-series':
      artwork = <TimeSeriesPlate />;
      break;
    case 'house-prices-advanced-regression':
      artwork = <RegressionPlanePlate />;
      break;
    default:
      artwork = <DefaultBlueprintPlate title={project.title} />;
      break;
  }

  return (
    <div className={`relative overflow-hidden bg-[#0D0604] group ${heightClass}`}>
      {artwork}
    </div>
  );
}
