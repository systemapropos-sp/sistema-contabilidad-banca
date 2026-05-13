import { trpc } from "@/providers/trpc";
import CrudPage from "@/components/CrudPage";
import { Badge } from "@/components/ui/badge";

export default function Socios() {
  const utils = trpc.useUtils();
  const { data: items, isLoading, error } = trpc.socios.list.useQuery();
  const createMutation = trpc.socios.create.useMutation({
    onSuccess: () => utils.socios.list.invalidate(),
  });
  const updateMutation = trpc.socios.update.useMutation({
    onSuccess: () => utils.socios.list.invalidate(),
  });
  const deleteMutation = trpc.socios.delete.useMutation({
    onSuccess: () => utils.socios.list.invalidate(),
  });

  return (
    <CrudPage
      title="Socios"
      headerColor="bg-slate-800"
      fields={[
        { name: "nombre", label: "Nombre del Socio", type: "text", required: true },
        { name: "porcentaje", label: "Porcentaje (%)", type: "percent", required: true },
      ]}
      items={items || []}
      isLoading={isLoading}
      error={error}
      onCreate={(data) =>
        createMutation.mutate({
          ...data,
          porcentaje: data.porcentaje,
        })
      }
      onUpdate={(id, data) => updateMutation.mutate({ id, ...data })}
      onDelete={(id) => deleteMutation.mutate({ id })}
      extraColumns={[
        {
          key: "porcentaje",
          label: "Porcentaje (%)",
          render: (item) => (
            <Badge variant="secondary" className="bg-cyan-100 text-cyan-700 font-semibold">
              {parseFloat(item.porcentaje).toFixed(2)}%
            </Badge>
          ),
        },
      ]}
    />
  );
}
