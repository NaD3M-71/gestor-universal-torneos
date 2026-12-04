import { useMemo, useState } from "react";
import { useForm, useSelector } from "@tanstack/react-form";
import { useNavigate } from "react-router-dom";
import { useCrearTorneoMutation } from "./useTorneoQueries";
import { crearTorneoSchema, type CrearTorneoForm } from "../validators/torneo";
import type {
  CrearTorneoDTO,
  FormatoTorneo,
  SistemaPuntuacion,
} from "../types/torneo.types";
import {
  calcularLlaveAsimetrica,
  esPotenciaDeDos,
} from "../utils/torneoCalculos";
import {
  getErrorMessage,
  mapBackendFieldErrors,
} from "@utils/mapBackendFieldErrors";

const VALORES_INICIALES: CrearTorneoForm = {
  nombre: "",
  descripcion: "",
  formato: "liga_simple",
  sistemaPuntuacion: "futbol_clasico",
  fechaInicio: "",
  participantesPorGrupo: 4,
  cantidadGrupos: null,
  cantidadParticipantes: 4,
  lineaDeCorte: null,
  idaYVuelta: false,
};

export const useCrearTorneo = () => {
  const navigate = useNavigate();
  const crearTorneoMutation = useCrearTorneoMutation();
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);

  const form = useForm({
    defaultValues: VALORES_INICIALES,
    validators: {
      onSubmit: crearTorneoSchema,
    },
    onSubmit: async ({ value }) => {
      setErrorGeneral(null);

      const esGrupos = value.formato === "grupos_eliminatorias";
      const esLiguilla = value.formato === "liguilla_eliminacion";
      const esFormatoMixto = esGrupos || esLiguilla;

      const payload: CrearTorneoDTO = {
        nombre: value.nombre.trim(),
        descripcion: value.descripcion?.trim() || null,
        formato: value.formato,
        sistemaPuntuacion: value.sistemaPuntuacion,
        cantidadParticipantes: Number(value.cantidadParticipantes),
        fechaInicio: value.fechaInicio?.trim() ? value.fechaInicio : null,
        lineaDeCorte: esFormatoMixto ? Number(value.lineaDeCorte) : null,
        idaYVuelta: esFormatoMixto ? Boolean(value.idaYVuelta) : false,
        cantidadGrupos: esGrupos ? Number(value.cantidadGrupos) : null,
      };

      try {
        const nuevoTorneo = await crearTorneoMutation.mutateAsync(payload);
        navigate(`/torneos/${nuevoTorneo.id}/editar`);
      } catch (err) {
        const msgCampoNoMapeado = mapBackendFieldErrors(err, form);
        setErrorGeneral(
          msgCampoNoMapeado ??
            getErrorMessage(
              err,
              "Ocurrió un error inesperado al crear el torneo.",
            ),
        );
      }
    },
  });

  // Suscripción reactiva a los valores actuales del formulario
  const values = useSelector(form.store, (state) => state.values);

  const formato = values.formato;
  const cantidadGrupos = values.cantidadGrupos ?? 0;
  const participantesPorGrupo = values.participantesPorGrupo ?? 0;
  const lineaDeCorte = values.lineaDeCorte ?? 0;
  const cantidadParticipantes = values.cantidadParticipantes ?? 0;
  const idaYVuelta = Boolean(values.idaYVuelta);

  const esGruposEliminatorias = formato === "grupos_eliminatorias";
  const esLiguilla = formato === "liguilla_eliminacion";
  const esEliminacionPura =
    formato === "eliminacion_simple" || formato === "eliminacion_doble";

  // Sincroniza campos dependientes cuando cambia el formato
  const handleFormatoChange = (nuevoFormato: FormatoTorneo) => {
    form.setFieldValue("formato", nuevoFormato);
    form.setFieldValue("idaYVuelta", false);

    if (
      nuevoFormato === "eliminacion_simple" ||
      nuevoFormato === "eliminacion_doble"
    ) {
      form.setFieldValue("sistemaPuntuacion", "ganada_perdida");
    }

    if (nuevoFormato === "grupos_eliminatorias") {
      const grupos = values.cantidadGrupos ?? 2;
      const porGrupo = values.participantesPorGrupo ?? 4;
      form.setFieldValue("cantidadGrupos", grupos);
      form.setFieldValue("participantesPorGrupo", porGrupo);
      form.setFieldValue("cantidadParticipantes", grupos * porGrupo);
      form.setFieldValue("lineaDeCorte", 2);
    } else if (nuevoFormato === "liguilla_eliminacion") {
      form.setFieldValue("cantidadGrupos", null);
      const total = Math.max(4, values.cantidadParticipantes || 8);
      form.setFieldValue("cantidadParticipantes", total);
      form.setFieldValue("lineaDeCorte", Math.min(4, total));
    } else {
      form.setFieldValue("cantidadGrupos", null);
      form.setFieldValue("lineaDeCorte", null);
    }
  };

  // Actualiza cantidadGrupos y recalcula el total de participantes
  const handleGruposChange = (grupos: number | null) => {
    form.setFieldValue("cantidadGrupos", grupos);
    if (grupos && participantesPorGrupo >= 2) {
      form.setFieldValue(
        "cantidadParticipantes",
        grupos * participantesPorGrupo,
      );
    }
  };

  // Actualiza participantesPorGrupo, recalcula el total y ajusta lineaDeCorte si quedó mayor
  const handlePorGrupoChange = (porGrupo: number | null) => {
    form.setFieldValue("participantesPorGrupo", porGrupo);
    if (cantidadGrupos > 0 && porGrupo && porGrupo >= 2) {
      form.setFieldValue("cantidadParticipantes", cantidadGrupos * porGrupo);
      if (lineaDeCorte > porGrupo) {
        form.setFieldValue("lineaDeCorte", porGrupo);
      }
    }
  };

  // Actualiza cantidadParticipantes y recorta lineaDeCorte en liguilla si excede el total
  const handleParticipantesChange = (total: number) => {
    form.setFieldValue("cantidadParticipantes", total);
    if (esLiguilla && total >= 2 && lineaDeCorte > total) {
      form.setFieldValue("lineaDeCorte", total);
    }
  };

  const handleSistemaPuntuacionChange = (sistema: SistemaPuntuacion) => {
    form.setFieldValue("sistemaPuntuacion", sistema);
  };

  // Cálculos reactivos para el panel informativo "Dinámica del Torneo"
  const resumen = useMemo(() => {
    const totalClasificados = esGruposEliminatorias
      ? cantidadGrupos * lineaDeCorte
      : esLiguilla
        ? lineaDeCorte
        : cantidadParticipantes;

    const infoLlave =
      esGruposEliminatorias || esLiguilla || esEliminacionPura
        ? calcularLlaveAsimetrica(totalClasificados)
        : null;

    const tieneByesGrupos =
      esGruposEliminatorias &&
      participantesPorGrupo % 2 !== 0 &&
      participantesPorGrupo > 0;

    const tieneByesEliminacionPura =
      esEliminacionPura &&
      cantidadParticipantes > 0 &&
      !esPotenciaDeDos(cantidadParticipantes);

    return {
      totalParticipantes: cantidadParticipantes,
      totalClasificados,
      infoLlave,
      tieneByesGrupos,
      tieneByesEliminacionPura,
    };
  }, [
    esGruposEliminatorias,
    esLiguilla,
    esEliminacionPura,
    cantidadGrupos,
    lineaDeCorte,
    participantesPorGrupo,
    cantidadParticipantes,
  ]);

  const volverAMisTorneos = () => {
    navigate("/torneos");
  };

  return {
    form,
    isSubmitting: crearTorneoMutation.isPending,
    esGruposEliminatorias,
    esLiguilla,
    formato,
    cantidadGrupos,
    participantesPorGrupo,
    lineaDeCorte,
    idaYVuelta,
    resumen,
    errorGeneral,
    handleFormatoChange,
    handleGruposChange,
    handlePorGrupoChange,
    handleParticipantesChange,
    handleSistemaPuntuacionChange,
    volverAMisTorneos,
  };
};
