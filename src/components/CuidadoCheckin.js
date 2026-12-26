import { useTrato } from '../useTrato';
import { Boton, Tarjeta, Texto } from './ui';
import { cuidadoDisponible } from '../cuidado-disponible';

// Misma respuesta para el cierre durable y la consulta del registro guardado.
export default function CuidadoCheckin({ registro, onAbrirCuidado }) {
  const t = useTrato();
  const respuesta = cuidadoDisponible(registro.emocion, registro.necesidad, registro.intensidad);
  if (!respuesta) return null;
  return <>
    <Texto suave>Contenido en revisión clínica</Texto>
    <Tarjeta tono="cielo"><Texto>{t(respuesta.validacion)}</Texto></Tarjeta>
    {respuesta.accion ? <Tarjeta><Texto>{t(respuesta.accion)}</Texto></Tarjeta> : null}
    {onAbrirCuidado ? respuesta.recursos.map((recurso) => <Boton key={recurso.href} titulo={recurso.titulo} variante="suave" style={{ marginBottom: 16 }} onPress={() => onAbrirCuidado(recurso.href)} />) : null}
    {respuesta.apoyo && onAbrirCuidado ? <Tarjeta>
      <Texto style={{ marginBottom: 12 }}>{respuesta.apoyo.texto}</Texto>
      <Boton titulo={respuesta.apoyo.titulo} variante="apoyo" onPress={() => onAbrirCuidado(respuesta.apoyo.href)} />
    </Tarjeta> : null}
  </>;
}
