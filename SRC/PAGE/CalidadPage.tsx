import { useState, useMemo } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { documentosData, mejoramientoData } from '@/data/mockData';
import { DocumentoCalidad, MejoramientoContinuo, RESPONSABLE_CALIDAD } from '@/types';
import { StatusBadge } from '@/components/ui/status-badge';
import { ProgressBar } from '@/components/ui/progress-bar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, Plus, FileText, GitBranch, TrendingUp, Edit2, Trash2 } from 'lucide-react';
import { StatCard } from '@/components/ui/stat-card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const TIPO_COLORS: Record<string, string> = {
  procedimiento: 'hsl(var(--primary))',
  instructivo: 'hsl(var(--success))',
  flujo: 'hsl(var(--warning))',
};

const ESTADO_DOC_COLORS: Record<string, string> = {
  vigente: 'hsl(var(--success))',
  en_revision: 'hsl(var(--warning))',
  obsoleto: 'hsl(var(--destructive))',
};

const ESTADO_MEJORA_COLORS: Record<string, string> = {
  propuesto: 'hsl(var(--muted-foreground))',
  en_implementacion: 'hsl(var(--primary))',
  implementado: 'hsl(var(--success))',
};

export default function CalidadPage() {
  const [documentos, setDocumentos] = useState<DocumentoCalidad[]>(documentosData);
  const [mejoras, setMejoras] = useState<MejoramientoContinuo[]>(mejoramientoData);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTipo, setFilterTipo] = useState<string>('todos');
  const [filterArea, setFilterArea] = useState<string>('todos');
  const [editingDoc, setEditingDoc] = useState<DocumentoCalidad | null>(null);
  const [editingMejora, setEditingMejora] = useState<MejoramientoContinuo | null>(null);
  const [isDocDialogOpen, setIsDocDialogOpen] = useState(false);
  const [isMejoraDialogOpen, setIsMejoraDialogOpen] = useState(false);

  const areas = [...new Set(documentos.map(d => d.area))];

  const filteredDocs = documentos.filter(item => {
    const matchesSearch = item.nombre.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTipo = filterTipo === 'todos' || item.tipo === filterTipo;
    const matchesArea = filterArea === 'todos' || item.area === filterArea;
    return matchesSearch && matchesTipo && matchesArea;
  });

  const filteredMejoras = mejoras.filter(item => 
    item.nombre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSaveDoc = (item: DocumentoCalidad) => {
    if (editingDoc) {
      setDocumentos(documentos.map(d => d.id === item.id ? item : d));
    } else {
      setDocumentos([...documentos, { ...item, id: String(Date.now()) }]);
    }
    setIsDocDialogOpen(false);
    setEditingDoc(null);
  };

  const handleSaveMejora = (item: MejoramientoContinuo) => {
    if (editingMejora) {
      setMejoras(mejoras.map(m => m.id === item.id ? item : m));
    } else {
      setMejoras([...mejoras, { ...item, id: String(Date.now()) }]);
    }
    setIsMejoraDialogOpen(false);
    setEditingMejora(null);
  };

  // KPIs
  const totalDocs = documentos.length;
  const docsVigentes = documentos.filter(d => d.estado === 'vigente').length;
  const mejorasImplementadas = mejoras.filter(m => m.estado === 'implementado').length;
  const avanceMejoras = Math.round(mejoras.reduce((acc, m) => acc + m.porcentajeAvance, 0) / mejoras.length);

  // Chart data - Documentos por Tipo
  const chartDataTipo = useMemo(() => {
    const tipos = ['procedimiento', 'instructivo', 'flujo'];
    return tipos.map(tipo => ({
      tipo: tipo.charAt(0).toUpperCase() + tipo.slice(1),
      Vigente: documentos.filter(d => d.tipo === tipo && d.estado === 'vigente').length,
      'En Revisión': documentos.filter(d => d.tipo === tipo && d.estado === 'en_revision').length,
      Obsoleto: documentos.filter(d => d.tipo === tipo && d.estado === 'obsoleto').length,
    }));
  }, [documentos]);

  // Chart data - Mejoras por Estado
  const chartDataMejoras = useMemo(() => {
    return [
      { estado: 'Propuesto', cantidad: mejoras.filter(m => m.estado === 'propuesto').length },
      { estado: 'En Implementación', cantidad: mejoras.filter(m => m.estado === 'en_implementacion').length },
      { estado: 'Implementado', cantidad: mejoras.filter(m => m.estado === 'implementado').length },
    ];
  }, [mejoras]);

  return (
    <AppLayout 
      title="Sistema de Gestión de Calidad" 
      subtitle={`Responsable: ${RESPONSABLE_CALIDAD}`}
    >
      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <StatCard title="Total Documentos" value={totalDocs} icon={FileText} />
        <StatCard title="Docs Vigentes" value={docsVigentes} icon={FileText} variant="success" />
        <StatCard title="Mejoras Implementadas" value={mejorasImplementadas} icon={TrendingUp} variant="primary" />
        <StatCard title="Avance Mejoras" value={`${avanceMejoras}%`} icon={GitBranch} />
      </div>

      {/* Summary Chart */}
      <Card className="mb-6 shadow-card">
        <CardHeader>
          <CardTitle className="text-base">Resumen Estratégico de Gestión de Calidad</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Documentos por Tipo y Estado */}
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-3">Documentos por Tipo y Estado</p>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={chartDataTipo} margin={{ top: 10, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="tipo" tick={{ fontSize: 12 }} className="text-muted-foreground" />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} className="text-muted-foreground" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }} 
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="Vigente" fill={ESTADO_DOC_COLORS.vigente} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="En Revisión" fill={ESTADO_DOC_COLORS.en_revision} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Obsoleto" fill={ESTADO_DOC_COLORS.obsoleto} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Mejoras Continuas por Estado */}
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-3">Mejoras Continuas por Estado</p>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={chartDataMejoras} margin={{ top: 10, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="estado" tick={{ fontSize: 12 }} className="text-muted-foreground" />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} className="text-muted-foreground" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }} 
                  />
                  <Bar 
                    dataKey="cantidad" 
                    name="Cantidad"
                    radius={[4, 4, 0, 0]}
                    fill="hsl(var(--primary))"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Search */}
      <Card className="mb-6 shadow-card">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={filterTipo} onValueChange={setFilterTipo}>
              <SelectTrigger className="w-full md:w-40">
                <SelectValue placeholder="Tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos los tipos</SelectItem>
                <SelectItem value="procedimiento">Procedimiento</SelectItem>
                <SelectItem value="instructivo">Instructivo</SelectItem>
                <SelectItem value="flujo">Flujo</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterArea} onValueChange={setFilterArea}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Área" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todas las áreas</SelectItem>
                {areas.map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="documentos" className="space-y-4">
        <TabsList className="bg-muted/50">
          <TabsTrigger value="documentos">Documentación</TabsTrigger>
          <TabsTrigger value="mejoras">Mejoramiento Continuo</TabsTrigger>
          <TabsTrigger value="mapeo">Mapeo de Procesos</TabsTrigger>
        </TabsList>

        <TabsContent value="documentos">
          <Card className="shadow-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-base">Documentos por Área</CardTitle>
              <Dialog open={isDocDialogOpen} onOpenChange={setIsDocDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" onClick={() => setEditingDoc(null)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Nuevo Documento
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-lg">
                  <DialogHeader>
                    <DialogTitle>{editingDoc ? 'Editar Documento' : 'Nuevo Documento'}</DialogTitle>
                  </DialogHeader>
                  <DocForm item={editingDoc} onSave={handleSaveDoc} onCancel={() => setIsDocDialogOpen(false)} />
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead>Nombre</TableHead>
                    <TableHead>Área</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Última Actualización</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDocs.map((doc) => (
                    <TableRow key={doc.id} className="hover:bg-muted/30">
                      <TableCell className="font-medium">{doc.nombre}</TableCell>
                      <TableCell>{doc.area}</TableCell>
                      <TableCell className="capitalize">{doc.tipo}</TableCell>
                      <TableCell><StatusBadge status={doc.estado} /></TableCell>
                      <TableCell>{doc.fechaActualizacion}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => { setEditingDoc(doc); setIsDocDialogOpen(true); }}>
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => setDocumentos(documentos.filter(d => d.id !== doc.id))}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="mejoras">
          <Card className="shadow-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-base">Iniciativas de Mejora</CardTitle>
              <Dialog open={isMejoraDialogOpen} onOpenChange={setIsMejoraDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" onClick={() => setEditingMejora(null)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Nueva Mejora
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-lg">
                  <DialogHeader>
                    <DialogTitle>{editingMejora ? 'Editar Mejora' : 'Nueva Mejora'}</DialogTitle>
                  </DialogHeader>
                  <MejoraForm item={editingMejora} onSave={handleSaveMejora} onCancel={() => setIsMejoraDialogOpen(false)} />
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredMejoras.map((mejora) => (
                  <div key={mejora.id} className="p-4 rounded-lg border bg-card hover:shadow-card-hover transition-all">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="font-semibold">{mejora.nombre}</h4>
                        <p className="text-sm text-muted-foreground">{mejora.area}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={mejora.estado} />
                        <Button variant="ghost" size="icon" onClick={() => { setEditingMejora(mejora); setIsMejoraDialogOpen(true); }}>
                          <Edit2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">{mejora.descripcion}</p>
                    <ProgressBar value={mejora.porcentajeAvance} />
                    <p className="text-xs text-muted-foreground mt-2">Inicio: {mejora.fechaInicio}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="mapeo">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="text-base">Mapeo de Procesos por Área</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {areas.map(area => {
                  const docsArea = documentos.filter(d => d.area === area);
                  const procedimientos = docsArea.filter(d => d.tipo === 'procedimiento').length;
                  const instructivos = docsArea.filter(d => d.tipo === 'instructivo').length;
                  const flujos = docsArea.filter(d => d.tipo === 'flujo').length;
                  
                  return (
                    <Card key={area} className="bg-secondary/30">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-semibold">{area}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Procedimientos</span>
                            <span className="font-semibold">{procedimientos}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span>Instructivos</span>
                            <span className="font-semibold">{instructivos}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span>Flujos</span>
                            <span className="font-semibold">{flujos}</span>
                          </div>
                          <div className="pt-2 border-t">
                            <div className="flex justify-between text-sm font-medium">
                              <span>Total</span>
                              <span>{docsArea.length}</span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </AppLayout>
  );
}

function DocForm({ item, onSave, onCancel }: { item: DocumentoCalidad | null; onSave: (item: DocumentoCalidad) => void; onCancel: () => void; }) {
  const [formData, setFormData] = useState<Partial<DocumentoCalidad>>(
    item || { nombre: '', area: '', tipo: 'procedimiento', estado: 'vigente', fechaActualizacion: new Date().toISOString().split('T')[0], responsable: RESPONSABLE_CALIDAD }
  );

  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); onSave(formData as DocumentoCalidad); };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div><Label>Nombre</Label><Input value={formData.nombre} onChange={(e) => setFormData({...formData, nombre: e.target.value})} required /></div>
      <div><Label>Área</Label><Input value={formData.area} onChange={(e) => setFormData({...formData, area: e.target.value})} /></div>
      <div><Label>Tipo</Label>
        <Select value={formData.tipo} onValueChange={(v: any) => setFormData({...formData, tipo: v})}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="procedimiento">Procedimiento</SelectItem><SelectItem value="instructivo">Instructivo</SelectItem><SelectItem value="flujo">Flujo</SelectItem></SelectContent>
        </Select>
      </div>
      <div><Label>Estado</Label>
        <Select value={formData.estado} onValueChange={(v: any) => setFormData({...formData, estado: v})}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="vigente">Vigente</SelectItem><SelectItem value="en_revision">En Revisión</SelectItem><SelectItem value="obsoleto">Obsoleto</SelectItem></SelectContent>
        </Select>
      </div>
      <div className="flex justify-end gap-2 pt-4"><Button type="button" variant="outline" onClick={onCancel}>Cancelar</Button><Button type="submit">Guardar</Button></div>
    </form>
  );
}

function MejoraForm({ item, onSave, onCancel }: { item: MejoramientoContinuo | null; onSave: (item: MejoramientoContinuo) => void; onCancel: () => void; }) {
  const [formData, setFormData] = useState<Partial<MejoramientoContinuo>>(
    item || { nombre: '', area: '', descripcion: '', estado: 'propuesto', fechaInicio: new Date().toISOString().split('T')[0], porcentajeAvance: 0 }
  );

  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); onSave(formData as MejoramientoContinuo); };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div><Label>Nombre</Label><Input value={formData.nombre} onChange={(e) => setFormData({...formData, nombre: e.target.value})} required /></div>
      <div><Label>Área</Label><Input value={formData.area} onChange={(e) => setFormData({...formData, area: e.target.value})} /></div>
      <div><Label>Descripción</Label><Textarea value={formData.descripcion} onChange={(e) => setFormData({...formData, descripcion: e.target.value})} /></div>
      <div><Label>Estado</Label>
        <Select value={formData.estado} onValueChange={(v: any) => setFormData({...formData, estado: v})}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="propuesto">Propuesto</SelectItem><SelectItem value="en_implementacion">En Implementación</SelectItem><SelectItem value="implementado">Implementado</SelectItem></SelectContent>
        </Select>
      </div>
      <div><Label>Fecha Inicio</Label><Input type="date" value={formData.fechaInicio} onChange={(e) => setFormData({...formData, fechaInicio: e.target.value})} /></div>
      <div><Label>% Avance</Label><Input type="number" min="0" max="100" value={formData.porcentajeAvance} onChange={(e) => setFormData({...formData, porcentajeAvance: Number(e.target.value)})} /></div>
      <div className="flex justify-end gap-2 pt-4"><Button type="button" variant="outline" onClick={onCancel}>Cancelar</Button><Button type="submit">Guardar</Button></div>
    </form>
  );
}
