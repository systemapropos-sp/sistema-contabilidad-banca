import { useState } from "react";
import {
  Pencil,
  Trash2,
  Plus,
  Search,
  Loader2,
  AlertCircle,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

interface Field {
  name: string;
  label: string;
  type: "text" | "number" | "select" | "percent";
  options?: { value: string; label: string }[];
  required?: boolean;
}

interface CrudPageProps {
  title: string;
  subtitle?: string;
  headerColor?: string;
  fields: Field[];
  items: any[];
  isLoading: boolean;
  error: any;
  onCreate: (data: Record<string, any>) => void;
  onUpdate: (id: number, data: Record<string, any>) => void;
  onDelete: (id: number) => void;
  extraColumns?: { key: string; label: string; render?: (item: any) => React.ReactNode }[];
  searchable?: boolean;
  searchField?: string;
}

export default function CrudPage({
  title,
  subtitle,
  headerColor = "bg-slate-900",
  fields,
  items,
  isLoading,
  error,
  onCreate,
  onUpdate,
  onDelete,
  extraColumns = [],
  searchable = false,
  searchField = "nombre",
}: CrudPageProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  const openCreate = () => {
    setEditingId(null);
    setFormData({});
    setModalOpen(true);
  };

  const openEdit = (item: any) => {
    setEditingId(item.id);
    const data: Record<string, any> = {};
    fields.forEach((f) => {
      data[f.name] = item[f.name] || "";
    });
    setFormData(data);
    setModalOpen(true);
  };

  const handleSubmit = () => {
    if (editingId) {
      onUpdate(editingId, formData);
    } else {
      onCreate(formData);
    }
    setModalOpen(false);
    setFormData({});
  };

  const handleDelete = (id: number) => {
    if (deleteConfirm === id) {
      onDelete(id);
      setDeleteConfirm(null);
    } else {
      setDeleteConfirm(id);
      setTimeout(() => setDeleteConfirm(null), 3000);
    }
  };

  const filteredItems = searchable && searchQuery
    ? items.filter((item) =>
        item[searchField]?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : items;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        <Button
          onClick={openCreate}
          className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nuevo {title.slice(0, -1)}
        </Button>
      </div>

      {searchable && (
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder={`Buscar ${title.toLowerCase()}...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      )}

      <Card className="shadow-sm border-0">
        <CardHeader className={cn("py-3 px-4", headerColor)}>
          <CardTitle className="text-sm font-semibold text-white flex items-center gap-2">
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
            </div>
          ) : error ? (
            <div className="flex items-center justify-center py-16 text-red-600 gap-2">
              <AlertCircle className="w-5 h-5" />
              Error cargando datos
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50 hover:bg-slate-50">
                    <TableHead className="w-16 text-xs font-semibold text-slate-600">ID</TableHead>
                    {fields.map((f) => (
                      <TableHead key={f.name} className="text-xs font-semibold text-slate-600">
                        {f.label}
                      </TableHead>
                    ))}
                    {extraColumns.map((c) => (
                      <TableHead key={c.key} className="text-xs font-semibold text-slate-600">
                        {c.label}
                      </TableHead>
                    ))}
                    <TableHead className="w-24 text-xs font-semibold text-slate-600 text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredItems.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={fields.length + extraColumns.length + 2}
                        className="text-center py-12 text-slate-400"
                      >
                        No hay registros
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredItems.map((item, idx) => (
                      <TableRow
                        key={item.id}
                        className={cn(
                          "transition-colors",
                          idx % 2 === 0 ? "bg-white" : "bg-slate-50/50"
                        )}
                      >
                        <TableCell className="text-sm font-medium text-slate-500">{item.id}</TableCell>
                        {fields.map((f) => (
                          <TableCell key={f.name} className="text-sm text-slate-700">
                            {f.type === "percent" ? `${item[f.name]}%` : item[f.name]}
                          </TableCell>
                        ))}
                        {extraColumns.map((c) => (
                          <TableCell key={c.key} className="text-sm text-slate-700">
                            {c.render ? c.render(item) : item[c.key]}
                          </TableCell>
                        ))}
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-8 w-8 text-amber-600 hover:text-amber-700 hover:bg-amber-50"
                              onClick={() => openEdit(item)}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              className={cn(
                                "h-8 w-8 hover:bg-red-50 transition-colors",
                                deleteConfirm === item.id
                                  ? "text-red-700 bg-red-50"
                                  : "text-red-500 hover:text-red-600"
                              )}
                              onClick={() => handleDelete(item.id)}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg">
              {editingId ? "Editar" : "Nuevo"} {title.slice(0, -1)}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {fields.map((field) => (
              <div key={field.name} className="space-y-1.5">
                <Label htmlFor={field.name}>{field.label}</Label>
                {field.type === "select" ? (
                  <select
                    id={field.name}
                    value={formData[field.name] || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, [field.name]: e.target.value })
                    }
                    className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    <option value="">Seleccionar...</option>
                    {field.options?.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <Input
                    id={field.name}
                    type={field.type === "number" || field.type === "percent" ? "text" : "text"}
                    value={formData[field.name] || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, [field.name]: e.target.value })
                    }
                    placeholder={field.label}
                  />
                )}
              </div>
            ))}
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setModalOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleSubmit} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                Guardar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
