import { useEffect, useState } from 'react';

const API = (import.meta.env.VITE_API_URL || 'http://localhost:8001/api/').replace(/\/?$/, '/');

// Busca el token guardado al iniciar sesión (ajusta aquí si usas otro nombre)
function getToken() {
  const sesion = JSON.parse(localStorage.getItem('sesion') || '{}');
  return sesion.token || null;
}

async function api(path, options = {}) {
  const res = await fetch(API + path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: `Bearer ${getToken()}`,
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data.errors ? Object.values(data.errors).flat().join(' ') : data.message || 'Error';
    throw new Error(msg);
  }
  return data;
}

const vacio = { nombre: '', bando: 'autobot' };

export default function PersonajesCrud() {
  const [lista, setLista] = useState([]);
  const [form, setForm] = useState(vacio);
  const [editandoId, setEditandoId] = useState(null);
  const [error, setError] = useState('');

  const cargar = () =>
    api('personajes').then(setLista).catch((e) => setError(e.message));

  useEffect(() => { cargar(); }, []);

  const guardar = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editandoId) {
        await api(`personajes/${editandoId}`, { method: 'PUT', body: JSON.stringify(form) });
      } else {
        await api('personajes', { method: 'POST', body: JSON.stringify(form) });
      }
      setForm(vacio);
      setEditandoId(null);
      cargar();
    } catch (err) {
      setError(err.message);
    }
  };

  const editar = (p) => {
    setEditandoId(p.id);
    setForm({ nombre: p.nombre, bando: p.bando });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const eliminar = async (p) => {
    if (!window.confirm(`¿Eliminar a ${p.nombre}?`)) return;
    try {
      await api(`personajes/${p.id}`, { method: 'DELETE' });
      cargar();
    } catch (err) {
      setError(err.message);
    }
  };

  const cancelar = () => { setEditandoId(null); setForm(vacio); setError(''); };

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: 16 }}>
      <form onSubmit={guardar} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        <input
          required
          placeholder="Nombre (ej. Grimlock)"
          value={form.nombre}
          onChange={(e) => setForm({ ...form, nombre: e.target.value })}
        />
        <select value={form.bando} onChange={(e) => setForm({ ...form, bando: e.target.value })}>
          <option value="autobot">Autobot</option>
          <option value="decepticon">Decepticon</option>
        </select>
        <button type="submit">{editandoId ? 'Guardar cambios' : 'Crear'}</button>
        {editandoId && <button type="button" onClick={cancelar}>Cancelar</button>}
      </form>

      {error && <p style={{ color: 'crimson' }}>{error}</p>}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>
        {lista.map((p) => (
          <div key={p.id} style={{ border: '1px solid #ccc', borderRadius: 8, overflow: 'hidden' }}>
            <img
              src={p.imagen}
              alt={p.nombre}
              onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/img/placeholder.svg'; }}
              style={{ width: '100%', height: 200, objectFit: 'cover', display: 'block' }}
            />
            <div style={{ padding: 8 }}>
              <strong>{p.nombre}</strong>
              <div style={{ fontSize: 12, opacity: 0.7 }}>{p.bando}</div>
              <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                <button onClick={() => editar(p)}>Editar</button>
                <button onClick={() => eliminar(p)}>Eliminar</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
