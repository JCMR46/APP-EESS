"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function PruebaSesion() {
  const router = useRouter();

  const [correo, setCorreo] = useState("");
  const [cargando, setCargando] = useState(true);
  const [cerrando, setCerrando] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const comprobarSesion = async () => {
      const supabase = createClient();

      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (error || !user) {
        router.replace("/");
        return;
      }

      setCorreo(user.email ?? "");
      setCargando(false);
    };

    comprobarSesion();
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

        {cargando ? (
          <p className="font-semibold">
            Comprobando sesión...
          </p>
        ) : (
          <>
            <h1 className="mb-8 text-2xl font-bold">
              APP EESS
            </h1>

            <div className="rounded-2xl border-2 border-gray-800 bg-white p-6 shadow-sm">

              <h2 className="mb-4 text-xl font-bold text-green-700">
                Sesión iniciada correctamente
              </h2>

              <p className="mb-2 text-sm text-gray-600">
                Usuario autenticado:
              </p>

              <p className="break-all font-semibold">
                {correo}
              </p>

            </div>

            <button
              type="button"
              onClick={cerrarSesion}
              disabled={cerrando}
              className="mt-10 rounded-xl border-2 border-gray-800 bg-white px-8 py-3 font-bold shadow-sm disabled:opacity-50"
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