/** Fond et colonne communs aux pages « Mon compte ». */
export default function CadreCompte({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <div style={{ position: 'relative', minHeight: '100dvh' }}>
      <div style={{
        position: 'fixed',
        inset: 0,
        zIndex: -1,
        backgroundImage: 'url(/fonds/Fond-Profil.webp)',
        backgroundSize: 'cover',
        backgroundPosition: 'right center',
        backgroundRepeat: 'no-repeat',
      }}>
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(11,18,32,0.72) 0%, rgba(11,18,32,0.92) 100%)',
        }} />
      </div>

      <div style={{ maxWidth: 420, margin: '0 auto', padding: '56px 24px 100px', color: 'white' }}>
        <p style={{ margin: 0, fontSize: 12, color: '#9fb0c9', textAlign: 'center' }}>Mon compte</p>
        <h1 style={{ margin: '2px 0 18px', textAlign: 'center' }}>{titre}</h1>
        <div style={{ background: '#16233F', border: '0.5px solid #33415a', borderRadius: 12, padding: 16 }}>
          {children}
        </div>
      </div>
    </div>
  )
}
