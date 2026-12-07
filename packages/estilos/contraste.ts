// Paso 34: contraste según WCAG 2.2.

// Luminancia relativa: cada canal sRGB se linealiza y se pondera según cuánto lo percibe el ojo.
export function luminancia(hex: string): number {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new Error(`Color hexadecimal inválido: ${hex}`);
  const [r, g, b] = [1, 3, 5].map(i => {
    const canal = parseInt(hex.slice(i, i + 2), 16) / 255;
    return canal <= 0.04045 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// Razón (L clara + 0.05) / (L oscura + 0.05): va de 1 a 21 y no depende del orden.
function razon(a: string, b: string): number {
  const [clara, oscura] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (clara + 0.05) / (oscura + 0.05);
}

export function contraste(a: string, b: string): number {
  return Math.round(razon(a, b) * 100) / 100;
}

// Se compara sin redondear: un 4.497 no cumple aunque se muestre como 4.5.
export function cumpleAA(texto: string, fondo: string, grande = false): boolean {
  return razon(texto, fondo) >= (grande ? 3 : 4.5);
}
