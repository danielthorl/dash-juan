import { cn } from "@/lib/utils";

type Status = 'pendiente' | 'en_progreso' | 'completado' | 'retrasado' | 'vigente' | 'en_revision' | 'obsoleto' | 'propuesto' | 'en_implementacion' | 'implementado' | 'alto' | 'medio' | 'bajo';

interface StatusBadgeProps {
  status: Status;
  className?: string;
}

const statusConfig: Record<Status, { label: string; className: string }> = {
  pendiente: { label: 'Pendiente', className: 'bg-secondary text-secondary-foreground' },
  en_progreso: { label: 'En Progreso', className: 'bg-primary/15 text-primary' },
  completado: { label: 'Completado', className: 'bg-success/15 text-success' },
  retrasado: { label: 'Retrasado', className: 'bg-destructive/15 text-destructive' },
  vigente: { label: 'Vigente', className: 'bg-success/15 text-success' },
  en_revision: { label: 'En Revisión', className: 'bg-warning/15 text-warning' },
  obsoleto: { label: 'Obsoleto', className: 'bg-muted text-muted-foreground' },
  propuesto: { label: 'Propuesto', className: 'bg-secondary text-secondary-foreground' },
  en_implementacion: { label: 'En Implementación', className: 'bg-primary/15 text-primary' },
  implementado: { label: 'Implementado', className: 'bg-success/15 text-success' },
  alto: { label: 'Alto', className: 'bg-destructive/15 text-destructive' },
  medio: { label: 'Medio', className: 'bg-warning/15 text-warning' },
  bajo: { label: 'Bajo', className: 'bg-success/15 text-success' }
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status];
  
  return (
    <span className={cn(
      "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
      config.className,
      className
    )}>
      {config.label}
    </span>
  );
}
