// Tishli (rozetka) kontur: n ta yarim doira tishlar. Mukofot muhri va kichik belgi uchun.
const f = (n: number) => n.toFixed(2);

export function scallop(cx: number, cy: number, r: number, n: number, bulge = 0.56): string {
  const chord = 2 * r * Math.sin(Math.PI / n);
  const rho = chord * bulge;
  const pt = (i: number) => {
    const a = (i * 2 * Math.PI) / n - Math.PI / 2;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const;
  };
  const [x0, y0] = pt(0);
  let d = `M${f(x0)} ${f(y0)}`;
  for (let i = 1; i <= n; i++) {
    const [x, y] = pt(i % n);
    d += `A${f(rho)} ${f(rho)} 0 0 1 ${f(x)} ${f(y)}`;
  }
  return d + "Z";
}

// Brend belgisi (ramka) yo'li: logo.tsx dagi bilan bir xil, 40..216 oralig'ida.
export const FRAME = "M40 40H216V216H40V184H184V72H40Z";
