# 🌾 Ferrogranos - Sistema de Gestión de Salida de Camiones de Granos

**Ferrogranos** es una aplicación web completa para la gestión integral de cargas, camiones y logística en el sector agroindustrial. Permite controlar todo el ciclo de vida de las cargas de granos desde su registro hasta la entrega final.

## 🚀 Características Principales

### 📋 Gestión de Cargas
- **Registro completo**: Tipo de grano, lote, peso bruto, tara y peso neto
- **Cálculo automático**: El peso neto se calcula automáticamente (Bruto - Tara)
- **Seguimiento de estado**: Pendiente → En tránsito → Entregado
- **Asignación de camiones**: Vinculación de cargas con vehículos disponibles

### 🚛 Control de Camiones
- **Registro de flota**: Placa, capacidad y estado operativo
- **Estados dinámicos**: Disponible, En uso, Mantenimiento
- **Validaciones inteligentes**: Prevención de conflictos en asignaciones
- **Gestión de capacidad**: Control de pesos máximos por vehículo

### 📊 Dashboard y Reportes
- **KPIs en tiempo real**: Contadores de cargas por estado
- **Filtros avanzados**: Por cliente, grano, fecha y estado
- **Exportación a CSV**: Generación de reportes para análisis externo
- **Vista consolidada**: Resumen completo de operaciones

### 🎯 Planificación de Salidas
- **Asignación de conductores**: Registro de responsables de transporte
- **Programación de salidas**: Fechas y horarios de despacho
- **Control de flujo**: Seguimiento del estado de cada carga
- **Gestión de recursos**: Optimización del uso de camiones

## 🛠️ Tecnologías Utilizadas

- **Frontend**: HTML5, CSS3, JavaScript ES6+
- **Almacenamiento**: LocalStorage para persistencia local
- **Diseño**: CSS Grid y Flexbox para layouts responsivos
- **UI/UX**: Diseño moderno con tema oscuro y gradientes
- **Compatibilidad**: Navegadores modernos (Chrome, Firefox, Safari, Edge)

## 📁 Estructura del Proyecto

```
Ferrogranos/
├── index.html          # Página principal con interfaz de usuario
├── app.js             # Lógica de aplicación y funcionalidades
├── styles.css         # Estilos y diseño visual
└── README.md          # Documentación del proyecto
```

## 🚀 Instalación y Uso

### Requisitos Previos
- Navegador web moderno con soporte para ES6+
- No requiere servidor web ni instalación de dependencias

### Instalación
1. **Clonar o descargar** el proyecto en tu directorio local
2. **Abrir** el archivo `index.html` en tu navegador preferido
3. **¡Listo!** La aplicación se ejecuta completamente en el navegador

### Uso Inmediato
- **Datos de ejemplo**: La aplicación incluye camiones de muestra para comenzar
- **Almacenamiento local**: Todos los datos se guardan en tu navegador
- **Sin configuración**: Funciona inmediatamente sin setup adicional

## 📖 Guía de Uso

### 1. Registro de Cargas
- Selecciona el tipo de grano (Soja, Maíz, Trigo, Girasol, Sorgo)
- Ingresa el número de lote
- Especifica peso bruto y tara
- Define el cliente destino
- El peso neto se calcula automáticamente

### 2. Planificación de Salidas
- Asigna camiones disponibles a las cargas
- Registra el nombre del conductor
- Programa fecha y hora de salida
- Cambia el estado según el progreso

### 3. Control de Camiones
- Agrega nuevos vehículos a la flota
- Gestiona estados operativos
- Monitorea capacidad y disponibilidad
- Elimina camiones obsoletos

### 4. Dashboard y Reportes
- Visualiza KPIs en tiempo real
- Aplica filtros para análisis específicos
- Exporta datos a formato CSV
- Monitorea el progreso general

## 🔧 Funcionalidades Técnicas

### Sistema de Estados
- **Pendiente**: Carga registrada, sin asignación
- **En tránsito**: Camión asignado y en ruta
- **Entregado**: Carga finalizada exitosamente

### Validaciones Inteligentes
- Prevención de asignaciones duplicadas
- Control de capacidad de camiones
- Validación de estados operativos
- Protección contra eliminación de recursos en uso

### Persistencia de Datos
- Almacenamiento local en navegador
- Datos persistentes entre sesiones
- Exportación para respaldo externo
- Estructura de datos optimizada

## 🎨 Características de Diseño

### Interfaz Moderna
- **Tema oscuro**: Reducción de fatiga visual
- **Gradientes**: Elementos visuales atractivos
- **Responsive**: Adaptable a diferentes tamaños de pantalla
- **Navegación intuitiva**: Sistema de pestañas organizado

### Experiencia de Usuario
- **Feedback visual**: Estados claros y confirmaciones
- **Acciones contextuales**: Botones habilitados/deshabilitados según estado
- **Formularios inteligentes**: Validación en tiempo real
- **Tablas interactivas**: Filtros y ordenamiento dinámico

## 📊 Estructura de Datos

### Carga (Load)
```javascript
{
  id: "ld_abc123",
  grainType: "Soja",
  lot: "LOTE-2025-001",
  grossWeightKg: 32000,
  tareWeightKg: 2000,
  netWeightKg: 30000,
  client: "Acopio La Rivera S.A.",
  assignedTruckId: "trk_xyz789",
  driverName: "Juan Pérez",
  departureAt: "2025-01-15T08:00:00Z",
  status: "en_transito",
  createdAt: 1705315200000
}
```

### Camión (Truck)
```javascript
{
  id: "trk_xyz789",
  plate: "ABC123",
  capacityKg: 32000,
  status: "en_uso"
}
```

## 🔒 Seguridad y Validaciones

### Prevención de XSS
- Escape automático de HTML en entradas de usuario
- Sanitización de datos antes de renderizado
- Validación de tipos de datos

### Integridad de Datos
- Validación de pesos y capacidades
- Prevención de estados inconsistentes
- Control de referencias entre entidades

## 🚀 Roadmap y Mejoras Futuras

### Funcionalidades Planificadas
- [ ] **Sincronización en la nube**: Base de datos remota
- [ ] **Autenticación de usuarios**: Control de acceso
- [ ] **Notificaciones**: Alertas en tiempo real
- [ ] **Móvil**: Aplicación nativa para dispositivos móviles
- [ ] **API REST**: Integración con sistemas externos

### Mejoras Técnicas
- [ ] **PWA**: Aplicación web progresiva
- [ ] **Offline**: Funcionamiento sin conexión
- [ ] **Backup automático**: Respaldo automático de datos
- [ ] **Logs de auditoría**: Registro de cambios

## 🤝 Contribución

### Cómo Contribuir
1. **Fork** del proyecto
2. **Crea** una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. **Commit** tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. **Push** a la rama (`git push origin feature/AmazingFeature`)
5. **Abre** un Pull Request

### Estándares de Código
- **JavaScript**: ES6+ con funciones arrow y destructuring
- **CSS**: Variables CSS y sistema de grid moderno
- **HTML**: Semántico y accesible
- **Comentarios**: Documentación en español

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 👨‍💻 Autor

**Desarrollador Frontend** - Sistema de Gestión Ferrogranos

## 📞 Soporte

Para consultas técnicas o reportes de bugs:
- **Issues**: Crear un issue en el repositorio
- **Documentación**: Revisar este README y comentarios en el código
- **Comunidad**: Contribuir con mejoras y sugerencias

---

**Ferrogranos** - Transformando la gestión logística del sector agroindustrial 🌾🚛✨
