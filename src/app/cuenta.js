import { View } from 'react-native';
import Cuenta from '../screens/Cuenta';
import GuardiaDatos from '../components/GuardiaDatos';
import { useEstadoApp } from '../estado-app';
import { volver } from '../navegacion';

export default function CuentaRoute() {
  const e = useEstadoApp();
  // Mientras Firebase restaura la sesión no se muestra el formulario de entrada (evita el parpadeo tras F5).
  if (!e.sesionLista) return <View style={{ flex: 1 }} />;
  return <GuardiaDatos cuenta><Cuenta usuario={e.usuario} estadoSync={e.estadoSync} conflicto={e.conflicto}
    onCerrar={volver} onSalir={e.cerrarSesion} onSincronizar={e.sincronizarAhora} onEliminar={e.eliminarCuenta}
    onVincular={e.vincular} onUsarPerfilNube={e.usarPerfilNube} /></GuardiaDatos>;
}
