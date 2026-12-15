export interface Categoria {
  id: number;
  nombre: string;
  descripcion: string | null;
}

export interface Organizacion {
  id: number;
  nombre: string;
  descripcion: string | null;
  sitio_web: string | null;
  telefono: string | null;
  email: string | null;
  direccion?: string | null;
  ciudad?: string | null;
}

export interface Recurso {
  id: number;
  organizacion_id: number | null;
  categoria_id: number | null;
  titulo: string;
  descripcion: string | null;
  requisitos: string | null;
  enlace?: string | null;
}

export interface RecursoConRelaciones extends Recurso {
  categoria?: Categoria | null;
  organizacion?: Organizacion | null;
}

export type FetchStatus =
  | 'idle'
  | 'loading'
  | 'success'
  | 'empty'
  | 'error_connection'
  | 'error_permission'
  | 'error_unconfigured';

export interface PuenteDataResult {
  status: FetchStatus;
  categorias: Categoria[];
  organizaciones: Organizacion[];
  recursos: RecursoConRelaciones[];
  isFallback: boolean;
  errorMessage?: string;
}
