// Machine-readable exercise bank (§10): enunciado, hints, steps and answer for every exercise.
import { ejercicios } from '@/lib/site';
export async function GET() {
  const ejs = await ejercicios();
  return new Response(JSON.stringify({ fuente: 'Ver para entender · MAG', nota: 'Recurso de estudio no oficial. Soluciones comprobadas con SymPy (verify/verify_all.py).', total: ejs.length, ejercicios: ejs }, null, 1), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
