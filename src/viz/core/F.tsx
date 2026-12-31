import { formula } from '@/lib/formulas';
import '@/lib/formulas.css';

/** A text of a graph with its formulas drawn: "a^{3}", "f_xy", "(x² − 1)/(x + 2)", "[[1, 2], [3, 4]]". formula() escapes everything else. */
export const F = ({ s }: { s: string }) => <span dangerouslySetInnerHTML={{ __html: formula(s) }} />;
