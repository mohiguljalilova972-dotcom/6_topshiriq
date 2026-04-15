import { useState, useEffect } from 'react'
import { useWeb3ModalProvider, useWeb3ModalAccount } from '@web3modal/ethers/react'
import { BrowserProvider, Contract } from 'ethers'
import { contractABI, contractAddress } from './abi'

function App() {
  const { address, isConnected } = useWeb3ModalAccount()
  const { walletProvider } = useWeb3ModalProvider()

  const [doctorAddr, setDoctorAddr] = useState('')
  const [patientAddr, setPatientAddr] = useState('')
  const [diagnosis, setDiagnosis] = useState('')
  const [treatment, setTreatment] = useState('')
  const [records, setRecords] = useState([])
  const [medSerial, setMedSerial] = useState('')
  const [status, setStatus] = useState({ type: '', msg: '' })

  const showStatus = (type, msg) => {
    setStatus({ type, msg })
    if (type !== 'pending') {
      setTimeout(() => setStatus({ type: '', msg: '' }), 5000)
    }
  }

  async function getContract(withSigner = false) {
    if (!walletProvider) return null
    const provider = new BrowserProvider(walletProvider)
    if (withSigner) {
      const signer = await provider.getSigner()
      return new Contract(contractAddress, contractABI, signer)
    }
    return new Contract(contractAddress, contractABI, provider)
  }

  const grantAccess = async () => {
    try {
      showStatus('pending', 'Ruxsat berilmoqda...')
      const contract = await getContract(true)
      const tx = await contract.grantAccess(doctorAddr)
      await tx.wait()
      showStatus('success', 'Shifokorga ruxsat berildi!')
    } catch (err) {
      showStatus('error', err.message)
    }
  }

  const addRecord = async () => {
    try {
      showStatus('pending', 'Ma\'lumot kiritilmoqda...')
      const contract = await getContract(true)
      const tx = await contract.addRecord(patientAddr, diagnosis, treatment)
      await tx.wait()
      showStatus('success', 'Tashxis saqlandi!')
      setDiagnosis(''); setTreatment('')
    } catch (err) {
      showStatus('error', err.message)
    }
  }

  const fetchRecords = async () => {
    try {
      showStatus('pending', 'Ma\'lumotlar yuklanmoqda...')
      const contract = await getContract(true)
      const data = await contract.getRecords(patientAddr || address)
      setRecords(data)
      showStatus('success', 'Ma\'lumotlar yangilandi')
    } catch (err) {
      showStatus('error', err.message)
    }
  }

  const verifyMed = async () => {
    try {
      showStatus('pending', 'Dori tekshirilmoqda...')
      const contract = await getContract(true)
      const isValid = await contract.verifyMedicine.staticCall(medSerial)
      showStatus(isValid ? 'success' : 'error', isValid ? 'Dori haqiqiy!' : 'Dori topilmadi yoki qalbakilashtirilgan!')
    } catch (err) {
      showStatus('error', err.message)
    }
  }

  return (
    <div className="app-container">
      <header>
        <div className="logo">🏥 Medical Blockchain</div>
        <w3m-button />
      </header>

      {status.msg && (
        <div className={`status-msg status-${status.type}`}>{status.msg}</div>
      )}

      <div className="grid">
        {/* Bemor Bo'limi */}
        <div className="card">
          <h2>🔐 Ruxsatlarni Boshqarish</h2>
          <div className="form-group">
            <label>Shifokor Hamyon Adresi</label>
            <input value={doctorAddr} onChange={e => setDoctorAddr(e.target.value)} placeholder="0x..." />
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button onClick={grantAccess}>Ruxsat Berish</button>
            <button className="secondary" onClick={async () => {
                 try {
                  showStatus('pending', 'Ruxsat bekor qilinmoqda...')
                  const contract = await getContract(true)
                  const tx = await contract.revokeAccess(doctorAddr)
                  await tx.wait()
                  showStatus('success', 'Ruxsat bekor qilindi!')
                } catch (err) { showStatus('error', err.message) }
            }}>Bekor Qilish</button>
          </div>
        </div>

        {/* Shifokor Bo'limi */}
        <div className="card">
          <h2>📝 Yangi Tashxis Qo'shish</h2>
          <div className="form-group">
            <label>Bemor Adresi</label>
            <input value={patientAddr} onChange={e => setPatientAddr(e.target.value)} placeholder="0x..." />
          </div>
          <div className="form-group">
            <label>Tashxis</label>
            <textarea value={diagnosis} onChange={e => setDiagnosis(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Muolaja / Dorilar</label>
            <textarea value={treatment} onChange={e => setTreatment(e.target.value)} />
          </div>
          <button onClick={addRecord}>Blokcheynga Saqlash</button>
        </div>

        {/* Ma'lumotlarni o'qish */}
        <div className="card" style={{ gridColumn: 'span 2' }}>
          <h2>📜 Tibbiy Tarix (Audit)</h2>
          <div className="form-group" style={{ display: 'flex', gap: '1rem' }}>
            <input value={patientAddr} onChange={e => setPatientAddr(e.target.value)} placeholder="Bemor adresini kiriting..." />
            <button style={{ width: '200px' }} onClick={fetchRecords}>Yuklash</button>
          </div>
          <div className="records-list">
            {records.map((r, i) => (
              <div key={i} className="record-item">
                <div><strong>Tashxis:</strong> {r.diagnosis}</div>
                <div><strong>Muolaja:</strong> {r.treatmentORdrugs}</div>
                <div className="record-meta">
                  Kiritildi: {new Date(Number(r.timestamp) * 1000).toLocaleString()} | Shifokor: {r.doctor}
                </div>
              </div>
            ))}
            {records.length === 0 && <p style={{ textAlign: 'center' }}>Ma'lumotlar yo'q</p>}
          </div>
        </div>

        {/* Dori Tekshirish */}
        <div className="card" style={{ gridColumn: 'span 2' }}>
          <h2>💊 Dorining Haqiqiyligini Tekshirish</h2>
          <div className="form-group" style={{ display: 'flex', gap: '1rem' }}>
            <input value={medSerial} onChange={e => setMedSerial(e.target.value)} placeholder="Dori seriya raqami (masalan: MED-001-XYZ)" />
            <button style={{ width: '200px' }} onClick={verifyMed}>Tekshirish</button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
