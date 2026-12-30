const API_URL = "http://localhost:3000/lokasi";

export async function getLokasiList() {
  const res = await fetch(API_URL);
  if (!res.ok) throw new Error("Gagal mengambil data lokasi.");
  return res.json();
}

export async function createLokasi(payload) {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Gagal menambah lokasi.");
  return data;
}

export async function updateLokasi(id, payload) {
  const res = await fetch(`${API_URL}/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Gagal mengubah lokasi.");
  return data;
}

export async function deleteLokasi(id) {
  const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Gagal menghapus lokasi.");
  return data;
}
