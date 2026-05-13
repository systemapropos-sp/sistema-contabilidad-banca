import { trpc } from "@/providers/trpc";
import CrudPage from "@/components/CrudPage";

export default function TiposGasto() {
  const utils = trpc.useUtils();
  const { data: items, isLoading, error } = trpc.tiposGasto.list.useQuery();
  const createMutation = trpc.tiposGasto.create.useMutation({
    onSuccess: () => utils.tiposGasto.list.invalidate(),
  });
  const updateMutation = trpc.tiposGasto.update.useMutation({
    onSuccess: () => utils.tiposGasto.list.invalidate(),
  });
  const deleteMutation = trpc.tiposGasto.delete.useMutation({
    onSuccess: () => utils.tiposGasto.list.invalidate(),
  });

  return (
    <CrudPage
      title="Tipos de Gasto"
      subtitle="Categorias de Gastos"
      headerColor="bg-slate-800"
      fields={[{ name: "nombre", label: "Nombre de la Categoria", type: "text", required: true }]}
      items={items || []}
      isLoading={isLoading}
      error={error}
      onCreate={(data) => createMutation.mutate(data)}
      onUpdate={(id, data) => updateMutation.mutate({ id, ...data })}
      onDelete={(id) => deleteMutation.mutate({ id })}
    />
  );
}
