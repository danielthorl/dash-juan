import { AppLayout } from '@/components/layout/AppLayout';
import { StatCard } from '@/components/ui/stat-card';
import { ProgressBar } from '@/components/ui/progress-bar';
import { StatusBadge } from '@/components/ui/status-badge';
import { incidentesData, proyectosData, documentosData, mejoramientoData } from '@/data/mockData';
import { 
  AlertCircle, 
  FolderKanban, 
  ClipboardCheck, 
  TrendingUp,
  Users,
  Calendar,
  Target,
  CheckCircle2
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const COLORS = {
  pendiente: '#f59e0b',
  en_progreso: '#3b82f6',
  completado: '#22c55e',
  retrasado: '#ef4444',
  vigente: '#22c55e',
  en_revision: '#f59e0b',
  obsoleto: '#6b7280',
  propuesto: '#8b5cf6',
  en_implementacion: '#3b82f6',
  implementado: '#22c55e',
};

export default function Dashboard() {
  // Calculate KPIs
  const incidentesEnProgreso = incidentesData.filter(i => i.estado === 'en_progreso').length;
  const incidentesCompletados = incidentesData.filter(i => i.estado === 'completado').length;
  const incidentesCumplimiento = Math.round((incidentesCompletados / incidentesData.length) * 100);
  
  const proyectosAvancePromedio = Math.round(
    proyectosData.reduce((acc, p) => acc + p.porcentajeAvance, 0) / proyectosData.length
  );
  
  const documentosVigentes = documentosData.filter(d => d.estado === 'vigente').length;
  const mejorasImplementadas = mejoramientoData.filter(m => m.estado === 'implementado').length;

  // Chart data - Incidentes por estado
  const incidentesPorEstado = [
    { name: 'Pendiente', value: incidentesData.filter(i => i.estado === 'pendiente').length, fill: COLORS.pendiente },
    { name: 'En Progreso', value: incidentesData.filter(i => i.estado === 'en_progreso').length, fill: COLORS.en_progreso },
    { name: 'Completado', value: incidentesData.filter(i => i.estado === 'completado').length, fill: COLORS.completado },
    { name: 'Retrasado', value: incidentesData.filter(i => i.estado === 'retrasado').length, fill: COLORS.retrasado },
  ].filter(item => item.value > 0);

  // Chart data - Proyectos por estado
  const proyectosPorEstado = [
    { name: 'Pendiente', value: proyectosData.filter(p => p.estado === 'pendiente').length, fill: COLORS.pendiente },
    { name: 'En Progreso', value: proyectosData.filter(p => p.estado === 'en_progreso').length, fill: COLORS.en_progreso },
    { name: 'Completado', value: proyectosData.filter(p => p.estado === 'completado').length, fill: COLORS.completado },
    { name: 'Retrasado', value: proyectosData.filter(p => p.estado === 'retrasado').length, fill: COLORS.retrasado },
  ].filter(item => item.value > 0);

  // Chart data - Documentos por tipo
  const documentosPorTipo = [
    { name: 'Procedimientos', cantidad: documentosData.filter(d => d.tipo === 'procedimiento').length },
    { name: 'Instructivos', cantidad: documentosData.filter(d => d.tipo === 'instructivo').length },
    { name: 'Flujos', cantidad: documentosData.filter(d => d.tipo === 'flujo').length },
  ];

  // Chart data - Mejoramiento por estado
  const mejoramientoPorEstado = [
    { name: 'Propuesto', value: mejoramientoData.filter(m => m.estado === 'propuesto').length, fill: COLORS.propuesto },
    { name: 'En Implementación', value: mejoramientoData.filter(m => m.estado === 'en_implementacion').length, fill: COLORS.en_implementacion },
    { name: 'Implementado', value: mejoramientoData.filter(m => m.estado === 'implementado').length, fill: COLORS.implementado },
  ].filter(item => item.value > 0);

  return (
    <AppLayout title="Dashboard Gerencial" subtitle="Vista estratégica del área de Proyectos y Procesos">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="Incidentes Activos"
          value={incidentesEnProgreso}
          subtitle={`${incidentesCumplimiento}% cumplimiento`}
          icon={AlertCircle}
          trend={{ value: 12, isPositive: true }}
        />
        <StatCard
          title="Proyectos en Curso"
          value={proyectosData.length}
          subtitle={`${proyectosAvancePromedio}% avance promedio`}
          icon={FolderKanban}
          variant="primary"
        />
        <StatCard
          title="Documentos Vigentes"
          value={documentosVigentes}
          subtitle={`de ${documentosData.length} totales`}
          icon={ClipboardCheck}
          variant="success"
        />
        <StatCard
          title="Mejoras Implementadas"
          value={mejorasImplementadas}
          subtitle={`de ${mejoramientoData.length} propuestas`}
          icon={TrendingUp}
        />
      </div>

      {/* Charts Section - Volumetría por Estados */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Incidentes Pie Chart */}
        <Card className="shadow-card animate-fade-in">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-primary" />
              Incidentes por Estado
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie
                  data={incidentesPorEstado}
                  cx="50%"
                  cy="50%"
                  innerRadius={35}
                  outerRadius={55}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {incidentesPorEstado.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${value} items`, '']} />
                <Legend 
                  iconSize={8} 
                  wrapperStyle={{ fontSize: '10px' }}
                  formatter={(value) => <span className="text-xs">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Proyectos Pie Chart */}
        <Card className="shadow-card animate-fade-in" style={{ animationDelay: '0.05s' }}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <FolderKanban className="h-4 w-4 text-primary" />
              Proyectos por Estado
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie
                  data={proyectosPorEstado}
                  cx="50%"
                  cy="50%"
                  innerRadius={35}
                  outerRadius={55}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {proyectosPorEstado.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${value} proyectos`, '']} />
                <Legend 
                  iconSize={8} 
                  wrapperStyle={{ fontSize: '10px' }}
                  formatter={(value) => <span className="text-xs">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Documentos Bar Chart */}
        <Card className="shadow-card animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <ClipboardCheck className="h-4 w-4 text-primary" />
              Documentos por Tipo
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={documentosPorTipo} layout="vertical">
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="name" width={80} tick={{ fontSize: 10 }} />
                <Tooltip formatter={(value) => [`${value} docs`, '']} />
                <Bar dataKey="cantidad" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Mejoramiento Pie Chart */}
        <Card className="shadow-card animate-fade-in" style={{ animationDelay: '0.15s' }}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              Mejoras por Estado
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie
                  data={mejoramientoPorEstado}
                  cx="50%"
                  cy="50%"
                  innerRadius={35}
                  outerRadius={55}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {mejoramientoPorEstado.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${value} mejoras`, '']} />
                <Legend 
                  iconSize={8} 
                  wrapperStyle={{ fontSize: '10px' }}
                  formatter={(value) => <span className="text-xs">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Incidentes Section */}
        <Card className="col-span-1 lg:col-span-2 shadow-card animate-fade-in">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-primary" />
              Incidentes y Requerimientos
            </CardTitle>
            <Link to="/incidentes" className="text-sm text-primary hover:underline">
              Ver todo →
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {incidentesData.slice(0, 4).map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors">
                  <div className="flex-1 min-w-0 mr-4">
                    <p className="text-sm font-medium truncate">{item.nombre}</p>
                    <p className="text-xs text-muted-foreground">{item.responsable}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <ProgressBar value={item.porcentajeAvance} showLabel={false} size="sm" className="w-20" />
                    <StatusBadge status={item.estado} />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Responsables */}
        <Card className="shadow-card animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Equipo
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-3 rounded-lg bg-secondary/30">
                <p className="text-xs text-muted-foreground mb-1">Incidentes y Requerimientos</p>
                <div className="space-y-2">
                  {['Andrés Darío Romero', 'Jorge Ivan Rodriguez', 'Carlos Andrés Tello'].map((name) => (
                    <div key={name} className="flex items-center gap-2">
                      <div className="h-6 w-6 rounded-full bg-primary/20 flex items-center justify-center text-xs font-medium text-primary">
                        {name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                      </div>
                      <span className="text-sm">{name}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-secondary/30">
                <p className="text-xs text-muted-foreground mb-1">Gestión de Proyectos</p>
                <div className="flex items-center gap-2">
                  <div className="h-6 w-6 rounded-full bg-success/20 flex items-center justify-center text-xs font-medium text-success">CB</div>
                  <span className="text-sm">Carolina Benavidez</span>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-secondary/30">
                <p className="text-xs text-muted-foreground mb-1">Sistema de Gestión de Calidad</p>
                <div className="flex items-center gap-2">
                  <div className="h-6 w-6 rounded-full bg-warning/20 flex items-center justify-center text-xs font-medium text-warning">JT</div>
                  <span className="text-sm">Juan Carlos Tolosa</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Proyectos */}
        <Card className="col-span-1 lg:col-span-2 shadow-card animate-fade-in" style={{ animationDelay: '0.15s' }}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <FolderKanban className="h-5 w-5 text-primary" />
              Proyectos Activos
            </CardTitle>
            <Link to="/proyectos" className="text-sm text-primary hover:underline">
              Ver todo →
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {proyectosData.map((proyecto) => (
                <div key={proyecto.id} className="p-4 rounded-lg border bg-card hover:shadow-card-hover transition-all">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h4 className="text-sm font-semibold">{proyecto.nombre}</h4>
                      <p className="text-xs text-muted-foreground">{proyecto.focoEstrategico} • {proyecto.trimestre}</p>
                    </div>
                    <StatusBadge status={proyecto.estado} />
                  </div>
                  <ProgressBar value={proyecto.porcentajeAvance} />
                  <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {proyecto.fechaCompromiso}
                    </span>
                    <span className="flex items-center gap-1">
                      <Target className="h-3 w-3" />
                      {proyecto.capturaValor}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Gestión de Calidad */}
        <Card className="shadow-card animate-fade-in" style={{ animationDelay: '0.2s' }}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5 text-primary" />
              Gestión de Calidad
            </CardTitle>
            <Link to="/calidad" className="text-sm text-primary hover:underline">
              Ver todo →
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-success/10">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-success" />
                  <span className="text-sm">Procedimientos</span>
                </div>
                <span className="text-sm font-semibold">{documentosData.filter(d => d.tipo === 'procedimiento').length}</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-primary/10">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  <span className="text-sm">Instructivos</span>
                </div>
                <span className="text-sm font-semibold">{documentosData.filter(d => d.tipo === 'instructivo').length}</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-warning/10">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-warning" />
                  <span className="text-sm">Flujos</span>
                </div>
                <span className="text-sm font-semibold">{documentosData.filter(d => d.tipo === 'flujo').length}</span>
              </div>
              <div className="pt-3 border-t">
                <p className="text-xs text-muted-foreground mb-2">Mejoramiento Continuo</p>
                {mejoramientoData.slice(0, 2).map((mejora) => (
                  <div key={mejora.id} className="flex items-center justify-between py-2">
                    <span className="text-sm truncate flex-1 mr-2">{mejora.nombre}</span>
                    <StatusBadge status={mejora.estado} />
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
