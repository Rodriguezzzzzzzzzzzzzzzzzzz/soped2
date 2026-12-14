import styles from './AlliancesRibbon.module.css'

type Alliance = {
  id: string
  logo: string
  name: string
  width: number
  height: number
  href?: string
}

const alliances: Alliance[] = [
  {
    id: 'icac',
    logo: '/ICAC-mark.png',
    name: 'Ilustre Colegio de Abogados del Cusco',
    width: 1077,
    height: 285,
    href: 'https://icacperu.org.pe/',
  },
  {
    id: 'ccc',
    logo: '/CCC-mark.png',
    name: 'Cámara de Comercio del Cusco',
    width: 1028,
    height: 792,
    href: 'https://www.camaracusco.org/',
  },
  {
    // El archivo de logo corresponde a GYAct (Global Youth Action),
    // no a FUNAJIT: gyact.org es su sitio oficial y se presenta como
    // iniciativa de FUNAJIT. Antes este elemento enlazaba a funajit.org
    // bajo el nombre FUNAJIT pese a mostrar el logo de GYAct.
    id: 'gyact',
    logo: '/GYACT-mark.png',
    name: 'GYAct — Global Youth Action',
    width: 1234,
    height: 345,
    href: 'https://gyact.org/',
  },
  {
    // Sin sitio web oficial verificado: la tarjeta se muestra sin enlace
    // hasta que el área institucional confirme una URL pública.
    id: 'mentoria',
    logo: '/mentoria-mark.webp',
    name: 'Mentoría Firma Legal',
    width: 600,
    height: 249,
  },
]

export default function AlliancesRibbon() {
  return (
    <section className={styles.section} aria-labelledby="alliances-title">
      <div className="soped-container">
        <header className={styles.heading}>
          <p className="soped-eyebrow"><span className="soped-eyebrow__line" aria-hidden="true" />Red institucional</p>
          <h2 id="alliances-title" className={styles.title}>Instituciones <em>aliadas</em></h2>
        </header>

        <ul className={styles.grid}>
          {alliances.map(alliance => {
            const content = (
              <>
                <span className={styles.logoSupport}>
                  <img
                    className={styles.logo}
                    src={alliance.logo}
                    alt={alliance.name}
                    width={alliance.width}
                    height={alliance.height}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                  />
                </span>
                {/* El nombre ya está en el alt del logo; esta etiqueta es
                    su equivalente visible bajo la marca. */}
                <span className={styles.name} aria-hidden="true">{alliance.name}</span>
              </>
            )

            return (
              <li key={alliance.id} className={styles.item}>
                {alliance.href ? (
                  <a
                    className={styles.card}
                    data-institution={alliance.id}
                    href={alliance.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {content}
                    <span className={styles.srOnly}>(se abre en una pestaña nueva)</span>
                  </a>
                ) : (
                  <div className={styles.card} data-institution={alliance.id} data-static="true">
                    {content}
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
