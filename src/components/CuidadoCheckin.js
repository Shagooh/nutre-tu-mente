import { View } from 'react-native';
import { useTrato } from '../useTrato';
import { Boton, Subtitulo, Tarjeta, Texto } from './ui';
import { cuidadoDisponible } from '../cuidado-disponible';

// Misma respuesta para el último paso del check-in y la consulta del registro guardado.
// Con `soloAccesos` deja las ayudas a mano después de guardar, sin repetir los textos.
export default function CuidadoCheckin({ registro, onAbrirCuidado, soloAccesos = false }) {
  const t = useTrato();
  const respuesta = cuidadoDisponible(registro.emocion, registro.necesidad, registro.intensidad);
  if (!respuesta) return null;
  return <View>
    {soloAccesos ? null : <>
      <Texto suave style={{ fontSize: 14, marginBottom: 8 }}>Contenido en revisión clínica</Texto>
      <Tarjeta tono="cielo">
        <Subtitulo style={{ marginBottom: 0 }}>{t(respuesta.validacion)}</Subtitulo>
        {respuesta.accion ? <Texto style={{ marginTop: 8 }}>{t(respuesta.accion)}</Texto> : null}
      </Tarjeta>
    </>}
    {onAbrirCuidado ? respuesta.recursos.map((recurso) => <Boton key={recurso.href} titulo={recurso.titulo} variante="suave"
      style={{ marginBottom: 16 }} onPress={() => onAbrirCuidado(recurso.href)} />) : null}
    {respuesta.apoyo && onAbrirCuidado ? <View style={{ marginBottom: 20 }}>
      <Texto suave style={{ marginBottom: 8 }}>{respuesta.apoyo.texto}</Texto>
      <Boton titulo={respuesta.apoyo.titulo} variante="apoyo" onPress={() => onAbrirCuidado(respuesta.apoyo.href)} />
    </View> : null}
  </View>;
}
