import React, { useEffect, useMemo, useState } from 'react'

type Patient = {
  PatientID: number
  Name: string
  DOB?: string
  Email?: string
  Mobile?: string
  BloodGroup?: string
  ImagePath?: string
  IsActive?: boolean
}

type Doctor = {
  DoctorID: number
  Name: string
  DOB?: string
  Email?: string
  Mobile?: string
  BloodGroup?: string
  ImagePath?: string
  IsActive?: boolean
}

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, init)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const ct = res.headers.get('content-type') || ''
  return (ct.includes('application/json') ? res.json() : (res.text() as any))
}

function Section({ title, children, right }: { title: string, children: React.ReactNode, right?: React.ReactNode }) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">{title}</h2>
        {right}
      </div>
      <div className="card p-4">{children}</div>
    </section>
  )
}

function ImageThumb({ src, alt }: { src?: string, alt: string }) {
  if (!src) return <div className="w-12 h-12 rounded-lg bg-gray-200 dark:bg-gray-700" />
  return <img src={src} alt={alt} className="w-12 h-12 rounded-lg object-cover" />
}

export function App() {
  const [patients, setPatients] = useState<Patient[]>([])
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const [p, d] = await Promise.all([
        api<Patient[]>('/api/patients'),
        api<Doctor[]>('/api/doctors')
      ])
      setPatients(p)
      setDoctors(d)
    } catch (e: any) {
      setError(e?.message || 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const exportButtons = useMemo(() => (
    <div className="flex flex-wrap gap-2">
      <a className="btn btn-secondary" href="/api/export/active/patients?format=pdf" target="_blank">Patients PDF</a>
      <a className="btn btn-secondary" href="/api/export/active/patients?format=excel" target="_blank">Patients Excel</a>
      <a className="btn btn-secondary" href="/api/export/active/doctors?format=pdf" target="_blank">Doctors PDF</a>
      <a className="btn btn-secondary" href="/api/export/active/doctors?format=excel" target="_blank">Doctors Excel</a>
    </div>
  ), [])

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Hospital Management</h1>
        {exportButtons}
      </header>

      {error && <div className="card p-3 text-red-600 dark:text-red-400">{error}</div>}

      <Section title="Add Patient">
        <PatientForm onCreated={load} />
      </Section>

      <Section title="Patients">
        {loading ? <div>Loading...</div> : <PatientsTable data={patients} onChanged={load} />}
      </Section>

      <Section title="Add Doctor">
        <DoctorForm onCreated={load} />
      </Section>

      <Section title="Doctors">
        {loading ? <div>Loading...</div> : <DoctorsTable data={doctors} onChanged={load} />}
      </Section>
    </div>
  )
}

function Field({ label, children }: { label: string, children: React.ReactNode }) {
  return (
    <label className="grid gap-1">
      <span className="label">{label}</span>
      {children}
    </label>
  )
}

function PatientForm({ onCreated }: { onCreated: () => void }) {
  const onSubmit: React.FormEventHandler<HTMLFormElement> = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    await fetch('/api/patients', { method: 'POST', body: fd })
    form.reset()
    onCreated()
  }
  return (
    <form onSubmit={onSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Field label="Name"><input name="name" required className="input" placeholder="John Doe" /></Field>
      <Field label="DOB"><input name="dob" type="date" className="input" /></Field>
      <Field label="Email"><input name="email" type="email" className="input" placeholder="john@example.com" /></Field>
      <Field label="Mobile"><input name="mobile" className="input" placeholder="9999999999" /></Field>
      <Field label="Blood Group">
        <select name="bloodGroup" className="input">
          <option value="">--</option>
          {['A+','A-','B+','B-','O+','O-','AB+','AB-'].map(x => <option key={x}>{x}</option>)}
        </select>
      </Field>
      <Field label="Image"><input type="file" name="image" className="input" accept="image/*" /></Field>
      <div className="md:col-span-3"><button className="btn btn-primary">Create Patient</button></div>
    </form>
  )
}

function DoctorForm({ onCreated }: { onCreated: () => void }) {
  const onSubmit: React.FormEventHandler<HTMLFormElement> = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    await fetch('/api/doctors', { method: 'POST', body: fd })
    form.reset()
    onCreated()
  }
  return (
    <form onSubmit={onSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Field label="Name"><input name="name" required className="input" placeholder="Dr. Smith" /></Field>
      <Field label="DOB"><input name="dob" type="date" className="input" /></Field>
      <Field label="Email"><input name="email" type="email" className="input" placeholder="drsmith@example.com" /></Field>
      <Field label="Mobile"><input name="mobile" className="input" placeholder="9999999999" /></Field>
      <Field label="Blood Group">
        <select name="bloodGroup" className="input">
          <option value="">--</option>
          {['A+','A-','B+','B-','O+','O-','AB+','AB-'].map(x => <option key={x}>{x}</option>)}
        </select>
      </Field>
      <Field label="Image"><input type="file" name="image" className="input" accept="image/*" /></Field>
      <div className="md:col-span-3"><button className="btn btn-primary">Create Doctor</button></div>
    </form>
  )
}

function PatientsTable({ data, onChanged }: { data: Patient[], onChanged: () => void }) {
  const discharge = async (id: number) => {
    const doctorId = prompt('DoctorID to discharge:')
    if (!doctorId) return
    await fetch(`/api/patients/${id}/discharge`, { method: 'POST', headers: { 'Content-Type':'application/json' }, body: JSON.stringify({ doctorId: Number(doctorId) }) })
    onChanged()
  }
  const del = async (id: number) => {
    if (!confirm('Delete patient?')) return
    await fetch(`/api/patients/${id}`, { method: 'DELETE' })
    onChanged()
  }
  const review = async (id: number) => {
    const doctorId = prompt('DoctorID to add review (leave empty to cancel):')
    if (!doctorId) return
    const comment = prompt('Comment (optional):') || ''
    const res = await fetch(`/api/patients/${id}/reviews`, { method: 'POST', headers: { 'Content-Type':'application/json' }, body: JSON.stringify({ doctorId: Number(doctorId), comment }) })
    if (!res.ok) alert('Failed to add review')
    onChanged()
  }
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="text-left text-gray-600 dark:text-gray-300">
            <th className="p-2">ID</th>
            <th className="p-2">Photo</th>
            <th className="p-2">Name</th>
            <th className="p-2">DOB</th>
            <th className="p-2">Email</th>
            <th className="p-2">Mobile</th>
            <th className="p-2">Blood</th>
            <th className="p-2">Active</th>
            <th className="p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.map(r => (
            <tr key={r.PatientID} className="border-t border-gray-200 dark:border-gray-700">
              <td className="p-2">{r.PatientID}</td>
              <td className="p-2"><ImageThumb src={r.ImagePath} alt={r.Name} /></td>
              <td className="p-2">{r.Name}</td>
              <td className="p-2">{r.DOB ? new Date(r.DOB).toISOString().slice(0,10) : ''}</td>
              <td className="p-2">{r.Email}</td>
              <td className="p-2">{r.Mobile}</td>
              <td className="p-2">{r.BloodGroup}</td>
              <td className="p-2">{r.IsActive ? 'Yes' : 'No'}</td>
              <td className="p-2 flex gap-2">
                <button className="btn btn-secondary" onClick={() => review(r.PatientID)}>Review</button>
                <button className="btn btn-secondary" onClick={() => discharge(r.PatientID)}>Discharge</button>
                <button className="btn btn-danger" onClick={() => del(r.PatientID)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function DoctorsTable({ data, onChanged }: { data: Doctor[], onChanged: () => void }) {
  const del = async (id: number) => {
    if (!confirm('Delete doctor?')) return
    await fetch(`/api/doctors/${id}`, { method: 'DELETE' })
    onChanged()
  }
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="text-left text-gray-600 dark:text-gray-300">
            <th className="p-2">ID</th>
            <th className="p-2">Photo</th>
            <th className="p-2">Name</th>
            <th className="p-2">DOB</th>
            <th className="p-2">Email</th>
            <th className="p-2">Mobile</th>
            <th className="p-2">Blood</th>
            <th className="p-2">Active</th>
            <th className="p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.map(r => (
            <tr key={r.DoctorID} className="border-t border-gray-200 dark:border-gray-700">
              <td className="p-2">{r.DoctorID}</td>
              <td className="p-2"><ImageThumb src={r.ImagePath} alt={r.Name} /></td>
              <td className="p-2">{r.Name}</td>
              <td className="p-2">{r.DOB ? new Date(r.DOB).toISOString().slice(0,10) : ''}</td>
              <td className="p-2">{r.Email}</td>
              <td className="p-2">{r.Mobile}</td>
              <td className="p-2">{r.BloodGroup}</td>
              <td className="p-2">{r.IsActive ? 'Yes' : 'No'}</td>
              <td className="p-2">
                <button className="btn btn-danger" onClick={() => del(r.DoctorID)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}


