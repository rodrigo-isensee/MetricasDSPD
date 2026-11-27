import { z } from 'zod';
const FOLHAS = new Set([
    'string',
    'number',
    'int',
    'boolean',
    'bigint',
    'date',
    'null',
    'undefined',
    'literal',
    'enum',
    'nan',
]);
const EMBRULHOS = new Set(['optional', 'nullable', 'default', 'readonly', 'nonoptional']);
const definicao = (s) => s._zod.def;
const clonar = (s, def) => s.clone(def);
export function paraLeitura(schema) {
    return derivar(schema);
}
function derivar(s) {
    const def = definicao(s);
    if (FOLHAS.has(def.type))
        return s;
    if (EMBRULHOS.has(def.type))
        return clonar(s, { ...def, innerType: derivar(def.innerType) });
    if (def.type === 'array')
        return clonar(s, { ...def, element: derivar(def.element) });
    if (def.type === 'union')
        return clonar(s, { ...def, options: def.options.map(derivar) });
    if (def.type === 'object') {
        const catchall = def.catchall;
        if (catchall !== undefined && definicao(catchall).type !== 'never')
            throw new Error('paraLeitura: objeto com catchall diferente de never (a forma de leitura nunca é aberta)');
        const forma = Object.fromEntries(Object.entries(s.shape).map(([k, v]) => [k, derivar(v)]));
        return clonar(s, { ...def, shape: forma, catchall: undefined });
    }
    throw new Error(`paraLeitura: nó de tipo desconhecido (${def.type})`);
}
