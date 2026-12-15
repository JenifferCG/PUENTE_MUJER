import { supabase, isSupabaseConfigured } from '../utils/supabase';
import type {
  Categoria,
  Organizacion,
  Recurso,
  RecursoConRelaciones,
  PuenteDataResult,
  FetchStatus,
} from '../types/database';

function isPermissionError(error: any): boolean {
  if (!error) return false;
  const code = String(error.code || '');
  const msg = String(error.message || '').toLowerCase();
  const status = Number(error.status || error.statusCode || 0);

  return (
    code === '42501' ||
    status === 401 ||
    status === 403 ||
    msg.includes('permission denied') ||
    msg.includes('policy') ||
    msg.includes('row-level security') ||
    msg.includes('not authorized')
  );
}

export async function fetchPuenteData(): Promise<PuenteDataResult> {
  if (!isSupabaseConfigured || !supabase) {
    console.info(
      '[PUENTE MUJER] Supabase no está configurado (variables no definidas). Usando datos demostrativos de respaldo.'
    );
    return {
      status: 'error_unconfigured',
      categorias: [],
      organizaciones: [],
      recursos: [],
      isFallback: true,
      errorMessage: 'Supabase no está configurado en las variables de entorno.',
    };
  }

  try {
    const [catResponse, orgResponse, recResponse] = await Promise.all([
      supabase.from('categorias').select('*'),
      supabase.from('organizaciones').select('*'),
      supabase.from('recursos').select('*'),
    ]);

    const errors = [catResponse.error, orgResponse.error, recResponse.error].filter(Boolean);

    if (errors.length > 0) {
      const firstError = errors[0];
      const hasPermissionError = errors.some(isPermissionError);
      const status: FetchStatus = hasPermissionError ? 'error_permission' : 'error_connection';

      console.warn(
        `[PUENTE MUJER] Error al consultar Supabase (${status}):`,
        firstError?.message || firstError
      );

      return {
        status,
        categorias: [],
        organizaciones: [],
        recursos: [],
        isFallback: true,
        errorMessage: firstError?.message || 'Error al consultar Supabase',
      };
    }

    const categorias: Categoria[] = (catResponse.data as Categoria[]) || [];
    const organizaciones: Organizacion[] = (orgResponse.data as Organizacion[]) || [];
    const rawRecursos: Recurso[] = (recResponse.data as Recurso[]) || [];

    if (rawRecursos.length === 0 && organizaciones.length === 0) {
      console.info(
        '[PUENTE MUJER] Consulta exitosa: La base de datos no tiene registros actualmente (0 recursos y 0 organizaciones).'
      );
      return {
        status: 'empty',
        categorias,
        organizaciones: [],
        recursos: [],
        isFallback: false,
      };
    }

    const recursos: RecursoConRelaciones[] = rawRecursos.map((rec) => {
      const categoria = categorias.find((c) => c.id === rec.categoria_id) || null;
      const organizacion = organizaciones.find((o) => o.id === rec.organizacion_id) || null;
      return {
        ...rec,
        categoria,
        organizacion,
      };
    });

    console.info(
      `[PUENTE MUJER] Conexión exitosa a Supabase: ` +
        `${recursos.length} recursos, ${organizaciones.length} organizaciones y ${categorias.length} categorías obtenidas: ` +
        categorias.map((c) => c.nombre).join(', ')
    );

    return {
      status: 'success',
      categorias,
      organizaciones,
      recursos,
      isFallback: false,
    };
  } catch (err: any) {
    console.error('[PUENTE MUJER] Excepción de conexión con Supabase:', err);
    return {
      status: 'error_connection',
      categorias: [],
      organizaciones: [],
      recursos: [],
      isFallback: true,
      errorMessage: err?.message || 'Error de conexión de red',
    };
  }
}
