"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Estacion = {
  id: string;
  numero_es: string;
  nombre: string;
  provincia: string;
};

type Asignacion = {
  estacion_id: string;
  estaciones: Estacion | null;
};

export default function SeleccionarEstacion() {
  const router = useRouter();

  const [estaciones, setEstaciones] = useState<Estacion[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [seleccionando, setSeleccionando] = useState<string | null>(null);

  useEffect(() => {
    const cargarEstaciones = async () => {
      const supabase = createClient();

      const {
        data: { user },
        error: errorUsuario,
      } = await supabase.auth.getUser();

      if (errorUsuario || !user) {
        router.replace("/");
        return;
      }

      const { data: perfil, error: errorPerfil } = await supabase
        .from("perfiles")
        .select("rol, activo")
        .eq("id", user.id)
        .single();

      if (errorPerfil || !perfil || !perfil.activo) {
        setError("No se ha podido verificar tu perfil.");
        setCargando(false);
        return;
      }

      if (perfil.rol !== "gestor") {
        setError("Esta pantalla es exclusiva para gestores.");
        setCargando(false);
        return;
      }

      const { data, error: errorAsignaciones } = await supabase
        .from("asignaciones_estacion")
        .select(`
          estacion_id,
          estaciones (
            id,
            numero_es,
            nombre,
            provincia
          )
        `)
        .eq("usuario_id", user.id)
        .eq("tipo", "gestor")
        .eq("activa", true);

      if (errorAsignaciones) {
        setError("No se han podido consultar tus estaciones.");
        setCargando(false);
        return;
      }

      const asignaciones = (data ?? []) as Asignacion[];

      const estacionesDisponibles = asignaciones
        .map((asignacion) => asignacion.estaciones)
        .filter((estacion): estacion is Estacion => estacion !== null)
        .sort((a, b) =>
          a.numero_es.localeCompare(b.numero_es, "es", {
            numeric: true,
          })
        );

      setEstaciones(estacionesDisponibles);
      setCargando(false);
    };

    cargarEstaciones();
  }, [router]);

  function seleccionarEstacion(estacion: Estacion) {
  setSeleccionando(estacion.id);
  setError("");

  sessionStorage.setItem("app-eess-estacion", estacion.id);

  window.location.assign("/estacion");
}

return (
    <main
      className="flex min-h-dvh flex-col bg-cover bg-center px-5 py-6 text-gray-900"
      style={{ backgroundImage: "url('/fondo-login.png')" }}
    >
      <header className="pt-2 text-center">
        <h1 className="text-lg font-bold">
          SELECCIONA TU ESTACIÓN
        </h1>
      </header>

      <section className="flex flex-1 flex-col items-center justify-center">
        {cargando ? (
          <p className="text-sm font-semibold">
            Consultando estaciones...
          </p>
        ) : error ? (
          <p role="alert" className="text-center text-sm font-semibold text-red-700">
            {error}
          </p>
        ) : estaciones.length === 0 ? (
          <p className="text-center text-sm font-semibold">
            No tienes estaciones asignadas.
          </p>
        ) : (
          <div className="flex w-full max-w-xs flex-col items-center gap-5">
            {estaciones.map((estacion) => (
              <button
                key={estacion.id}
                type="button"
                onClick={() => seleccionarEstacion(estacion)}
                disabled={seleccionando !== null}
                className="w-40 rounded-xl border-2 border-gray-800 bg-white px-4 py-3 text-base font-bold shadow-sm disabled:opacity-60"
              >
                {seleccionando === estacion.id
                  ? "ABRIENDO..."
                  : estacion.numero_es}
              </button>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}