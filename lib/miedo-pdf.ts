// Generación del PDF del resultado de ¿De quién es tu miedo?, en el propio
// navegador. Copia de la mecánica de Heridas (y Máscaras / PASO).
//
// window.print() no sirve en móvil: en Safari es confuso y en los navegadores
// dentro de apps (Instagram, etc.) no hace nada. Aquí capturamos el informe a
// imagen y lo montamos en un PDF A4 real, que luego se comparte con el menú
// nativo del móvil (o se descarga como fallback). Funciona igual en iPhone,
// Android y navegadores embebidos.
//
// Las librerías se importan de forma diferida (solo en el clic) para no cargar
// nada en el render inicial ni romper el SSR.

// Prepara el clon del informe para el PDF: enseña el pie con QR (que en
// pantalla está oculto) y esconde lo interactivo (botones y ejercicio).
function prepararClon(doc: Document) {
  doc.querySelectorAll<HTMLElement>('.miedo-print-only').forEach(el => {
    el.style.display = 'block'
  })
  doc.querySelectorAll<HTMLElement>('.miedo-no-export').forEach(el => {
    el.style.display = 'none'
  })
  // html2canvas dibuja el texto unos píxeles más abajo que el navegador:
  // bajamos los puntos de las listas lo mismo para que sigan alineados.
  doc.querySelectorAll<HTMLElement>('.miedo-dot').forEach(el => {
    el.style.transform = 'translateY(7px)'
  })
  // Por lo mismo, subimos un poco los nombres de las barras para que no las pisen.
  doc.querySelectorAll<HTMLElement>('.miedo-bar-label').forEach(el => {
    el.style.transform = 'translateY(-4px)'
  })
}

export async function generarMiedoPdf(
  el: HTMLElement,
  fileName = 'Mi-miedo.pdf',
  mode: 'download' | 'share' = 'download',
  locale = 'es'
) {
  const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
    import('html2canvas'),
    import('jspdf'),
  ])

  // Medimos en el clon (ya con el pie visible y los botones ocultos) dónde
  // empieza y acaba cada bloque, para cortar las páginas entre bloques y no
  // por la mitad de una frase.
  const SCALE = 2
  const bloques: { top: number; bottom: number }[] = []
  const lineas: { top: number; bottom: number }[] = []
  el.setAttribute('data-miedo-pdf', '1')
  // Ancho fijo de documento: en móvil o en pantallas anchas el informe
  // saldría con letra enorme o diminuta. Se restaura al terminar.
  const anchoPrevio = el.style.width
  const maxPrevio = el.style.maxWidth
  el.style.width = '640px'
  el.style.maxWidth = 'none'

  let canvas: HTMLCanvasElement
  try {
  canvas = await html2canvas(el, {
    scale: SCALE,
    backgroundColor: '#FDFBF7',
    useCORS: true,
    windowWidth: 640,
    onclone: (clonedDoc: Document) => {
      prepararClon(clonedDoc)
      const root = clonedDoc.querySelector<HTMLElement>('[data-miedo-pdf]')
      if (!root) return
      const y0 = root.getBoundingClientRect().top
      const medir = (sel: string, dest: { top: number; bottom: number }[]) =>
        root.querySelectorAll<HTMLElement>(sel).forEach(n => {
          const r = n.getBoundingClientRect()
          if (r.height > 0) dest.push({ top: (r.top - y0) * SCALE, bottom: (r.bottom - y0) * SCALE })
        })
      medir(':scope > *, .miedo-avoid-break', bloques)
      // Cualquier elemento con texto propio es una línea que no se parte.
      root.querySelectorAll<HTMLElement>('*').forEach(n => {
        const conTexto = Array.from(n.childNodes).some(c => c.nodeType === 3 && c.textContent!.trim())
        if (!conTexto) return
        const r = n.getBoundingClientRect()
        if (r.height > 0) lineas.push({ top: (r.top - y0) * SCALE, bottom: (r.bottom - y0) * SCALE })
      })
    },
  })
  } finally {
    el.removeAttribute('data-miedo-pdf')
    el.style.width = anchoPrevio
    el.style.maxWidth = maxPrevio
  }

  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const pageW = pdf.internal.pageSize.getWidth()
  const pageH = pdf.internal.pageSize.getHeight()
  // Márgenes de página, como un documento y no como una captura.
  const MX = 16
  const MY = 16
  const contentW = pageW - MX * 2
  const contentH = pageH - MY * 2
  const pxPorMm = canvas.width / contentW
  const altoPagina = Math.floor(contentH * pxPorMm)

  const dentro = (y: number, zonas: { top: number; bottom: number }[]) =>
    zonas.some(z => y > z.top + 1 && y < z.bottom - 1)

  // Elige el corte más bajo posible que no parta un bloque; si no lo hay,
  // al menos que no parta una línea de texto; si tampoco, corta donde toque.
  function siguienteCorte(desde: number): number {
    const limite = desde + altoPagina
    if (limite >= canvas.height) return canvas.height
    const minimo = desde + altoPagina * 0.35
    const candidatos = [...bloques, ...lineas]
      .flatMap(z => [z.top, z.bottom])
      .filter(y => y > minimo && y <= limite)
      .sort((a, b) => b - a)
    const sinPartirBloque = candidatos.find(y => !dentro(y, bloques) && !dentro(y, lineas))
    if (sinPartirBloque) return Math.floor(sinPartirBloque)
    const sinPartirLinea = candidatos.find(y => !dentro(y, lineas))
    if (sinPartirLinea) return Math.floor(sinPartirLinea)
    return limite
  }

  let desde = 0
  let primera = true
  while (desde < canvas.height - 2) {
    const hasta = siguienteCorte(desde)
    const trozo = document.createElement('canvas')
    trozo.width = canvas.width
    trozo.height = hasta - desde
    const ctx = trozo.getContext('2d')!
    ctx.fillStyle = '#FDFBF7'
    ctx.fillRect(0, 0, trozo.width, trozo.height)
    ctx.drawImage(canvas, 0, desde, canvas.width, trozo.height, 0, 0, canvas.width, trozo.height)

    if (!primera) pdf.addPage()
    primera = false
    // Fondo crema en toda la página, márgenes incluidos.
    pdf.setFillColor(253, 251, 247)
    pdf.rect(0, 0, pageW, pageH, 'F')
    pdf.addImage(trozo.toDataURL('image/jpeg', 0.92), 'JPEG', MX, MY, contentW, trozo.height / pxPorMm)
    desde = hasta
  }

  const blob = pdf.output('blob')
  const file = new File([blob], fileName, { type: 'application/pdf' })

  // Móvil: menú nativo de compartir (guardar en Archivos, enviar, etc.).
  const nav = navigator as Navigator & {
    canShare?: (data?: ShareData) => boolean
  }
  if (mode === 'share' && nav.share && nav.canShare && nav.canShare({ files: [file] })) {
    try {
      await nav.share({
        title: locale === 'en' ? 'My fear report · IKIGAIER' : locale === 'ca' ? 'El meu informe de la por · IKIGAIER' : 'Mi informe del miedo · IKIGAIER',
        text: locale === 'en' ? 'This is my personal report.' : locale === 'ca' ? 'Aquest és el meu informe personal.' : 'Este es mi informe personal.',
        files: [file],
      })
      return
    } catch (e) {
      // Si la persona cancela el diálogo, no seguimos con la descarga.
      if ((e as Error).name === 'AbortError') return
    }
  }

  // Escritorio o navegadores sin compartir archivos: descarga directa.
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
