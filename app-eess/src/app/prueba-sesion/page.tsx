"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Perfil = {
  nombre_completo: string;
  rol: string;
};

type Estacion = {
  id: string;
  numero_es: string;
  nombre: string;
  provincia: string;
};

type Asignacion = {
  estacion_id: string;
  tipo: string;
  estaciones: Estacion | null;
};

export default function PruebaSesion() {
  const router = useRouter();

  const [correo, setCorreo] = useState("");
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [asignaciones, setAsignaciones] = useState<Asignacion[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [cerrando, setCerrando] = useState(false);

  useEffect(() => {
    const cargarDatos = async () => {
      const supabase = createClient();

      const {
        data: { user },
        error: errorUsuario,
      } = await supabase.auth.getUser();

      if (errorUsuario || !user) {
        router.replace("/");
        return;
      }

      setCorreo(user.email ?? "");

      // Consultar el perfil del usuario
      const { data: datosPerfil, error: errorPerfil } = await supabase
        .from("perfiles")
        .select("nombre_completo, rol")
        .eq("id", user.id)
        .single();

      if (errorPerfil) {
        setError("No se ha podido consultar el perfil.");
        setCargando(false);
        return;
      }

      setPerfil(datosPerfil);

      // Consultar sus estaciones asignadas
      const { data: datosAsignaciones, error: errorAsignaciones } =
        await supabase
          .from("asignaciones_estacion")
          .select(`
            estacion_id,
            tipo,
            estaciones (
              id,
              numero_es,
              nombre,
              provincia
            )
          `)
          .eq("usuario_id", user.id)
          .eq("activa", true);

      if (errorAsignaciones) {
        setError("No se han podido consultar las estaciones.");
        setCargando(false);
        return;
      }

      setAsignaciones((datosAsignaciones ?? []) as Asignacion[]);
      setCargando(false);
    };

    cargarDatos();
  }, [router]);

  async function cerrarSesion() {
    setCerrando(true);
    setError("");

    const supabase = createClient();

    const { error } = await supabase.auth.signOut();

    if (error) {
      setError("No se ha podido cerrar la sesión.");
      setCerrando(false);
      return;
    }

    router.replace("/");
    router.refresh();
  }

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
            Consultando datos...
          </p>
        ) : (
          <>
            <div className="rounded-2xl border-2 border-gray-800 bg-white p-6 shadow-sm">

              <h2 className="mb-5 text-xl font-bold text-green-700">
                Sesión iniciada correctamente
              </h2>

              <p className="text-sm text-gray-600">
                Usuario:
              </p>
              <p className="mb-4 break-all font-semibold">
                {correo}
              </p>

              {perfil && (
                <>
                  <p className="text-sm text-gray-600">
                    Nombre:
                  </p>
                  <p className="mb-3 font-semibold">
                    {perfil.nombre_completo}
                  </p>

                  <p className="text-sm text-gray-600">
                    Perfil:
                  </p>
                  <p className="mb-4 font-semibold capitalize">
                    {perfil.rol}
                  </p>
                </>
              )}

              <h3 className="mb-3 font-bold">
                Estaciones asignadas
              </h3>

              {asignaciones.length === 0 ? (
                <p className="text-sm text-gray-600">
                  No hay estaciones asignadas.
                </p>
              ) : (
                <div className="space-y-3">
                  {asignaciones.map((asignacion) => (
                    <div
                      key={asignacion.estacion_id}
                      className="rounded-xl border border-gray-300 bg-gray-50 p-3"
                    >
                      <p className="font-bold">
                        ES {asignacion.estaciones?.numero_es}
                      </p>

                      <p className="text-sm">
                        {asignacion.estaciones?.nombre}
                      </p>

                      <p className="text-xs text-gray-600">
                        {asignacion.estaciones?.provincia}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={cerrarSesion}
              disabled={cerrando}
              className="mt-8 rounded-xl border-2 border-gray-800 bg-white px-8 py-3 font-bold shadow-sm disabled:opacity-50"
            >
              {cerrando ? "CERRANDO..." : "CERRAR SESIÓN"}
            </button>

            {error && (
              <p role="alert" className="mt-4 text-sm font-semibold text-red-700">
                {error}
              </p>
            )}
          </>
        )}

      </section>
    </main>
  );
}