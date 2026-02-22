import { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { proyectosData } from '@/data/mockData';
import { Proyecto, Entregable, RESPONSABLE_PROYECTOS } from '@/types';
import { StatusBadge } from '@/components/ui/status-badge';
import { ProgressBar } from '@/components/ui/progress-bar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Search, Plus, Calendar, Target, TrendingUp, Edit2, Trash2, ChevronDown, ChevronUp, LayoutGrid, List, DollarSign } from 'lucide-react';
import { StatCard } from '@/components/ui/stat-card';

type ViewMode = 'grid' | 'list';

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(value);
};

export default function ProyectosPage() {
  const [data, setData] = useState<Proyecto[]>(proyectosData);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTrimestre, setFilterTrimestre] = useState<string>('todos');
  const [filterEstado, setFilterEstado] = useState<string>('todos');
  const [editingItem, setEditingItem] = useState<Proyecto | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  const filteredData = data.filter(item => {
    const matchesSearch = item.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.focoEstrategico.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTrimestre = filterTrimestre === 'todos' || item.trimestre === filterTrimestre;
    const matchesEstado = filterEstado === 'todos' || item.estado === filterEstado;
    return matchesSearch && matchesTrimestre && matchesEstado;
  });

  const handleSave = (item: Proyecto) => {
    if (editingItem) {
      setData(data.map(d => d.id === item.id ? item : d));
    } else {
      setData([...data, { ...item, id: String(Date.now()) }]);
    }
    setIsDialogOpen(false);
    setEditingItem(null);
  };

  const handleDelete = (id: string) => {
    setData(data.filter(d => d.id !== id));
  };

  // KPIs
  const avancePromedio = Math.round(data.reduce((acc, p) => acc + p.porcentajeAvance, 0) / data.length);
  const enProgreso = data.filter(d => d.estado === 'en_progreso').length;
  const completados = data.filter(d => d.estado === 'completado').length;
  const presupuestoTotal = data.reduce((acc, p) => acc + p.presupuestoInicial, 0);
  const presupuestoAcumuladoTotal = data.reduce((acc, p) => acc + p.presupuestoAcumulado, 0);
  const ejecucionPresupuestal = Math.round((presupuestoAcumuladoTotal / presupuestoTotal) * 100);

  const getEntregablesByQuarter = (entregables: Entregable[]) => {
    const quarters: Record<string, Entregable[]> = { Q1: [], Q2: [], Q3: [], Q4: [] };
    entregables.forEach(e => {
      if (quarters[e.trimestre]) {
        quarters[e.trimestre].push(e);
      }
    });
    return quarters;
  };

  const getEjecucionPresupuestal = (proyecto: Proyecto) => {
    if (proyecto.presupuestoInicial === 0) return 0;
    return Math.round((proyecto.presupuestoAcumulado / proyecto.presupuestoInicial) * 100);
  };

  return (
    <AppLayout 
      title="Gestión de Proyectos" 
      subtitle={`Responsable: ${RESPONSABLE_PROYECTOS}`}
    >
      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        <StatCard title="Total Proyectos" value={data.length} icon={Target} />
        <StatCard title="En Progreso" value={enProgreso} icon={TrendingUp} variant="primary" />
        <StatCard title="Completados" value={completados} icon={Target} variant="success" />
        <StatCard title="Avance Promedio" value={`${avancePromedio}%`} icon={Calendar} />
        <StatCard title="Ejecución Presupuestal" value={`${ejecucionPresupuestal}%`} icon={DollarSign} variant="warning" />
      </div>

      {/* Filters */}
      <Card className="mb-6 shadow-card">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nombre o foco estratégico..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={filterTrimestre} onValueChange={setFilterTrimestre}>
              <SelectTrigger className="w-full md:w-32">
                <SelectValue placeholder="Trimestre" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos</SelectItem>
                <SelectItem value="Q1">Q1</SelectItem>
                <SelectItem value="Q2">Q2</SelectItem>
                <SelectItem value="Q3">Q3</SelectItem>
                <SelectItem value="Q4">Q4</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterEstado} onValueChange={setFilterEstado}>
              <SelectTrigger className="w-full md:w-40">
                <SelectValue placeholder="Estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos</SelectItem>
                <SelectItem value="pendiente">Pendiente</SelectItem>
                <SelectItem value="en_progreso">En Progreso</SelectItem>
                <SelectItem value="completado">Completado</SelectItem>
                <SelectItem value="retrasado">Retrasado</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex gap-1 border rounded-md p-1">
              <Button 
                variant={viewMode === 'grid' ? 'default' : 'ghost'} 
                size="icon"
                onClick={() => setViewMode('grid')}
              >
                <LayoutGrid className="h-4 w-4" />
              </Button>
              <Button 
                variant={viewMode === 'list' ? 'default' : 'ghost'} 
                size="icon"
                onClick={() => setViewMode('list')}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => setEditingItem(null)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Nuevo Proyecto
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{editingItem ? 'Editar Proyecto' : 'Nuevo Proyecto'}</DialogTitle>
                </DialogHeader>
                <ProyectoForm 
                  item={editingItem} 
                  onSave={handleSave} 
                  onCancel={() => setIsDialogOpen(false)} 
                />
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      {/* Projects View */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredData.map((proyecto) => (
            <Card key={proyecto.id} className="shadow-card hover:shadow-card-hover transition-all animate-fade-in">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline">{proyecto.trimestre}</Badge>
                      <StatusBadge status={proyecto.estado} />
                    </div>
                    <CardTitle className="text-lg">{proyecto.nombre}</CardTitle>
                    <p className="text-sm text-muted-foreground">{proyecto.focoEstrategico}</p>
                  </div>
                  <div className="flex gap-1">
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => { setEditingItem(proyecto); setIsDialogOpen(true); }}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => handleDelete(proyecto.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <ProgressBar value={proyecto.porcentajeAvance} className="mb-4" />
                
                <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                  <div>
                    <p className="text-muted-foreground">OKR</p>
                    <p className="font-medium">{proyecto.okr}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Captura de Valor</p>
                    <p className="font-medium">{proyecto.capturaValor}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Fecha Compromiso</p>
                    <p className="font-medium flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {proyecto.fechaCompromiso}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Responsable</p>
                    <p className="font-medium">{proyecto.responsable}</p>
                  </div>
                </div>

                {/* Financial Info */}
                <div className="bg-muted/30 rounded-lg p-3 mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <DollarSign className="h-4 w-4 text-primary" />
                    <span className="font-medium text-sm">Información Financiera</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <p className="text-muted-foreground">Ppto. Inicial</p>
                      <p className="font-medium">{formatCurrency(proyecto.presupuestoInicial)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Ppto. Mensual</p>
                      <p className="font-medium">{formatCurrency(proyecto.presupuestoMensual)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Ppto. Acumulado</p>
                      <p className="font-medium">{formatCurrency(proyecto.presupuestoAcumulado)}</p>
                    </div>
                  </div>
                  <div className="mt-2">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-muted-foreground">Ejecución Presupuestal</span>
                      <span className="font-semibold">{getEjecucionPresupuestal(proyecto)}%</span>
                    </div>
                    <ProgressBar value={getEjecucionPresupuestal(proyecto)} variant="warning" size="sm" />
                  </div>
                </div>

                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="w-full"
                  onClick={() => setExpandedId(expandedId === proyecto.id ? null : proyecto.id)}
                >
                  {expandedId === proyecto.id ? (
                    <>Ocultar detalles <ChevronUp className="h-4 w-4 ml-1" /></>
                  ) : (
                    <>Ver metas y entregables <ChevronDown className="h-4 w-4 ml-1" /></>
                  )}
                </Button>

                {expandedId === proyecto.id && (
                  <div className="mt-4 pt-4 border-t space-y-4 animate-fade-in">
                    <div>
                      <p className="text-sm font-medium mb-2">Metas</p>
                      <div className="flex flex-wrap gap-2">
                        {proyecto.metas.map((meta, i) => (
                          <Badge key={i} variant="secondary">{meta}</Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-medium mb-2">Entregables por Trimestre</p>
                      {Object.entries(getEntregablesByQuarter(proyecto.entregables)).map(([quarter, entregables]) => (
                        entregables.length > 0 && (
                          <div key={quarter} className="mb-3">
                            <Badge variant="outline" className="mb-2">{quarter}</Badge>
                            <div className="space-y-2 ml-2">
                              {entregables.map((e) => (
                                <div key={e.id} className="border rounded-md p-2 bg-background">
                                  <div className="flex justify-between items-start mb-1">
                                    <span className="text-sm font-medium">{e.nombre}</span>
                                    <span className="text-xs text-muted-foreground">{e.porcentajeAvance}%</span>
                                  </div>
                                  <ProgressBar value={e.porcentajeAvance} size="sm" className="mb-1" />
                                  <div className="flex justify-between text-xs text-muted-foreground">
                                    <span>{e.responsable}</span>
                                    <span>{e.fechaCompromiso}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="shadow-card">
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Proyecto</TableHead>
                  <TableHead>Trimestre</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Avance</TableHead>
                  <TableHead>Ppto. Inicial</TableHead>
                  <TableHead>Ppto. Acumulado</TableHead>
                  <TableHead>Ejecución</TableHead>
                  <TableHead>Fecha</TableHead>
                  <TableHead className="w-24">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredData.map((proyecto) => (
                  <>
                    <TableRow key={proyecto.id} className="hover:bg-muted/30">
                      <TableCell>
                        <div>
                          <p className="font-medium">{proyecto.nombre}</p>
                          <p className="text-xs text-muted-foreground">{proyecto.focoEstrategico}</p>
                        </div>
                      </TableCell>
                      <TableCell><Badge variant="outline">{proyecto.trimestre}</Badge></TableCell>
                      <TableCell><StatusBadge status={proyecto.estado} /></TableCell>
                      <TableCell>
                        <div className="w-24">
                          <ProgressBar value={proyecto.porcentajeAvance} size="sm" />
                          <span className="text-xs text-muted-foreground">{proyecto.porcentajeAvance}%</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">{formatCurrency(proyecto.presupuestoInicial)}</TableCell>
                      <TableCell className="text-sm">{formatCurrency(proyecto.presupuestoAcumulado)}</TableCell>
                      <TableCell>
                        <div className="w-16">
                          <ProgressBar value={getEjecucionPresupuestal(proyecto)} variant="warning" size="sm" />
                          <span className="text-xs text-muted-foreground">{getEjecucionPresupuestal(proyecto)}%</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">{proyecto.fechaCompromiso}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => setExpandedId(expandedId === proyecto.id ? null : proyecto.id)}
                          >
                            {expandedId === proyecto.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => { setEditingItem(proyecto); setIsDialogOpen(true); }}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => handleDelete(proyecto.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                    {expandedId === proyecto.id && (
                      <TableRow key={`${proyecto.id}-expanded`}>
                        <TableCell colSpan={9} className="bg-muted/20">
                          <div className="p-4 space-y-4">
                            <div>
                              <p className="text-sm font-medium mb-2">Metas</p>
                              <div className="flex flex-wrap gap-2">
                                {proyecto.metas.map((meta, i) => (
                                  <Badge key={i} variant="secondary">{meta}</Badge>
                                ))}
                              </div>
                            </div>
                            <div>
                              <p className="text-sm font-medium mb-2">Entregables por Trimestre</p>
                              <div className="grid grid-cols-4 gap-4">
                                {Object.entries(getEntregablesByQuarter(proyecto.entregables)).map(([quarter, entregables]) => (
                                  <div key={quarter} className="border rounded-lg p-3 bg-background">
                                    <Badge variant="outline" className="mb-2">{quarter}</Badge>
                                    {entregables.length === 0 ? (
                                      <p className="text-xs text-muted-foreground">Sin entregables</p>
                                    ) : (
                                      <div className="space-y-2">
                                        {entregables.map((e) => (
                                          <div key={e.id} className="text-xs">
                                            <div className="flex justify-between items-start">
                                              <span className="font-medium">{e.nombre}</span>
                                              <span className="text-muted-foreground">{e.porcentajeAvance}%</span>
                                            </div>
                                            <ProgressBar value={e.porcentajeAvance} size="sm" className="my-1" />
                                            <p className="text-muted-foreground">{e.responsable}</p>
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </AppLayout>
  );
}

function ProyectoForm({ 
  item, 
  onSave, 
  onCancel 
}: { 
  item: Proyecto | null; 
  onSave: (item: Proyecto) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState<Partial<Proyecto>>(
    item || {
      nombre: '',
      responsable: RESPONSABLE_PROYECTOS,
      fechaCompromiso: '',
      focoEstrategico: '',
      okr: '',
      capturaValor: '',
      porcentajeAvance: 0,
      trimestre: 'Q1',
      metas: [],
      entregables: [],
      estado: 'pendiente',
      presupuestoInicial: 0,
      presupuestoMensual: 0,
      presupuestoAcumulado: 0
    }
  );
  const [newMeta, setNewMeta] = useState('');
  const [newEntregable, setNewEntregable] = useState({ nombre: '', trimestre: 'Q1' as const, responsable: RESPONSABLE_PROYECTOS, porcentajeAvance: 0, fechaCompromiso: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData as Proyecto);
  };

  const addMeta = () => {
    if (newMeta.trim()) {
      setFormData({...formData, metas: [...(formData.metas || []), newMeta.trim()]});
      setNewMeta('');
    }
  };

  const addEntregable = () => {
    if (newEntregable.nombre.trim()) {
      const entregable: Entregable = {
        id: String(Date.now()),
        ...newEntregable
      };
      setFormData({...formData, entregables: [...(formData.entregables || []), entregable]});
      setNewEntregable({ nombre: '', trimestre: 'Q1', responsable: RESPONSABLE_PROYECTOS, porcentajeAvance: 0, fechaCompromiso: '' });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <Label>Nombre del Proyecto</Label>
          <Input 
            value={formData.nombre} 
            onChange={(e) => setFormData({...formData, nombre: e.target.value})}
            required
          />
        </div>
        <div>
          <Label>Trimestre</Label>
          <Select value={formData.trimestre} onValueChange={(v: any) => setFormData({...formData, trimestre: v})}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Q1">Q1</SelectItem>
              <SelectItem value="Q2">Q2</SelectItem>
              <SelectItem value="Q3">Q3</SelectItem>
              <SelectItem value="Q4">Q4</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Estado</Label>
          <Select value={formData.estado} onValueChange={(v: any) => setFormData({...formData, estado: v})}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="pendiente">Pendiente</SelectItem>
              <SelectItem value="en_progreso">En Progreso</SelectItem>
              <SelectItem value="completado">Completado</SelectItem>
              <SelectItem value="retrasado">Retrasado</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Foco Estratégico</Label>
          <Input 
            value={formData.focoEstrategico} 
            onChange={(e) => setFormData({...formData, focoEstrategico: e.target.value})}
          />
        </div>
        <div>
          <Label>OKR</Label>
          <Input 
            value={formData.okr} 
            onChange={(e) => setFormData({...formData, okr: e.target.value})}
          />
        </div>
        <div className="col-span-2">
          <Label>Captura de Valor</Label>
          <Input 
            value={formData.capturaValor} 
            onChange={(e) => setFormData({...formData, capturaValor: e.target.value})}
          />
        </div>
        <div>
          <Label>Fecha de Compromiso</Label>
          <Input 
            type="date"
            value={formData.fechaCompromiso} 
            onChange={(e) => setFormData({...formData, fechaCompromiso: e.target.value})}
          />
        </div>
        <div>
          <Label>% Avance</Label>
          <Input 
            type="number"
            min="0"
            max="100"
            value={formData.porcentajeAvance} 
            onChange={(e) => setFormData({...formData, porcentajeAvance: Number(e.target.value)})}
          />
        </div>

        {/* Financial Fields */}
        <div className="col-span-2 border rounded-lg p-4 bg-muted/20">
          <p className="text-sm font-medium mb-3 flex items-center gap-2">
            <DollarSign className="h-4 w-4" /> Información Financiera
          </p>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label>Presupuesto Inicial</Label>
              <Input 
                type="number"
                min="0"
                value={formData.presupuestoInicial} 
                onChange={(e) => setFormData({...formData, presupuestoInicial: Number(e.target.value)})}
              />
            </div>
            <div>
              <Label>Presupuesto Mensual</Label>
              <Input 
                type="number"
                min="0"
                value={formData.presupuestoMensual} 
                onChange={(e) => setFormData({...formData, presupuestoMensual: Number(e.target.value)})}
              />
            </div>
            <div>
              <Label>Presupuesto Acumulado</Label>
              <Input 
                type="number"
                min="0"
                value={formData.presupuestoAcumulado} 
                onChange={(e) => setFormData({...formData, presupuestoAcumulado: Number(e.target.value)})}
              />
            </div>
          </div>
        </div>

        <div className="col-span-2">
          <Label>Metas</Label>
          <div className="flex gap-2 mb-2">
            <Input 
              value={newMeta}
              onChange={(e) => setNewMeta(e.target.value)}
              placeholder="Agregar meta..."
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addMeta())}
            />
            <Button type="button" variant="outline" onClick={addMeta}>Agregar</Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {formData.metas?.map((meta, i) => (
              <Badge key={i} variant="secondary" className="cursor-pointer" onClick={() => 
                setFormData({...formData, metas: formData.metas?.filter((_, idx) => idx !== i)})
              }>
                {meta} ×
              </Badge>
            ))}
          </div>
        </div>

        <div className="col-span-2">
          <Label>Entregables</Label>
          <div className="border rounded-lg p-3 mb-2 space-y-2 bg-muted/10">
            <div className="grid grid-cols-5 gap-2">
              <Input 
                value={newEntregable.nombre}
                onChange={(e) => setNewEntregable({...newEntregable, nombre: e.target.value})}
                placeholder="Nombre entregable"
                className="col-span-2"
              />
              <Select value={newEntregable.trimestre} onValueChange={(v: any) => setNewEntregable({...newEntregable, trimestre: v})}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Q1">Q1</SelectItem>
                  <SelectItem value="Q2">Q2</SelectItem>
                  <SelectItem value="Q3">Q3</SelectItem>
                  <SelectItem value="Q4">Q4</SelectItem>
                </SelectContent>
              </Select>
              <Input 
                type="number"
                min="0"
                max="100"
                value={newEntregable.porcentajeAvance}
                onChange={(e) => setNewEntregable({...newEntregable, porcentajeAvance: Number(e.target.value)})}
                placeholder="% Avance"
              />
              <Input 
                type="date"
                value={newEntregable.fechaCompromiso}
                onChange={(e) => setNewEntregable({...newEntregable, fechaCompromiso: e.target.value})}
              />
            </div>
            <Input 
              value={newEntregable.responsable}
              onChange={(e) => setNewEntregable({...newEntregable, responsable: e.target.value})}
              placeholder="Responsable"
            />
            <Button type="button" variant="outline" size="sm" onClick={addEntregable}>Agregar Entregable</Button>
          </div>
          <div className="space-y-2">
            {formData.entregables?.map((entregable, i) => (
              <div key={entregable.id} className="flex items-center justify-between border rounded-md p-2 bg-background">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{entregable.trimestre}</Badge>
                    <span className="font-medium text-sm">{entregable.nombre}</span>
                    <span className="text-xs text-muted-foreground">({entregable.porcentajeAvance}%)</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{entregable.responsable} - {entregable.fechaCompromiso}</p>
                </div>
                <Button 
                  type="button" 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setFormData({...formData, entregables: formData.entregables?.filter((_, idx) => idx !== i)})}
                >
                  ×
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>Cancelar</Button>
        <Button type="submit">Guardar</Button>
      </div>
    </form>
  );
}