import { trpc } from "@/providers/trpc";
import CrudPage from "@/components/CrudPage";

export default function Clientes() {
  const utils = trpc.useUtils();
  const { data: items, isLoading, error } = trpc.clientes.list.useQuery();
  const createMutation = trpc.clientes.create.useMutation({
    onSuccess: () => utils.clientes.list.invalidate(),
  });
  const updateMutation = trpc.clientes.update.useMutation({
    onSuccess: () => utils.clientes.list.invalidate(),
  });
  const deleteMutation = trpc.clientes.delete.useMutation({
    onSuccess: () => utils.clientes.list.invalidate(),
  });

  return (
    <CrudPage
      title="Clientes"
      headerColor="bg-blue-600"
      fields={[{ name: "nombre", label: "Nombre", type: "text", required: true }]}
      items={items || []}
      isLoading={isLoading}
      error={error}
      onCreate={(data) => createMutation.mutate(data)}
      onUpdate={(id, data) => updateMutation.mutate({ id, ...data })}
      onDelete={(id) => deleteMutation.mutate({ id })}
      searchable
      searchField="nombre"
    />
  );
}
