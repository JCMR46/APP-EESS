"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Estacion = {
  id: string;
  numero_es: string;
  nombre: string;
  provincia: string;
};

type Perfil = {
  nombre_completo: string;
  rol: string;
  activo: boolean;
};

const apartados = [
  { nombre: "CUADRANTE", imagen: "/icono-cuadrante.png" },
  { nombre: "CADUCIDADES", imagen: "/icono-caducidades.png" },
  { nombre: "OBJETIVOS", imagen: "/icono-objetivos.png" },
  { nombre: "PROMOCIONES", imagen: "/icono-promociones.png" },
  { nombre: "CONTACTOS", imagen: "/icono-contactos.png" },
  { nombre: "BIBLIOTECA", imagen: "/icono-biblioteca.png" },
  { nombre: "PLANTILLA", imagen: "/icono-plantilla.png" },
];

export default function PantallaEstacion() {
  const router = useRouter();

  const [estacion, setEstacion] = useState<Estacion | null>(null);
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [cargando, setCargando] = useState(true);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [cerrando, setCerrando] = useState(false);
  const [error, setError] = useState("");
  const [variasEstaciones, setVariasEstaciones] = useState(false);

  useEffect(() => {
    const cargarDatos = async () => {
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

      const { data: datosPerfil, error: errorPerfil } = await supabase
        .from("perfiles")
        .select("nombre_completo, rol, activo")
        .eq("id", user.id)
        .single();

      if (errorPerfil || !datosPerfil || !datosPerfil.activo) {
        setError("No se ha podido verificar tu perfil.");
        setCargando(false);
        return;
      }

      const { data: asignaciones, error: errorAsignaciones } = await supabase
        .from("asignaciones_estacion")
        .select("estacion_id")
        .eq("usuario_id", user.id)
        .eq("activa", true);

      if (errorAsignaciones || !asignaciones) {
        setError("No se han podido comprobar tus estaciones.");
        setCargando(false);
        return;
      }

      const tieneAcceso = asignaciones.some(
        (asignacion) => asignacion.estacion_id === estacionId
      );

      if (!tieneAcceso) {
        sessionStorage.removeItem("app-eess-estacion");
        setError("No tienes permiso para acceder a esta estación.");
        setCargando(false);
        return;
      }

      setVariasEstaciones(
        datosPerfil.rol === "gestor" && asignaciones.length > 1
      );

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

      setPerfil(datosPerfil);
      setEstacion(datosEstacion);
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

    sessionStorage.removeItem("app-eess-estacion");
    window.location.assign("/");
  }

  function cambiarEstacion() {
    sessionStorage.removeItem("app-eess-estacion");
    window.location.assign("/seleccionar-estacion");
  }

  return (
    <main
      className="min-h-dvh bg-cover bg-center px-4 py-3 text-gray-900"
      style={{ backgroundImage: "url('/fondo-login.png')" }}
    >
      {cargando ? (
        <div className="flex min-h-[80vh] items-center justify-center">
          <p className="font-semibold">Cargando estación...</p>
        </div>
      ) : error ? (
        <p role="alert" className="mt-20 text-center font-semibold text-red-700">
          {error}
        </p>
      ) : estacion && perfil ? (
        <section className="relative mx-auto w-full max-w-sm">

          {/* CABECERA */}
          <header className="relative flex items-start justify-between">

            {/* MENÚ */}
            <button
              type="button"
              onClick={() => setMenuAbierto(!menuAbierto)}
              aria-label="Abrir menú"
              aria-expanded={menuAbierto}
              className="relative z-30 flex h-10 w-10 items-center justify-center rounded-full border-2 border-gray-800 bg-white text-xl shadow-sm"
            >
              ☰
            </button>

            {/* LOGOTIPO */}
            <Image
              src="/logo-eess.png"
              alt="Logotipo APP EESS"
              width={146}
              height={145}
              priority
              className="h-auto w-32"
            />

            {/* NOTIFICACIONES */}
            <button
              type="button"
              aria-label="Notificaciones"
              onClick={() =>
                alert("Las notificaciones estarán disponibles próximamente.")
              }
              className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-gray-800 bg-white shadow-sm"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="23"
                height="23"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                <path d="M10 21h4" />
              </svg>
            </button>
          </header>

          {/* DATOS DE LA ESTACIÓN */}
          <div className="-mt-7 mb-4 text-center">
            <h1 className="text-lg font-bold">
              {estacion.numero_es}
            </h1>

            <p className="text-sm font-bold uppercase leading-tight">
              {estacion.nombre}
            </p>

            <p className="mt-1 text-sm font-semibold">
              {perfil.nombre_completo}
            </p>
          </div>

          {/* MENÚ SUPERPUESTO */}
          {menuAbierto && (
            <>
              <button
                type="button"
                aria-label="Cerrar menú"
                onClick={() => setMenuAbierto(false)}
                className="fixed inset-0 z-20 bg-black/20"
              />

              <div className="absolute left-0 top-12 z-30 w-64 max-w-[85vw] rounded-xl border-2 border-gray-800 bg-white p-4 shadow-xl">

                <h2 className="mb-3 font-bold">
                  MENÚ
                </h2>

                {variasEstaciones && (
                  <button
                    type="button"
                    onClick={cambiarEstacion}
                    className="mb-3 block w-full rounded-lg border border-gray-300 px-3 py-2 text-left text-sm font-semibold"
                  >
                    CAMBIAR DE ESTACIÓN
                  </button>
                )}

                <button
                  type="button"
                  onClick={cerrarSesion}
                  disabled={cerrando}
                  className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-left text-sm font-semibold disabled:opacity-50"
                >
                  {cerrando ? "CERRANDO..." : "CERRAR SESIÓN"}
                </button>
              </div>
            </>
          )}

          {/* APARTADOS */}
          <div className="mt-8 grid grid-cols-2 gap-2.5">
            {apartados.map((apartado) => (
              <button
                key={apartado.nombre}
                type="button"
                onClick={() =>
                  alert(
                    `El apartado ${apartado.nombre} estará disponible próximamente.`
                  )
                }
                className={`flex flex-col items-center justify-center rounded-xl border-2 border-gray-800 bg-white px-2 py-2 shadow-sm ${
                  apartado.nombre === "PLANTILLA" ? "col-span-2" : ""
                }`}
              >
                <Image
                  src={apartado.imagen}
                  alt=""
                  width={80}
                  height={80}
                  className="h-14 w-14 object-contain"
                />

                <span className="mt-1 text-xs font-bold">
                  {apartado.nombre}
                </span>
              </button>
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}