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

export default function PantallaEstacion() {
  const router = useRouter();

  const [estacion, setEstacion] = useState<Estacion | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const cargarEstacion = async () => {
      const estacionId = sessionStorage.getItem("app-eess-estacion");

      if (!estacionId) {
        router.replace("/seleccionar-estacion");
        return;
      }

      const supabase = createClient();

      const {
        data: { user },
        error: errorUsuario,
      } = await supabase.auth.getUser();

      if (errorUsuario || !user) {
        router.replace("/");
        return;
      }

      // Comprobar que el usuario tiene asignada esta estación
      const { data: asignacion, error: errorAsignacion } = await supabase
        .from("asignaciones_estacion")
        .select("estacion_id")
        .eq("usuario_id", user.id)
        .eq("estacion_id", estacionId)
        .eq("activa", true)
        .maybeSingle();

      if (errorAsignacion || !asignacion) {
        sessionStorage.removeItem("app-eess-estacion");
        setError("No tienes permiso para acceder a esta estación.");
        setCargando(false);
        return;
      }

      // Consultar los datos de la estación autorizada
      const { data: datosEstacion, error: errorEstacion } = await supabase
        .from("estaciones")
        .select("id, numero_es, nombre, provincia")
        .eq("id", estacionId)
        .single();

      if (errorEstacion || !datosEstacion) {
        setError("No se han podido consultar los datos de la estación.");
        setCargando(false);
        return;
      }

      setEstacion(datosEstacion);
      setCargando(false);
    };

    cargarEstacion();
  }, [router]);

  return (
    <main
      className="flex min-h-dvh items-center justify-center bg-cover bg-center px-5 py-8 text-gray-900"
      style={{ backgroundImage: "url('/fondo-login.png')" }}
    >
      <section className="w-full max-w-sm text-center">

        <h1 className="mb-8 text-2xl font-bold">
          APP EESS
        </h1>

        {cargando ? (
          <p className="font-semibold">
            Cargando estación...
          </p>
        ) : error ? (
          <p role="alert" className="text-sm font-semibold text-red-700">
            {error}
          </p>
        ) : estacion ? (
          <>
            <div className="rounded-2xl border-2 border-gray-800 bg-white p-6 shadow-sm">

              <h2 className="mb-6 text-xl font-bold text-green-700">
                Estación seleccionada correctamente
              </h2>

              <p className="text-sm text-gray-600">
                Número de estación
              </p>

              <p className="mb-4 text-2xl font-bold">
                {estacion.numero_es}
              </p>

              <p className="text-sm text-gray-600">
                Nombre
              </p>

              <p className="mb-4 font-semibold">
                {estacion.nombre}
              </p>

              <p className="text-sm text-gray-600">
                Provincia
              </p>

              <p className="font-semibold">
                {estacion.provincia}
              </p>
            </div>

            <button
              type="button"
              onClick={() => router.push("/seleccionar-estacion")}
              className="mt-8 rounded-xl border-2 border-gray-800 bg-white px-6 py-3 font-bold shadow-sm"
            >
              CAMBIAR DE ESTACIÓN
            </button>
          </>
        ) : null}

      </section>
    </main>
  );
}