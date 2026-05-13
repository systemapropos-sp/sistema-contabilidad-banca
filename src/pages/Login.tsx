import { useEffect } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "@/hooks/useAuth";
import {
  Landmark,
  Shield,
  User,
  ArrowRight,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function Login() {
  const { user, isLoading, redirectToOAuth, error } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate("/");
    }
  }, [user, navigate]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-lg shadow-blue-500/25">
            <Landmark className="w-8 h-8 text-white" />
          </div>
          <Loader2 className="w-6 h-6 animate-spin text-blue-400" />
          <p className="text-sm text-slate-400">Verificando sesion...</p>
        </div>
      </div>
    );
  }

  if (user) return null;

  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Left side - decorative */}
      <div className="hidden lg:flex lg:w-1/2 items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&q=80')] bg-cover bg-center opacity-10" />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/80 to-blue-900/40" />
        <div className="relative z-10 text-center px-12">
          <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center mx-auto mb-8 shadow-xl shadow-blue-500/25">
            <Landmark className="w-12 h-12 text-white" />
          </div>
          <h2 className="text-4xl font-bold text-white mb-4">Sistema de Contabilidad</h2>
          <p className="text-lg text-slate-300 mb-2">Banca Privada</p>
          <div className="w-16 h-1 bg-blue-500 rounded-full mx-auto mb-6" />
          <p className="text-sm text-slate-400 max-w-sm mx-auto">
            Plataforma profesional para la gestion financiera, control de transacciones y administracion de recursos.
          </p>
        </div>
      </div>

      {/* Right side - login form */}
      <div className="flex w-full lg:w-1/2 items-center justify-center p-6">
        <Card className="w-full max-w-md border-0 shadow-2xl bg-white/95 backdrop-blur-sm">
          <CardContent className="p-8">
            <div className="flex flex-col items-center mb-8">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center mb-4 shadow-lg shadow-blue-500/20">
                <Landmark className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-slate-900">BIENVENIDO</h1>
              <p className="text-sm text-slate-500 mt-1">Panel Administrativo de Contabilidad</p>
            </div>

            {error && (
              <div className="mb-6 p-3 rounded-lg bg-red-50 border border-red-100 flex items-center gap-2 text-sm text-red-600">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {error}
              </div>
            )}

            <div className="space-y-4">
              <Button
                onClick={redirectToOAuth}
                className="w-full h-12 text-base font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/20 transition-all hover:shadow-blue-600/30"
              >
                <Shield className="w-5 h-5 mr-2" />
                Iniciar Sesion con OAuth
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </div>

            <div className="mt-8 text-center">
              <p className="text-xs text-slate-400">
                &copy; 2026 Sistema de Banca - Privado
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Acceso restringido a personal autorizado
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
