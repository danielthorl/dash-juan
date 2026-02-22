import { useState, useMemo } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { incidentesData } from '@/data/mockData';
import { IncidenteRequerimiento, RESPONSABLES_INCIDENTES, TIPOS_INCIDENTE } from '@/types';
import { StatusBadge } from '@/components/ui/status-badge';
import { ProgressBar } from '@/components/ui/progress-bar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Search, Plus, Users, Target, Calendar, Edit2, Trash2 } from 'lucide-react';
import { StatCard } from '@/components/ui/stat-card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';

const ESTADO_COLORS: Record<string, string> = {
  pendiente: '#f59e0b',
  en_progreso: '#3b82f6',
  completado: '#22c55e',
  retrasado: '#ef4444',
};
export default function IncidentesPage() {
  const [data, setData] = useState<IncidenteRequerimiento[]>(incidentesData);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterResponsable, setFilterResponsable] = useState<string>('todos');
  const [filterEstado, setFilterEstado] = useState<string>('todos');
  const [editingItem, setEditingItem] = useState<IncidenteRequerimiento | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const filteredData = data.filter(item => {
    const matchesSearch = item.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.areaImpactada.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesResponsable = filterResponsable === 'todos' || item.responsable === filterResponsable;
    const matchesEstado = filterEstado === 'todos' || item.estado === filterEstado;
    return matchesSearch && matchesResponsable && matchesEstado;
  });

  const handleSave = (item: IncidenteRequerimiento) => {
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
  const totalItems = data.length;
  const completados = data.filter(d => d.estado === 'completado').length;
  const enProgreso = data.filter(d => d.estado === 'en_progreso').length;
  const cumplimiento = Math.round((completados / totalItems) * 100);

  return (
    <AppLayout 
      title="Incidentes y Requerimientos" 
      subtitle="Gestión de backlog por responsable"
    >
      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <StatCard title="Total Items" value={totalItems} icon={Target} />
        <StatCard title="En Progreso" value={enProgreso} icon={Calendar} variant="primary" />
        <StatCard title="Completados" value={completados} icon={Target} variant="success" />
        <StatCard title="% Cumplimiento" value={`${cumplimiento}%`} icon={Users} />
      </div>

      {/* Summary Chart */}
      <ChartResumen data={data} />

      {/* Filters */}
      <Card className="mb-6 shadow-card">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nombre o área..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={filterResponsable} onValueChange={setFilterResponsable}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Responsable" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos los responsables</SelectItem>
                {RESPONSABLES_INCIDENTES.map(r => (
                  <SelectItem key={r} value={r}>{r}</SelectItem>
                ))}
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
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => setEditingItem(null)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Nuevo
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>{editingItem ? 'Editar Item' : 'Nuevo Item'}</DialogTitle>
                </DialogHeader>
                <ItemForm 
                  item={editingItem} 
                  onSave={handleSave} 
                  onCancel={() => setIsDialogOpen(false)} 
                />
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="shadow-card">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead># Solicitud</TableHead>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Responsable</TableHead>
                  <TableHead>Área Impactada</TableHead>
                  <TableHead>Captura de Valor</TableHead>
                  <TableHead>Impacto</TableHead>
                  <TableHead>Fecha Entrega</TableHead>
                  <TableHead>Avance</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredData.map((item) => (
                  <TableRow key={item.id} className="hover:bg-muted/30">
                    <TableCell className="text-sm font-mono">{item.numeroSolicitud}</TableCell>
                    <TableCell className="font-medium max-w-[200px] truncate">{item.nombre}</TableCell>
                    <TableCell className="text-sm">
                      {TIPOS_INCIDENTE.find(t => t.value === item.tipo)?.label || item.tipo}
                    </TableCell>
                    <TableCell className="text-sm">{item.responsable}</TableCell>
                    <TableCell className="text-sm">{item.areaImpactada}</TableCell>
                    <TableCell className="text-sm max-w-[150px] truncate">{item.capturaValor}</TableCell>
                    <TableCell><StatusBadge status={item.impacto} /></TableCell>
                    <TableCell className="text-sm">{item.fechaEntrega}</TableCell>
                    <TableCell className="min-w-[100px]">
                      <ProgressBar value={item.porcentajeAvance} size="sm" />
                    </TableCell>
                    <TableCell><StatusBadge status={item.estado} /></TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => { setEditingItem(item); setIsDialogOpen(true); }}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => handleDelete(item.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

    </AppLayout>
  );
}

function ChartResumen({ data }: { data: IncidenteRequerimiento[] }) {
  const chartData = useMemo(() => {
    return RESPONSABLES_INCIDENTES.map(responsable => {
      const items = data.filter(d => d.responsable === responsable);
      return {
        name: responsable.split(' ').slice(0, 2).join(' '),
        pendiente: items.filter(i => i.estado === 'pendiente').length,
        en_progreso: items.filter(i => i.estado === 'en_progreso').length,
        completado: items.filter(i => i.estado === 'completado').length,
        retrasado: items.filter(i => i.estado === 'retrasado').length,
      };
    });
  }, [data]);

  return (
    <Card className="mb-6 shadow-card">
      <CardHeader>
        <CardTitle className="text-lg">Resumen por Responsable y Estado</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Legend />
            <Bar dataKey="pendiente" name="Pendiente" fill={ESTADO_COLORS.pendiente} />
            <Bar dataKey="en_progreso" name="En Progreso" fill={ESTADO_COLORS.en_progreso} />
            <Bar dataKey="completado" name="Completado" fill={ESTADO_COLORS.completado} />
            <Bar dataKey="retrasado" name="Retrasado" fill={ESTADO_COLORS.retrasado} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

function ItemForm({ 
  item, 
  onSave, 
  onCancel 
}: { 
  item: IncidenteRequerimiento | null; 
  onSave: (item: IncidenteRequerimiento) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState<Partial<IncidenteRequerimiento>>(
    item || {
      numeroSolicitud: '',
      nombre: '',
      tipo: 'incidente_funcional',
      areaImpactada: '',
      capturaValor: '',
      impacto: 'medio',
      fechaEntrega: '',
      porcentajeAvance: 0,
      responsable: RESPONSABLES_INCIDENTES[0],
      focoEstrategico: '',
      okr: '',
      estado: 'pendiente'
    }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData as IncidenteRequerimiento);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label># Solicitud</Label>
          <Input 
            value={formData.numeroSolicitud} 
            onChange={(e) => setFormData({...formData, numeroSolicitud: e.target.value})}
            placeholder="SOL-000"
          />
        </div>
        <div>
          <Label>Nombre</Label>
          <Input 
            value={formData.nombre} 
            onChange={(e) => setFormData({...formData, nombre: e.target.value})}
            required
          />
        </div>
        <div>
          <Label>Tipo</Label>
          <Select value={formData.tipo} onValueChange={(v: any) => setFormData({...formData, tipo: v})}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {TIPOS_INCIDENTE.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Responsable</Label>
          <Select value={formData.responsable} onValueChange={(v) => setFormData({...formData, responsable: v})}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {RESPONSABLES_INCIDENTES.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Área Impactada</Label>
          <Input 
            value={formData.areaImpactada} 
            onChange={(e) => setFormData({...formData, areaImpactada: e.target.value})}
          />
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
          <Label>Impacto</Label>
          <Select value={formData.impacto} onValueChange={(v: any) => setFormData({...formData, impacto: v})}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="alto">Alto</SelectItem>
              <SelectItem value="medio">Medio</SelectItem>
              <SelectItem value="bajo">Bajo</SelectItem>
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
          <Label>Fecha de Entrega</Label>
          <Input 
            type="date"
            value={formData.fechaEntrega} 
            onChange={(e) => setFormData({...formData, fechaEntrega: e.target.value})}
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
      </div>
      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>Cancelar</Button>
        <Button type="submit">Guardar</Button>
      </div>
    </form>
  );
}
