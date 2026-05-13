import { useNavigate } from "react-router";
import { ArrowLeft, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="flex h-screen items-center justify-center bg-slate-50">
      <div className="text-center space-y-4">
        <h1 className="text-8xl font-bold text-slate-200">404</h1>
        <h2 className="text-xl font-semibold text-slate-700">Pagina no encontrada</h2>
        <p className="text-sm text-slate-500">La pagina que buscas no existe o no tienes acceso.</p>
        <div className="flex items-center justify-center gap-3 pt-4">
          <Button variant="outline" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver
          </Button>
          <Button onClick={() => navigate("/")} className="bg-blue-600 hover:bg-blue-700 text-white">
            <Home className="w-4 h-4 mr-2" />
            Inicio
          </Button>
        </div>
      </div>
    </div>
  );
}
