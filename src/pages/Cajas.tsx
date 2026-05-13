import { trpc } from "@/providers/trpc";
import CrudPage from "@/components/CrudPage";

export default function Cajas() {
  const utils = trpc.useUtils();
  const { data: items, isLoading, error } = trpc.cajas.list.useQuery();
  const createMutation = trpc.cajas.create.useMutation({
    onSuccess: () => utils.cajas.list.invalidate(),
  });
  const updateMutation = trpc.cajas.update.useMutation({
    onSuccess: () => utils.cajas.list.invalidate(),
  });
  const deleteMutation = trpc.cajas.delete.useMutation({
    onSuccess: () => utils.cajas.list.invalidate(),
  });

  return (
    <CrudPage
      title="Cajas"
      headerColor="bg-slate-800"
      fields={[{ name: "nombre", label: "Nombre", type: "text", required: true }]}
      items={items || []}
      isLoading={isLoading}
      error={error}
      onCreate={(data) => createMutation.mutate(data)}
      onUpdate={(id, data) => updateMutation.mutate({ id, ...data })}
      onDelete={(id) => deleteMutation.mutate({ id })}
    />
  );
}
