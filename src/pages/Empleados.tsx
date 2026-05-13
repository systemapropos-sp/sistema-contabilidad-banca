import { trpc } from "@/providers/trpc";
import CrudPage from "@/components/CrudPage";

export default function Empleados() {
  const utils = trpc.useUtils();
  const { data: items, isLoading, error } = trpc.empleados.list.useQuery();
  const createMutation = trpc.empleados.create.useMutation({
    onSuccess: () => utils.empleados.list.invalidate(),
  });
  const updateMutation = trpc.empleados.update.useMutation({
    onSuccess: () => utils.empleados.list.invalidate(),
  });
  const deleteMutation = trpc.empleados.delete.useMutation({
    onSuccess: () => utils.empleados.list.invalidate(),
  });

  return (
    <CrudPage
      title="Empleados"
      headerColor="bg-slate-800"
      fields={[{ name: "nombre", label: "Nombre", type: "text", required: true }]}
      items={items || []}
      isLoading={isLoading}
      error={error}
      onCreate={(data) => createMutation.mutate(data)}
      onUpdate={(id, data) => updateMutation.mutate({ id, ...data })}
      onDelete={(id) => deleteMutation.mutate({ id })}
      extraColumns={[
        {
          key: "balance",
          label: "Balance",
          render: (item) => (
            <span className="font-semibold text-red-600">{parseFloat(item.balance).toFixed(2)}</span>
          ),
        },
      ]}
      searchable
      searchField="nombre"
    />
  );
}
