/**
 * Ferrogranos - Sistema de Gestión de Salida de Camiones de Granos
 * Aplicación web completa para la gestión de cargas, camiones y logística
 * 
 * @author Desarrollador Frontend
 * @version 1.0.0
 * @license MIT
 */

// ===== CONSTANTES Y CONFIGURACIÓN =====
const STORAGE_KEYS = { 
  loads: 'fg_loads', 
  trucks: 'fg_trucks' 
};

// ===== FUNCIONES DE ALMACENAMIENTO LOCAL =====

/**
 * Lee las cargas desde localStorage
 * @returns {Array} Lista de cargas
 */
function readLoads() { 
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.loads) || '[]'); 
}

/**
 * Escribe las cargas en localStorage
 * @param {Array} list - Lista de cargas a guardar
 */
function writeLoads(list) { 
  localStorage.setItem(STORAGE_KEYS.loads, JSON.stringify(list)); 
}

/**
 * Lee los camiones desde localStorage
 * @returns {Array} Lista de camiones
 */
function readTrucks() { 
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.trucks) || '[]'); 
}

/**
 * Escribe los camiones en localStorage
 * @param {Array} list - Lista de camiones a guardar
 */
function writeTrucks(list) { 
  localStorage.setItem(STORAGE_KEYS.trucks, JSON.stringify(list)); 
}

/**
 * Genera un ID único para elementos
 * @param {string} prefix - Prefijo del ID
 * @returns {string} ID único generado
 */
function uid(prefix) { 
  return prefix + '_' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4); 
}

// ===== GESTIÓN DE ESTADO =====

/**
 * Obtiene el estado actual de la aplicación
 * @returns {Object} Estado con cargas y camiones
 */
function getState() {
  const loads = readLoads();
  const trucks = readTrucks();
  return { loads, trucks };
}

// ===== INICIALIZACIÓN DE DATOS =====

/**
 * Inicializa camiones de ejemplo si no existen
 */
function seedTrucksIfEmpty() {
  const existing = readTrucks();
  if (existing.length === 0) {
    const seed = [
      { id: uid('trk'), plate: 'ABC123', capacityKg: 32000, status: 'disponible' },
      { id: uid('trk'), plate: 'DEF456', capacityKg: 28000, status: 'disponible' },
      { id: uid('trk'), plate: 'GHI789', capacityKg: 30000, status: 'mantenimiento' }
    ];
    writeTrucks(seed);
  }
}

// ===== FUNCIONES DE INTERFAZ =====

/**
 * Cambia la sección activa en la navegación
 * @param {string} id - ID de la sección a activar
 */
function setActiveSection(id) {
  document.querySelectorAll('.section').forEach(s => s.classList.add('hidden'));
  document.getElementById(id)?.classList.remove('hidden');
  document.querySelectorAll('.tab').forEach(b => {
    if (b.dataset.target === id) b.classList.add('active'); 
    else b.classList.remove('active');
  });
}

// ===== FUNCIONES DE FORMATEO =====

/**
 * Formatea un número como peso en kilogramos
 * @param {number} n - Número a formatear
 * @returns {string} Peso formateado
 */
function formatKg(n) { 
  return Number(n || 0).toLocaleString('es-AR', { maximumFractionDigits: 2 }); 
}

/**
 * Formatea una fecha/hora
 * @param {string|Date} dt - Fecha a formatear
 * @returns {string} Fecha formateada
 */
function formatDateTime(dt) {
  if (!dt) return '-';
  try { 
    return new Date(dt).toLocaleString('es-AR'); 
  } catch { 
    return '-'; 
  }
}

// ===== CÁLCULO DE KPIs =====

/**
 * Calcula los KPIs basados en las cargas
 * @param {Array} loads - Lista de cargas
 * @returns {Object} KPIs calculados
 */
function computeKPIs(loads) {
  const kpi = { pendiente: 0, en_transito: 0, entregado: 0, totalNeto: 0 };
  for (const l of loads) {
    kpi.totalNeto += Number(l.netWeightKg || 0);
    if (l.status === 'pendiente') kpi.pendiente++;
    else if (l.status === 'en_transito') kpi.en_transito++;
    else if (l.status === 'entregado') kpi.entregado++;
  }
  return kpi;
}

// ===== FUNCIONES DE RENDERIZADO =====

/**
 * Renderiza los KPIs en la interfaz
 */
function renderKPIs() {
  const { loads } = getState();
  const k = computeKPIs(loads);
  
  // KPIs del registro
  document.getElementById('kpiPendientes').textContent = k.pendiente;
  document.getElementById('kpiTransito').textContent = k.en_transito;
  document.getElementById('kpiEntregadas').textContent = k.entregado;

  // KPIs del dashboard
  document.getElementById('dPendientes').textContent = k.pendiente;
  document.getElementById('dTransito').textContent = k.en_transito;
  document.getElementById('dEntregadas').textContent = k.entregado;
  document.getElementById('dTotalNeto').textContent = formatKg(k.totalNeto);
}

/**
 * Renderiza la tabla de planificación
 */
function renderPlan() {
  const { loads, trucks } = getState();
  const tbody = document.getElementById('tbodyPlan');
  tbody.innerHTML = '';

  const loadsSorted = [...loads].sort((a,b) => (b.createdAt || 0) - (a.createdAt || 0));
  
  for (const load of loadsSorted) {
    const tr = document.createElement('tr');
    const truckOptions = trucks
      .filter(t => t.status === 'disponible' || t.id === load.assignedTruckId)
      .map(t => `<option value="${t.id}" ${t.id === load.assignedTruckId ? 'selected' : ''}>${t.plate} · ${formatKg(t.capacityKg)} kg${t.status !== 'disponible' ? ' (no disponible)' : ''}</option>`)
      .join('');

    const statusBadge = load.status === 'pendiente' ? '<span class="badge pending">Pendiente</span>' :
      load.status === 'en_transito' ? '<span class="badge transit">En tránsito</span>' :
      '<span class="badge delivered">Entregado</span>';

    tr.innerHTML = `
      <td>${escapeHtml(load.client)}</td>
      <td>${escapeHtml(load.grainType)}</td>
      <td>${escapeHtml(load.lot)}</td>
      <td>${formatKg(load.netWeightKg)}</td>
      <td>
        <select data-role="truck" ${load.status === 'entregado' ? 'disabled' : ''}>
          <option value="">${load.assignedTruckId ? 'Quitar asignación' : 'Seleccionar…'}</option>
          ${truckOptions}
        </select>
      </td>
      <td><input type="text" data-role="driver" placeholder="Nombre" value="${escapeAttr(load.driverName || '')}" ${load.status === 'entregado' ? 'disabled' : ''} /></td>
      <td><input type="datetime-local" data-role="dt" value="${load.departureAt ? toDatetimeLocal(load.departureAt) : ''}" ${load.status === 'entregado' ? 'disabled' : ''} /></td>
      <td>${statusBadge}</td>
      <td class="actions">
        <button class="btn blue" data-action="guardar" ${load.status === 'entregado' ? 'disabled' : ''}>Guardar</button>
        <button class="btn warn" data-action="transito" ${load.status !== 'pendiente' ? 'disabled' : ''}>En tránsito</button>
        <button class="btn primary" data-action="entregar" ${load.status === 'entregado' ? 'disabled' : ''}>Entregar</button>
      </td>
    `;

    // Eventos de la fila
    tr.querySelector('[data-action="guardar"]').addEventListener('click', () => {
      const sel = tr.querySelector('[data-role="truck"]');
      const driver = tr.querySelector('[data-role="driver"]').value.trim();
      const dtv = tr.querySelector('[data-role="dt"]').value;
      const newTruckId = sel.value || null;
      saveAssignment(load.id, newTruckId, driver, dtv);
    });
    
    tr.querySelector('[data-action="transito"]').addEventListener('click', () => {
      if (!load.assignedTruckId) { 
        alert('Asigne un camión antes de marcar En tránsito.'); 
        return; 
      }
      if (!load.driverName) { 
        alert('Ingrese el nombre del conductor antes de marcar En tránsito.'); 
        return; 
      }
      updateStatus(load.id, 'en_transito');
    });
    
    tr.querySelector('[data-action="entregar"]').addEventListener('click', () => {
      updateStatus(load.id, 'entregado');
    });

    tbody.appendChild(tr);
  }
}

/**
 * Renderiza la tabla de camiones
 */
function renderTrucks() {
  const { trucks } = getState();
  const tbody = document.getElementById('tbodyTrucks');
  tbody.innerHTML = '';
  
  const sorted = [...trucks].sort((a,b) => a.plate.localeCompare(b.plate));
  
  for (const t of sorted) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${escapeHtml(t.plate)}</td>
      <td>${formatKg(t.capacityKg)}</td>
      <td>
        <select data-role="estado">
          <option value="disponible" ${t.status==='disponible'?'selected':''}>Disponible</option>
          <option value="en_uso" ${t.status==='en_uso'?'selected':''}>En uso</option>
          <option value="mantenimiento" ${t.status==='mantenimiento'?'selected':''}>Mantenimiento</option>
        </select>
      </td>
      <td class="actions">
        <button class="btn danger" data-action="eliminar">Eliminar</button>
      </td>
    `;
    
    const estadoSelect = tr.querySelector('[data-role="estado"]');
    estadoSelect.addEventListener('change', (e) => {
      const newVal = e.target.value;
      const loads = readLoads();
      const hasActiveLoads = loads.some(l => l.assignedTruckId === t.id && l.status !== 'entregado');
      
      // Validaciones de estado
      if (newVal === 'mantenimiento' && hasActiveLoads) {
        alert('No se puede pasar a Mantenimiento: el camión tiene cargas activas.');
        estadoSelect.value = t.status;
        return;
      }
      if (newVal === 'en_uso' && !hasActiveLoads) {
        alert('No se puede marcar En uso: el camión no tiene cargas activas.');
        estadoSelect.value = t.status;
        return;
      }
      if (newVal === 'disponible' && hasActiveLoads) {
        alert('No se puede marcar Disponible: el camión está asignado a cargas activas.');
        estadoSelect.value = t.status;
        return;
      }
      
      setTruckStatus(t.id, newVal);
    });
    
    tr.querySelector('[data-action="eliminar"]').addEventListener('click', () => {
      if (!confirm('¿Eliminar camión ' + t.plate + '?')) return;
      deleteTruck(t.id);
    });
    
    tbody.appendChild(tr);
  }
}

/**
 * Pobla los filtros del dashboard
 */
function populateFilters() {
  const { loads } = getState();
  const clients = Array.from(new Set(loads.map(l => l.client))).sort();
  const grains = Array.from(new Set(loads.map(l => l.grainType))).sort();
  
  const fCliente = document.getElementById('fCliente');
  const fGrano = document.getElementById('fGrano');
  
  fCliente.innerHTML = '<option value="">Todos los clientes</option>' + clients.map(c => `<option>${escapeHtml(c)}</option>`).join('');
  fGrano.innerHTML = '<option value="">Todos los granos</option>' + grains.map(g => `<option>${escapeHtml(g)}</option>`).join('');
}

/**
 * Obtiene los filtros aplicados del dashboard
 * @returns {Object} Filtros actuales
 */
function getDashboardFilters() {
  return {
    cliente: document.getElementById('fCliente').value,
    grano: document.getElementById('fGrano').value,
    desde: document.getElementById('fDesde').value,
    hasta: document.getElementById('fHasta').value,
    estado: document.getElementById('fEstado').value
  };
}

/**
 * Obtiene las cargas filtradas para el dashboard
 * @returns {Array} Cargas filtradas
 */
function getFilteredLoadsForDashboard() {
  const { loads } = getState();
  const f = getDashboardFilters();
  let filtered = [...loads];
  
  if (f.cliente) filtered = filtered.filter(l => l.client === f.cliente);
  if (f.grano) filtered = filtered.filter(l => l.grainType === f.grano);
  if (f.estado) filtered = filtered.filter(l => l.status === f.estado);
  
  if (f.desde) {
    const d0 = new Date(f.desde + 'T00:00:00');
    filtered = filtered.filter(l => new Date(l.createdAt || l.departureAt || 0) >= d0);
  }
  
  if (f.hasta) {
    const d1 = new Date(f.hasta + 'T23:59:59');
    filtered = filtered.filter(l => new Date(l.createdAt || l.departureAt || 0) <= d1);
  }
  
  filtered.sort((a,b) => (b.createdAt || 0) - (a.createdAt || 0));
  return filtered;
}

/**
 * Renderiza el dashboard completo
 */
function renderDashboard() {
  renderKPIs();
  populateFilters();
  
  const { trucks } = getState();
  const tbody = document.getElementById('tbodyDash');
  const filtered = getFilteredLoadsForDashboard();

  tbody.innerHTML = '';
  
  for (const l of filtered) {
    const tr = document.createElement('tr');
    const truck = trucks.find(t => t.id === l.assignedTruckId);
    const statusBadge = l.status === 'pendiente' ? '<span class="badge pending">Pendiente</span>' :
      l.status === 'en_transito' ? '<span class="badge transit">En tránsito</span>' :
      '<span class="badge delivered">Entregado</span>';
      
    tr.innerHTML = `
      <td>${formatDateTime(l.departureAt || l.createdAt)}</td>
      <td>${escapeHtml(l.client)}</td>
      <td>${escapeHtml(l.grainType)}</td>
      <td>${escapeHtml(l.lot)}</td>
      <td>${formatKg(l.netWeightKg)}</td>
      <td>${truck ? escapeHtml(truck.plate) : '-'}</td>
      <td>${l.driverName ? escapeHtml(l.driverName) : '-'}</td>
      <td>${statusBadge}</td>
      <td class="actions">
        <button class="btn warn" data-action="transito" ${l.status !== 'pendiente' ? 'disabled' : ''}>En tránsito</button>
        <button class="btn primary" data-action="entregar" ${l.status === 'entregado' ? 'disabled' : ''}>Entregar</button>
      </td>
    `;
    
    tr.querySelector('[data-action="transito"]').addEventListener('click', () => {
      if (!l.assignedTruckId) { 
        alert('Asigne un camión antes de marcar En tránsito.'); 
        return; 
      }
      if (!l.driverName) { 
        alert('Ingrese el nombre del conductor antes de marcar En tránsito.'); 
        return; 
      }
      updateStatus(l.id, 'en_transito');
    });
    
    tr.querySelector('[data-action="entregar"]').addEventListener('click', () => updateStatus(l.id, 'entregado'));
    tbody.appendChild(tr);
  }
}

// ===== FUNCIONES DE ACCIÓN =====

/**
 * Guarda la asignación de camión a una carga
 * @param {string} loadId - ID de la carga
 * @param {string|null} truckIdOrNull - ID del camión o null
 * @param {string} driverName - Nombre del conductor
 * @param {string} departureLocalValue - Fecha/hora de salida
 */
function saveAssignment(loadId, truckIdOrNull, driverName, departureLocalValue) {
  const loads = readLoads();
  const trucks = readTrucks();
  const li = loads.findIndex(l => l.id === loadId);
  
  if (li === -1) return;
  
  const prevTruckId = loads[li].assignedTruckId || null;
  
  if (truckIdOrNull && truckIdOrNull !== prevTruckId) {
    const t = trucks.find(t => t.id === truckIdOrNull);
    if (!t) { 
      alert('Camión no encontrado.'); 
      return; 
    }
    if (t.status !== 'disponible') { 
      alert('No se puede asignar este camión: no está disponible.'); 
      return; 
    }
  }
  
  loads[li].assignedTruckId = truckIdOrNull;
  loads[li].driverName = driverName || '';
  loads[li].departureAt = departureLocalValue ? new Date(departureLocalValue).toISOString() : null;

  // Actualizar estado de camiones
  if (prevTruckId && prevTruckId !== truckIdOrNull) {
    const stillUsed = loads.some(l => l.assignedTruckId === prevTruckId && l.status !== 'entregado');
    if (!stillUsed) {
      const t = trucks.find(t => t.id === prevTruckId);
      if (t) t.status = 'disponible';
    }
  }
  
  if (truckIdOrNull) {
    const t = trucks.find(t => t.id === truckIdOrNull);
    if (t && loads[li].status !== 'entregado') t.status = 'en_uso';
  }
  
  writeLoads(loads); 
  writeTrucks(trucks);
  renderAll();
}

/**
 * Actualiza el estado de una carga
 * @param {string} loadId - ID de la carga
 * @param {string} newStatus - Nuevo estado
 */
function updateStatus(loadId, newStatus) {
  const loads = readLoads();
  const trucks = readTrucks();
  const l = loads.find(x => x.id === loadId);
  
  if (!l) return;
  
  if (newStatus === 'en_transito') {
    if (!l.assignedTruckId) { 
      alert('Debe asignar un camión.'); 
      return; 
    }
    const t = trucks.find(t => t.id === l.assignedTruckId);
    if (t) t.status = 'en_uso';
  }
  
  if (newStatus === 'entregado') {
    if (l.assignedTruckId) {
      const t = trucks.find(t => t.id === l.assignedTruckId);
      if (t) t.status = 'disponible';
    }
  }
  
  l.status = newStatus;
  if (!l.departureAt && (newStatus === 'en_transito' || newStatus === 'entregado')) {
    l.departureAt = new Date().toISOString();
  }
  
  writeLoads(loads); 
  writeTrucks(trucks);
  renderAll();
}

/**
 * Cambia el estado de un camión
 * @param {string} truckId - ID del camión
 * @param {string} status - Nuevo estado
 */
function setTruckStatus(truckId, status) {
  const trucks = readTrucks();
  const t = trucks.find(t => t.id === truckId);
  if (!t) return;
  
  t.status = status;
  writeTrucks(trucks);
  renderAll();
}

/**
 * Elimina un camión
 * @param {string} truckId - ID del camión a eliminar
 */
function deleteTruck(truckId) {
  const loads = readLoads();
  if (loads.some(l => l.assignedTruckId === truckId && l.status !== 'entregado')) {
    alert('No se puede eliminar: el camión está asignado a cargas activas.');
    return;
  }
  
  const trucks = readTrucks().filter(t => t.id !== truckId);
  writeTrucks(trucks);
  
  // Desasignar cargas entregadas para limpieza
  for (const l of loads) if (l.assignedTruckId === truckId) l.assignedTruckId = null;
  writeLoads(loads);
  renderAll();
}

// ===== CONFIGURACIÓN DE EVENTOS =====

/**
 * Configura la navegación por pestañas
 */
function wireNav() {
  document.querySelectorAll('.tab').forEach(btn => {
    btn.addEventListener('click', () => {
      setActiveSection(btn.dataset.target);
      renderAll();
    });
  });
}

/**
 * Configura los formularios y eventos
 */
function wireForms() {
  // Formulario de cargas
  document.getElementById('formCarga').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const grainType = document.getElementById('tipoGrano').value.trim();
    const lot = document.getElementById('lote').value.trim();
    const gross = parseFloat(document.getElementById('pesoBruto').value);
    const tare = parseFloat(document.getElementById('tara').value);
    const client = document.getElementById('cliente').value.trim();
    
    if (!grainType || !lot || !client || isNaN(gross) || isNaN(tare) || gross <= 0 || tare < 0) {
      alert('Complete todos los campos. Pesos deben ser numéricos y positivos.');
      return;
    }
    
    if (gross <= tare) { 
      alert('El peso bruto debe ser mayor a la tara.'); 
      return; 
    }
    
    const net = gross - tare;
    const newLoad = {
      id: uid('ld'), 
      grainType, 
      lot, 
      grossWeightKg: gross, 
      tareWeightKg: tare, 
      netWeightKg: net,
      client, 
      assignedTruckId: null, 
      driverName: '', 
      departureAt: null, 
      status: 'pendiente', 
      createdAt: Date.now()
    };
    
    const loads = readLoads(); 
    loads.push(newLoad); 
    writeLoads(loads);
    (e.target).reset();
    renderAll(); 
    setActiveSection('planificacion');
  });

  // Formulario de camiones
  document.getElementById('formCamion').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const plate = document.getElementById('placa').value.trim().toUpperCase();
    const capacity = parseFloat(document.getElementById('capacidad').value);
    const status = document.getElementById('estadoCamion').value;
    
    if (!plate || isNaN(capacity) || capacity <= 0) { 
      alert('Complete placa y capacidad válida.'); 
      return; 
    }
    
    const trucks = readTrucks();
    if (trucks.some(t => t.plate === plate)) { 
      alert('Ya existe un camión con esa placa.'); 
      return; 
    }
    
    trucks.push({ id: uid('trk'), plate, capacityKg: capacity, status });
    writeTrucks(trucks); 
    (e.target).reset(); 
    renderAll();
  });

  // Filtros del dashboard
  document.getElementById('formFiltros').addEventListener('change', renderDashboard);
  
  document.getElementById('btnLimpiarFiltros').addEventListener('click', () => {
    document.getElementById('fCliente').value = '';
    document.getElementById('fGrano').value = '';
    document.getElementById('fDesde').value = '';
    document.getElementById('fHasta').value = '';
    document.getElementById('fEstado').value = '';
    renderDashboard();
  });
  
  document.getElementById('btnExportarCSV').addEventListener('click', exportDashboardCSV);
}

// ===== FUNCIONES UTILITARIAS =====

/**
 * Escapa HTML para prevenir XSS
 * @param {string} str - String a escapar
 * @returns {string} String escapado
 */
function escapeHtml(str) {
  return String(str || '').replace(/[&<>"]/g, s => ({
    '&':'&amp;',
    '<':'&lt;',
    '>':'&gt;',
    '"':'&quot;'
  }[s]));
}

/**
 * Escapa atributos HTML
 * @param {string} str - String a escapar
 * @returns {string} String escapado
 */
function escapeAttr(str) { 
  return escapeHtml(str).replace(/"/g, '&quot;'); 
}

/**
 * Convierte ISO string a formato datetime-local
 * @param {string} iso - String ISO
 * @returns {string} Formato datetime-local
 */
function toDatetimeLocal(iso) {
  try {
    const d = new Date(iso);
    const pad = n => String(n).padStart(2,'0');
    return d.getFullYear() + '-' + pad(d.getMonth()+1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  } catch { 
    return ''; 
  }
}

/**
 * Renderiza toda la interfaz
 */
function renderAll() {
  renderKPIs();
  renderPlan();
  renderTrucks();
  renderDashboard();
}

// ===== EXPORTACIÓN =====

/**
 * Exporta los datos del dashboard a CSV
 */
function exportDashboardCSV() {
  const { trucks } = getState();
  const filtered = getFilteredLoadsForDashboard();
  
  const header = ['Fecha','Cliente','Grano','Lote','Neto (kg)','Camión','Conductor','Estado'];
  const rows = filtered.map(l => {
    const truck = trucks.find(t => t.id === l.assignedTruckId);
    return [
      formatDateTime(l.departureAt || l.createdAt),
      l.client,
      l.grainType,
      l.lot,
      String(l.netWeightKg),
      truck ? truck.plate : '',
      l.driverName || '',
      l.status
    ];
  });
  
  const csv = [header, ...rows]
    .map(r => r.map(v => '"' + String(v).replace(/"/g,'""') + '"').join(','))
    .join('\n');
  
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const dt = new Date();
  a.download = 'dashboard_' + dt.toISOString().slice(0,10) + '.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ===== INICIALIZACIÓN =====

/**
 * Función de inicialización principal
 */
(function init() {
  seedTrucksIfEmpty();
  wireNav();
  wireForms();
  renderAll();
})();
