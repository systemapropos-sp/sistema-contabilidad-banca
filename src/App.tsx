import { Routes, Route } from "react-router";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import DashboardLayout from "./components/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import Clientes from "./pages/Clientes";
import Empleados from "./pages/Empleados";
import Socios from "./pages/Socios";
import Cajas from "./pages/Cajas";
import TransaccionesClientes from "./pages/TransaccionesClientes";
import TransaccionesSocios from "./pages/TransaccionesSocios";
import MovimientoCaja from "./pages/MovimientoCaja";
import Prestamos from "./pages/Prestamos";
import Gastos from "./pages/Gastos";
import Cuadre from "./pages/Cuadre";
import Cierre from "./pages/Cierre";
import TiposGasto from "./pages/TiposGasto";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<DashboardLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/clientes" element={<Clientes />} />
        <Route path="/empleados" element={<Empleados />} />
        <Route path="/socios" element={<Socios />} />
        <Route path="/cajas" element={<Cajas />} />
        <Route path="/transacciones-clientes" element={<TransaccionesClientes />} />
        <Route path="/transacciones-socios" element={<TransaccionesSocios />} />
        <Route path="/movimiento-caja" element={<MovimientoCaja />} />
        <Route path="/prestamos" element={<Prestamos />} />
        <Route path="/gastos" element={<Gastos />} />
        <Route path="/cuadre" element={<Cuadre />} />
        <Route path="/cierre" element={<Cierre />} />
        <Route path="/tipos-gasto" element={<TiposGasto />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
