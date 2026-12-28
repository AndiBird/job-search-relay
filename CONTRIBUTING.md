# Cómo colaborar

**[Read in English](CONTRIBUTING.en.md)** · Español

Puedes proponer problemas de uso, pruebas con datos ficticios, traducciones y mejoras de accesibilidad. Abre una incidencia con el resultado esperado, el resultado obtenido y un ejemplo mínimo. Si afecta la privacidad, sigue [SECURITY.md](SECURITY.md).

Las contribuciones de código o contenido se aceptan bajo la licencia Apache 2.0. El mantenimiento no debe incorporar material de terceros sin permiso suficiente. No compartas contribuciones de tu empleador sin autorización.

1. Trabaja en una copia limpia con datos inventados. Usa dominios `.example`.
2. Añade una prueba que reproduzca el caso. Actualiza las instrucciones afectadas, la descripción en ambos idiomas y [CHANGELOG.md](CHANGELOG.md).
3. Si cambia la demo, modifica el código en `src/` o `examples/` y ejecuta `node src/build.mjs`. Comprueba `node --test`.
4. Identifica tus cambios y su fecha. Conserva [LICENSE](LICENSE) y [NOTICE](NOTICE). No introduzcas nombres, rutas privadas, credenciales, archivos personales, dependencias de seguimiento ni permisos automáticos.

Los cambios de permisos o formatos deben documentar cómo se revisan y qué sucede con registros anteriores. Una solicitud de cambios se rige por la licencia Apache 2.0.
